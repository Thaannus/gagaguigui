<?php
/* sala8.php — salas de até 8 jogadores (jogo "A Noite do Ratão").
   Separado do sala.php (que é só para 2) para não mexer nos outros jogos.
   Cada sala é um arquivo em /salas, com ".php" + exit no começo,
   assim ninguém consegue ler a sala abrindo o arquivo pelo navegador. */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const MAX_JOG = 8;
const CAB = "<?php exit; ?>\n";
$DIR = __DIR__ . '/salas';
if (!is_dir($DIR)) { @mkdir($DIR, 0775, true); }

function out($a){ echo json_encode($a, JSON_UNESCAPED_UNICODE); exit; }
function erro($e){ out(['ok' => false, 'erro' => $e]); }
function campo($k){ return isset($_POST[$k]) && is_string($_POST[$k]) ? $_POST[$k] : ''; }
function caminho($code){ global $DIR; return $DIR . '/r8_' . $code . '.php'; }

function faxina(){
  global $DIR;
  foreach (glob($DIR . '/r8_*.php') ?: [] as $f) {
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
  return ['nome' => $nome, 'char' => max(0, min(10, (int)campo('char'))), 'tok' => $tok, 'visto' => microtime(true)];
}

/* ---- personagens: ninguém repete na mesma sala ---- */
const NOMES = ['Coqui','Super Ovo','Kiko','Brocolia','Abacaxixo','Vivi','Potata','Laranjito','Tomatoinho','Coquinho','Limó'];
function dono($s, $ch, $menos){
  foreach ($s['j'] as $k => $j) if ((string)$k !== $menos && $j['char'] === $ch) return (string)$k;
  return null;
}
function livres($s){
  return array_values(array_diff(range(0, count(NOMES) - 1), array_column($s['j'], 'char')));
}
function veste(&$j, $ch){               // quem usa o nome do personagem troca de nome junto
  if ($j['nome'] === NOMES[$j['char']]) $j['nome'] = NOMES[$ch];
  $j['char'] = $ch;
}
function especial($nome){
  return hash_equals('c00ea527e22879b0906dd0207c68460b68c69740df4120c08c511ad555fa1401', hash('sha256', 'ratao:' . mb_strtolower(trim($nome))));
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
    $sala = ['fase' => 'espera', 'prox' => 1, 'j' => ['0' => jogador($tok)], 'm' => [], 'e' => new stdClass()];
    fwrite($fp, CAB . json_encode($sala, JSON_UNESCAPED_UNICODE)); fclose($fp);
    out(['ok' => true, 'code' => $c, 'id' => 0, 'tok' => $tok]);
  }
  erro('cheio');
}

if (strlen($code) !== 5 || !is_file(caminho($code))) erro('nao_existe');

if ($acao === 'entrar') {
  $tok = bin2hex(random_bytes(8));
  $r = mexe($code, function(&$s) use ($tok) {
    if ($s['fase'] !== 'espera') return ['ok' => false, 'erro' => 'comecou'];
    if (count($s['j']) >= MAX_JOG) return ['ok' => false, 'erro' => 'cheia'];
    $id = $s['prox']++;
    $eu = jogador($tok); $quer = $eu['char']; $d = dono($s, $quer, '');
    if ($d !== null) {
      $l = livres($s); $outro = $l[random_int(0, count($l) - 1)];
      if (especial($eu['nome'])) veste($s['j'][$d], $outro); else veste($eu, $outro);
    }
    $s['j'][(string)$id] = $eu;
    return ['ok' => true, 'id' => $id, 'tok' => $tok, 'char' => $eu['char']];
  });
  out($r ?: ['ok' => false, 'erro' => 'nao_existe']);
}

/* trocar de personagem na sala de espera */
if ($acao === 'vestir') {
  $id = (string)(int)campo('id'); $tok = campo('tok'); $ch = max(0, min(count(NOMES) - 1, (int)campo('char')));
  $r = mexe($code, function(&$s) use ($id, $tok, $ch) {
    if (!isset($s['j'][$id]) || !hash_equals($s['j'][$id]['tok'], $tok)) return ['ok' => false, 'erro' => 'fora'];
    if ($s['fase'] !== 'espera') return ['ok' => false, 'erro' => 'comecou'];
    $d = dono($s, $ch, $id); $meu = $s['j'][$id]['char'];
    if ($d !== null) {
      if (!especial($s['j'][$id]['nome'])) return ['ok' => false, 'erro' => 'repetido', 'quem' => $s['j'][$d]['nome']];
      veste($s['j'][$d], $meu);
    }
    veste($s['j'][$id], $ch);
    return ['ok' => true, 'char' => $ch];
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
  $fase = campo('f');
  $r = mexe($code, function(&$s) use ($id, $tok, $msgs, $est, $fase, $acao) {
    if (!isset($s['j'][$id]) || !hash_equals($s['j'][$id]['tok'], $tok)) return ['ok' => false, 'erro' => 'fora'];
    if ($acao === 'sair') { unset($s['j'][$id], $s['e'][$id]); return ['ok' => true]; }
    $agora = microtime(true);
    $s['j'][$id]['visto'] = $agora;
    if ($id === '0' && ($fase === 'espera' || $fase === 'jogo')) {
      $s['fase'] = $fase;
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
    return ['ok' => true, 'fase' => $s['fase'], 'j' => $js, 'm' => $meus, 'e' => (object)$e];
  });
  out($r ?: ['ok' => false, 'erro' => 'nao_existe']);
}

erro('acao');
