<?php
/* montanha.php — o parque da "Montanha-Russa do Medo".
   Ninguém digita código: quem entra cai no primeiro parque com vaga (até 16 pessoas) e vai para a fila.
   O trem leva até 8, sentados em duplas. Quem manda na fila e nos bancos é este arquivo.
   Aqui só passam gestos, apelido e os recados para ligar um aparelho no outro. Não existe chat. */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
const MAX_JOG = 16; const LOBBIES = 20; const SUMIU = 20;
const LUG = 8; const DUR = 108; /* segundos de passeio: igual ao montanha-trilho.js */
const CAB = "<?php exit; ?>\n";
$DIR = __DIR__ . '/salas';
if (!is_dir($DIR)) { @mkdir($DIR, 0775, true); }
function out($a){ echo json_encode($a, JSON_UNESCAPED_UNICODE); exit; }
function campo($k){ return isset($_POST[$k]) && is_string($_POST[$k]) ? $_POST[$k] : ''; }

/* abre o lobby com trava, tira quem sumiu, muda e salva */
function mexe($n, $fn){
  global $DIR;
  $fp = @fopen("$DIR/mr_$n.php", 'c+'); if (!$fp) return null;
  flock($fp, LOCK_EX);
  $s = json_decode(substr((string)stream_get_contents($fp), strlen(CAB)), true);
  if (!is_array($s)) $s = ['prox' => 1, 'j' => [], 'm' => [], 'e' => [], 'f' => [], 't' => null, 'v' => 0];
  $agora = microtime(true);
  foreach ($s['j'] as $k => $j) if ($agora - $j['visto'] > SUMIU) { unset($s['j'][$k], $s['e'][$k]); }
  $s['m'] = array_values(array_filter($s['m'], fn($m) => isset($s['j'][$m['p']]) && $agora - $m['t'] < 30));
  trem($s, $agora);
  $r = $fn($s);
  $txt = CAB . json_encode($s, JSON_UNESCAPED_UNICODE);
  rewind($fp); fwrite($fp, $txt); ftruncate($fp, strlen($txt)); fflush($fp);
  flock($fp, LOCK_UN); fclose($fp);
  return $r;
}
/* o trem: abre com os primeiros da fila, espera um pouco, sai e volta */
function trem(&$s, $agora){
  $s['f'] = array_values(array_filter($s['f'], fn($i) => isset($s['j'][(string)$i])));
  if ($s['t'] && $agora > $s['t']['t0'] + DUR + 2) $s['t'] = null;
  if (!$s['t'] && $s['f']) $s['t'] = ['n' => ++$s['v'], 't0' => $agora + 25, 'as' => array_fill(0, LUG, 0)];
  if (!$s['t']) return;
  $t = &$s['t'];
  foreach ($t['as'] as $k => $i) if ($i && !isset($s['j'][(string)$i])) $t['as'][$k] = 0;
  if ($agora >= $t['t0'] - 3) { if (!array_filter($t['as'])) $s['t'] = null; return; }
  foreach ($t['as'] as $k => $i) if (!$i && $s['f']) $t['as'][$k] = array_shift($s['f']);
  $n = count(array_filter($t['as']));
  if (!$n) { $s['t'] = null; return; }
  if ($n >= LUG || $n >= count($s['j'])) $t['t0'] = min($t['t0'], $agora + 14);
}
/* papel pelo apelido: 1 galinha, 2 rato, 3 sapo, 4 pug (mesmas regras do sapo) */
function apelido($n){ return hash('sha256', 'fora:' . strtr(mb_strtolower(trim($n)), ['á'=>'a','à'=>'a','ã'=>'a','é'=>'e','ê'=>'e','ó'=>'o'])); }
const NG = '0eeed01dadad1bed78c595907eb5b481045923fcd0b0f89d89117140143d35a1';
const NR = 'c723012b245e8ac57ac67e62506f445fa01788c914977b6be6dd7fd6510e0cd3';
const NX = 'dd292758a87077a23e780e5d7741969db90fad34ddfa86559f02346c2214596f';
const NP = 'd4135fa3647fe990f236a4823811761f4d1cbc81cdec57e41937b8a640ed3c47';
function papel($n){ $a = apelido($n); if ($a === NP) return 4; return $a === NG ? 1 : ($a === NR || $a === NX ? 2 : 3); }

$acao = campo('acao');
if ($acao === 'ping') out(['ok' => true]);

if ($acao === 'entrar') {
  $nome = mb_substr(trim((string)preg_replace('/[\x00-\x1F<>]/u', '', campo('nome'))), 0, 12);
  if ($nome === '') out(['ok' => false, 'erro' => 'nome']);
  $tok = bin2hex(random_bytes(8));
  for ($n = 1; $n <= LOBBIES; $n++) {
    $r = mexe($n, function(&$s) use ($nome, $tok, $n) {
      if (count($s['j']) >= MAX_JOG) return null;
      $id = $s['prox']++; $p = papel($nome);
      $s['j'][(string)$id] = ['nome' => $nome, 'papel' => $p, 'tok' => $tok, 'visto' => microtime(true)];
      return ['ok' => true, 'lobby' => $n, 'id' => $id, 'tok' => $tok, 'papel' => $p, 'la' => $p === 1 || apelido($nome) === NR, 'h' => microtime(true)];
    });
    if ($r) out($r);
  }
  out(['ok' => false, 'erro' => 'cheio']);
}

$n = (int)campo('lobby'); $id = (string)(int)campo('id'); $tok = campo('tok');
if ($n < 1 || $n > LOBBIES || !is_file("$DIR/mr_$n.php")) out(['ok' => false, 'erro' => 'fora']);
$msgs = json_decode(campo('m'), true); if (!is_array($msgs)) $msgs = [];
$est = campo('e'); if (strlen($est) > 400) $est = '';
$q = campo('q'); $lug = campo('lug');
if ($acao !== 'troca' && $acao !== 'sair') out(['ok' => false, 'erro' => 'acao']);
$r = mexe($n, function(&$s) use ($id, $tok, $msgs, $est, $acao, $q, $lug) {
  if (!isset($s['j'][$id]) || !hash_equals($s['j'][$id]['tok'], $tok)) return ['ok' => false, 'erro' => 'fora'];
  if ($acao === 'sair') { unset($s['j'][$id], $s['e'][$id]); return ['ok' => true]; }
  $agora = microtime(true); $s['j'][$id]['visto'] = $agora;
  $eu = (int)$id; $sent = $s['t'] ? array_search($eu, $s['t']['as'], true) : false;
  if ($q === '1' && $sent === false && !in_array($eu, $s['f'], true)) $s['f'][] = $eu;
  if ($q === '2') { $s['f'] = array_values(array_diff($s['f'], [$eu])); if ($sent !== false) $s['t']['as'][$sent] = 0; }
  if ($lug !== '' && $sent !== false && $agora < $s['t']['t0'] - 2) { $l = (int)$lug; if ($l >= 0 && $l < LUG && !$s['t']['as'][$l]) { $s['t']['as'][$sent] = 0; $s['t']['as'][$l] = $eu; } }
  trem($s, $agora);
  foreach (array_slice($msgs, 0, 12) as $m) {
    if (!isset($m['p'], $m['d']) || !is_string($m['d']) || strlen($m['d']) > 12000) continue;
    $s['m'][] = ['de' => (int)$id, 'p' => (string)(int)$m['p'], 'd' => $m['d'], 't' => $agora];
  }
  $s['m'] = array_slice($s['m'], -120);
  if ($est !== '') $s['e'][$id] = $est;
  $meus = []; $resto = [];
  foreach ($s['m'] as $m) { if ($m['p'] === $id) $meus[] = ['de' => $m['de'], 'd' => $m['d']]; else $resto[] = $m; }
  $s['m'] = $resto; $js = []; $e = [];
  foreach ($s['j'] as $k => $j) { $k = (string)$k; if ($k === $id) continue; $js[] = ['id' => (int)$k, 'nome' => $j['nome'], 'papel' => $j['papel']]; if (isset($s['e'][$k])) $e[$k] = $s['e'][$k]; }
  return ['ok' => true, 'j' => $js, 'm' => $meus, 'e' => (object)$e, 'f' => $s['f'], 't' => $s['t'], 'h' => microtime(true)];
});
out($r ?: ['ok' => false, 'erro' => 'fora']);
