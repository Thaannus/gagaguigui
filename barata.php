<?php
/* barata.php — salas de até 5 jogadores (jogo "A Barata Voadora").
   Separado do sala.php (que é só para 2) para não mexer nos outros jogos.
   Cada sala é um arquivo em /salas, com ".php" + exit no começo,
   assim ninguém consegue ler a sala abrindo o arquivo pelo navegador. */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const MAX_JOG = 5;
const CAB = "<?php exit; ?>\n";
$DIR = __DIR__ . '/salas';
if (!is_dir($DIR)) { @mkdir($DIR, 0775, true); }

function out($a){ echo json_encode($a, JSON_UNESCAPED_UNICODE); exit; }
function erro($e){ out(['ok' => false, 'erro' => $e]); }
function campo($k){ return isset($_POST[$k]) && is_string($_POST[$k]) ? $_POST[$k] : ''; }
function caminho($code){ global $DIR; return $DIR . '/rb_' . $code . '.php'; }

function faxina(){
  global $DIR;
  foreach (glob($DIR . '/rb_*.php') ?: [] as $f) {
    if (time() - (int)@filemtime($f) > 3 * 3600) { @unlink($f); }
  }
}

/* abre com trava, muda e salva. $fn recebe a sala por referência. */
function mexe($code, $fn){
  $fp = @fopen(caminho($code), 'r+');
  if (!$fp) return null;
  flock($fp, LOCK_EX);
  $sala = json_decode(substr((string)stream_get_contents($fp), strlen(CAB)), true);
  $r = null;
  if (is_array($sala)) {
    $r = $fn($sala);
    $txt = CAB . json_encode($sala, JSON_UNESCAPED_UNICODE);
    rewind($fp); fwrite($fp, $txt); ftruncate($fp, strlen($txt)); fflush($fp);
  }
  flock($fp, LOCK_UN); fclose($fp);
  return $r;
}

function jogador($tok){
  $nome = preg_replace('/[\x00-\x1F<>]/u', '', campo('nome'));
  $nome = mb_substr(trim((string)$nome), 0, 12);
  return ['nome' => $nome, 'char' => max(0, min(4, (int)campo('char'))), 'tok' => $tok, 'visto' => microtime(true)];
}

/* ---- quem é quem: 0 Lola, 1 Coqui, 2 a 4 galinhas da Lola. Ninguém repete. ---- */
function apelido($n){ return hash('sha256', 'fora:' . strtr(mb_strtolower(trim($n)), ['á'=>'a','à'=>'a','ã'=>'a','é'=>'e','ê'=>'e','ó'=>'o'])); }
const NG = '0eeed01dadad1bed78c595907eb5b481045923fcd0b0f89d89117140143d35a1';
const NR = 'c723012b245e8ac57ac67e62506f445fa01788c914977b6be6dd7fd6510e0cd3';
const NX = 'dd292758a87077a23e780e5d7741969db90fad34ddfa86559f02346c2214596f';
function dono($s, $ch, $menos){ foreach ($s['j'] as $k => $j) if ((string)$k !== $menos && $j['char'] === $ch) return (string)$k; return null; }
function livre($s){ foreach ([0, 1, 2, 3, 4] as $c) if (dono($s, $c, '') === null) return $c; return 4; }
/* muda o personagem do jogador $id para $ch; devolve null se deu certo ou o nome de quem já está usando */
function escolhe(&$s, $id, $ch){
  $a = apelido($s['j'][$id]['nome']); $d = dono($s, $ch, $id); $meu = $s['j'][$id]['char'];
  if ($a === NG && $ch !== 0) return $s['j'][$id]['nome'];
  if ($d !== null && !($a === NX && $ch === 1)) {
    if ($a !== NG && $a !== NR || $ch === 0 && apelido($s['j'][$d]['nome']) === NG) return $s['j'][$d]['nome'];
    $s['j'][$d]['char'] = $meu;
  }
  $s['j'][$id]['char'] = $ch; return null;
}
$acao = campo('acao');
$code = substr(preg_replace('/\D/', '', campo('code')), 0, 5);

if ($acao === 'ping') out(['ok' => true]);

if ($acao === 'criar') {
  faxina();
  $tok = bin2hex(random_bytes(8));
  for ($i = 0; $i < 40; $i++) {
    $c = (string)random_int(10000, 99999);
    $fp = @fopen(caminho($c), 'x');          // 'x' só cria se não existir
    if (!$fp) continue;
    $eu = jogador($tok); $eu['char'] = apelido($eu['nome']) === NR ? 1 : 0;
    $sala = ['fase' => 'espera', 'prox' => 1, 'j' => ['0' => $eu], 'm' => [], 'e' => new stdClass()];
    fwrite($fp, CAB . json_encode($sala, JSON_UNESCAPED_UNICODE)); fclose($fp);
    out(['ok' => true, 'code' => $c, 'id' => 0, 'tok' => $tok]);
  }
  erro('cheio');
}

if (strlen($code) !== 5 || !is_file(caminho($code))) erro(strlen($code) === 5 && is_file($DIR . '/r8_' . $code . '.php') || strlen($code) === 5 && is_file($DIR . '/r5_' . $code . '.php') ? 'outro_jogo' : 'nao_existe');

if ($acao === 'entrar') {
  $tok = bin2hex(random_bytes(8));
  $r = mexe($code, function(&$s) use ($tok) {
    /* quem criou pode estar em outro app mandando o código: a sala espera até 10 minutos por ele */
    if (!isset($s['j']['0']) || microtime(true) - $s['j']['0']['visto'] > 600) return ['ok' => false, 'erro' => 'dono_saiu'];
    if ($s['fase'] !== 'espera') return ['ok' => false, 'erro' => 'comecou'];
    foreach ($s['j'] as $k => $j) if ((string)$k !== '0' && microtime(true) - $j['visto'] > 25) unset($s['j'][$k], $s['e'][$k]);
    if (count($s['j']) >= MAX_JOG) return ['ok' => false, 'erro' => 'cheia'];
    $id = $s['prox']++;
    $eu = jogador($tok); $eu['char'] = livre($s); $s['j'][(string)$id] = $eu; $a = apelido($eu['nome']);
    if ($a === NG) escolhe($s, (string)$id, 0); elseif ($a === NR) escolhe($s, (string)$id, 1);
    return ['ok' => true, 'id' => $id, 'tok' => $tok, 'char' => $s['j'][(string)$id]['char']];
  });
  out($r ?: ['ok' => false, 'erro' => 'nao_existe']);
}

/* trocar de personagem na sala de espera */
if ($acao === 'vestir') {
  $id = (string)(int)campo('id'); $tok = campo('tok'); $ch = max(0, min(4, (int)campo('char')));
  $r = mexe($code, function(&$s) use ($id, $tok, $ch) {
    if (!isset($s['j'][$id]) || !hash_equals($s['j'][$id]['tok'], $tok)) return ['ok' => false, 'erro' => 'fora'];
    if ($s['fase'] !== 'espera') return ['ok' => false, 'erro' => 'comecou'];
    $q = escolhe($s, $id, $ch);
    return $q === null ? ['ok' => true, 'char' => $ch] : ['ok' => false, 'erro' => 'repetido', 'quem' => $q];
  });
  out($r ?: ['ok' => false, 'erro' => 'nao_existe']);
}

/* troca: uma chamada só faz tudo — avisa que estou aqui, entrega e busca recados
   (para ligar os celulares direto um no outro) e, se a ligação direta não rolar,
   leva também o estado do jogo pelo servidor. */
if ($acao === 'troca' || $acao === 'sair') {
  $id = (string)(int)campo('id'); $tok = campo('tok');
  $msgs = json_decode(campo('m'), true); if (!is_array($msgs)) $msgs = [];
  $est = campo('e'); if (strlen($est) > 8000) $est = '';
  $fase = campo('f'); $la = max(0, min(1, (int)campo('la')));
  $r = mexe($code, function(&$s) use ($id, $tok, $msgs, $est, $fase, $acao, $la) {
    if (!isset($s['j'][$id]) || !hash_equals($s['j'][$id]['tok'], $tok)) return ['ok' => false, 'erro' => 'fora'];
    if ($acao === 'sair') { unset($s['j'][$id], $s['e'][$id]); return ['ok' => true]; }
    $agora = microtime(true);
    $s['j'][$id]['visto'] = $agora;
    if ($id === '0' && ($fase === 'espera' || $fase === 'jogo')) {
      $s['fase'] = $fase; $s['la'] = $la;
      if ($fase === 'espera') $s['e'] = [];   // apaga o estado da partida passada
    }
    foreach (array_slice($msgs, 0, 10) as $m) {
      if (!isset($m['p'], $m['d']) || !is_string($m['d']) || strlen($m['d']) > 20000) continue;
      $s['m'][] = ['de' => (int)$id, 'p' => (string)(int)$m['p'], 'd' => $m['d']];
    }
    $s['m'] = array_slice($s['m'], -60);
    if ($est !== '') $s['e'][$id] = $est;
    $meus = []; $resto = [];
    foreach ($s['m'] as $m) { if ($m['p'] === $id) $meus[] = ['de' => $m['de'], 'd' => $m['d']]; else $resto[] = $m; }
    $s['m'] = $resto;
    $js = [];
    foreach ($s['j'] as $k => $j) {
      $k = (string)$k; $idade = $agora - $j['visto'];
      if ($k !== '0' && $idade > 25) { unset($s['j'][$k], $s['e'][$k]); continue; }
      $js[] = ['id' => (int)$k, 'nome' => $j['nome'], 'char' => $j['char'], 'visto' => round($idade, 1)];
    }
    $e = [];
    foreach ($s['e'] as $k => $v) {
      $k = (string)$k;
      if ($k !== $id && ($id === '0' || $k === '0')) $e[$k] = $v;
    }
    return ['ok' => true, 'fase' => $s['fase'], 'la' => $s['la'] ?? 0, 'j' => $js, 'm' => $meus, 'e' => (object)$e];
  });
  out($r ?: ['ok' => false, 'erro' => 'nao_existe']);
}

erro('acao');
