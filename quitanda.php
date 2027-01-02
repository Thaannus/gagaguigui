<?php
/* quitanda.php — salas do "Historinhas da Turma da Quitanda".
   Só entra quem tem o código da sala (não existe sala aberta nem lista de salas).
   Guarda: cenário, personagens, objetos, falas e os desenhos feitos na sala. Sala parada some sozinha. */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
const MAX_JOG = 8; const SUMIU = 90; const VALE = 21600; const MAX_IMG = 60; const MAX_OBJ = 40; const MAX_ATOR = 4;
const CAB = "<?php exit; ?>\n";
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CENAS = ['vila','quitanda','horta','praia','casa','palco','acampamento','espaco'];
$DIR = __DIR__ . '/salas';
if (!is_dir($DIR)) { @mkdir($DIR, 0775, true); }
function out($a){ echo json_encode($a, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE); exit; }
function campo($k){ return isset($_POST[$k]) && is_string($_POST[$k]) ? $_POST[$k] : ''; }
function txt($v, $n){ return is_string($v) ? mb_substr(trim((string)preg_replace('/[\x00-\x1F<>]/u', '', $v)), 0, $n) : ''; }
function num($v, $a, $b){ return is_numeric($v) ? round(max($a, min($b, (float)$v)), 2) : $a; }

/* abre a sala com trava, tira quem sumiu, muda e salva */
function mexe($cod, $fn){
  global $DIR;
  $fp = @fopen("$DIR/qt_$cod.php", 'r+'); if (!$fp) return null;
  flock($fp, LOCK_EX);
  $s = json_decode(substr((string)stream_get_contents($fp), strlen(CAB)), true);
  if (!is_array($s)) { fclose($fp); return null; }
  $agora = microtime(true);
  foreach ($s['j'] as $k => $j) if ($agora - $j['visto'] > SUMIU) tira($s, (string)$k);
  $r = $fn($s, $agora);
  $t = CAB . json_encode($s, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
  rewind($fp); fwrite($fp, $t); ftruncate($fp, strlen($t)); fflush($fp);
  flock($fp, LOCK_UN); fclose($fp);
  return $r;
}
function tira(&$s, $id){
  unset($s['j'][$id]);
  foreach ($s['a'] as $k => $a) if (strpos($k, $id . '_') === 0) unset($s['a'][$k]);
}
function aparencia($c){ return is_string($c) && preg_match('/^(t[a-z]{2,12}|d\d{1,3})$/', $c) ? $c : null; }

/* ninguém escreve na sala: fala é só o número de uma frase pronta, e carinha ou coisa não pode ter letra nem número */
function frase($t){ return is_string($t) && preg_match('/^\d{1,3}$/', $t) === 1; }
function figura($t){ return is_string($t) && preg_match('/^[^\p{L}\p{N}]+$/u', $t) === 1; }

/* aplica um pedido de um jogador; devolve o id se foi recusado */
function aplica(&$s, $id, $o){
  $k = $o['k'] ?? ''; $i = $o['i'] ?? '';
  if ($k === 'cena') { if (in_array($o['c'] ?? '', CENAS, true)) $s['cena'] = $o['c']; return null; }
  if ($k === 'nar') { if (!frase($o['t'] ?? '')) return null; $s['nar'] = ['t' => $o['t'], 'n' => (int)num($o['n'] ?? 0, 0, 1e9)]; return null; }
  if (!is_string($i) || !preg_match('/^\d{1,5}_[a-z0-9]{1,10}$/', $i)) return null;
  if ($k === 'a+' || $k === 'a' || $k === 'a-') {
    if (strpos($i, $id . '_') !== 0) return null;              /* cada um só mexe nos seus */
    if ($k === 'a-') { unset($s['a'][$i]); return null; }
    if ($k === 'a+') {
      $c = aparencia($o['c'] ?? null); if (!$c) return $i;
      $meus = 0;
      foreach ($s['a'] as $q => $a) { if ($q === $i) continue; if ($c[0] === 't' && $a['c'] === $c) return $i; if (strpos($q, $id . '_') === 0) $meus++; }
      if ($meus >= MAX_ATOR) return $i;
      $s['a'][$i] = ['c' => $c, 'n' => txt($o['n'] ?? '', 16), 'x' => 800, 'y' => 760, 's' => 1, 'f' => 1, 'r' => ''];
    }
    if (!isset($s['a'][$i])) return $i;
    $a = &$s['a'][$i];
    if (isset($o['x'])) $a['x'] = num($o['x'], 0, 1600);
    if (isset($o['y'])) $a['y'] = num($o['y'], 300, 900);
    if (isset($o['s'])) $a['s'] = num($o['s'], .5, 1.7);
    if (isset($o['f'])) $a['f'] = $o['f'] < 0 ? -1 : 1;
    if (isset($o['r']) && is_string($o['r']) && preg_match('/^(g|r|p|m|h[1-8])?$/', $o['r'])) $a['r'] = $o['r'];   /* fantasia */
    if (isset($o['ac'][0]) && (!is_string($o['ac'][0]) || !preg_match('/^(pula|danca|gira|tchau|voa|medo|cai|dorme)$/', $o['ac'][0]))) unset($o['ac']);
    if (isset($o['em'][0]) && !figura($o['em'][0])) unset($o['em']);
    if (isset($o['fala'][0]) && !frase($o['fala'][0])) unset($o['fala']);
    foreach (['ac' => 12, 'em' => 12, 'fala' => 3] as $q => $max)
      if (isset($o[$q]) && is_array($o[$q]) && isset($o[$q][0])) $a[$q] = [txt($o[$q][0] ?? '', $max), (int)num($o[$q][1] ?? 0, 0, 1e9)];
    return null;
  }
  if ($k === 'o-') { unset($s['o'][$i]); return null; }
  if ($k === 'o+') {
    if (count($s['o']) >= MAX_OBJ) return $i;
    $e = $o['e'] ?? ''; if (!is_string($e) || $e === '' || mb_strlen($e) > 8 || !(figura($e) || preg_match('/^d\d{1,3}$/', $e))) return $i;
    $s['o'][$i] = ['e' => txt($e, 8), 'x' => 800, 'y' => 760, 's' => 1];
  }
  if (($k === 'o+' || $k === 'o') && isset($s['o'][$i])) {
    if (isset($o['x'])) $s['o'][$i]['x'] = num($o['x'], 0, 1600);
    if (isset($o['y'])) $s['o'][$i]['y'] = num($o['y'], 60, 900);
    if (isset($o['s'])) $s['o'][$i]['s'] = num($o['s'], .4, 4);
  }
  return null;
}

$acao = campo('acao');
if ($acao === 'ping') out(['ok' => true]);

if ($acao === 'criar') {
  foreach (glob("$DIR/qt_*.php") ?: [] as $f) if (time() - (int)@filemtime($f) > VALE) @unlink($f);
  for ($t = 0; $t < 20; $t++) {
    $cod = ''; for ($i = 0; $i < 6; $i++) $cod .= LETRAS[random_int(0, strlen(LETRAS) - 1)];
    $fp = @fopen("$DIR/qt_$cod.php", 'x'); if (!$fp) continue;
    fwrite($fp, CAB . json_encode(['cena' => 'vila', 'prox' => 1, 'img' => 0, 'nar' => null, 'j' => (object)[], 'a' => (object)[], 'o' => (object)[]]));
    fclose($fp); out(['ok' => true, 'sala' => $cod]);
  }
  out(['ok' => false, 'erro' => 'criar']);
}

$cod = strtoupper(campo('sala'));
if (!preg_match('/^[A-Z0-9]{6}$/', $cod)) out(['ok' => false, 'erro' => 'sala']);

if ($acao === 'entrar') {
  $nome = txt(campo('nome'), 12); if ($nome === '') $nome = 'Amigo';
  $tok = bin2hex(random_bytes(8));
  $r = mexe($cod, function(&$s, $agora) use ($nome, $tok) {
    if (count($s['j']) >= MAX_JOG) return ['ok' => false, 'erro' => 'cheia'];
    $id = (string)$s['prox']++;
    $s['j'][$id] = ['nome' => $nome, 'tok' => $tok, 'visto' => $agora];
    return ['ok' => true, 'id' => $id, 'tok' => $tok];
  });
  out($r ?: ['ok' => false, 'erro' => 'sala']);
}

$id = (string)(int)campo('id'); $tok = campo('tok');
$meu = fn($s) => isset($s['j'][$id]) && hash_equals($s['j'][$id]['tok'], $tok);

if ($acao === 'img') {
  $d = campo('d');
  if (strlen($d) > 160000 || !preg_match('#^data:image/(png|webp);base64,([A-Za-z0-9+/=]+)$#', $d, $m)) out(['ok' => false, 'erro' => 'img']);
  $inf = @getimagesizefromstring((string)base64_decode($m[2], true));
  if (!$inf || $inf[0] > 700 || $inf[1] > 700 || !in_array($inf[2], [IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) out(['ok' => false, 'erro' => 'img']);
  $r = mexe($cod, function(&$s) use ($meu, $d, $cod, $DIR) {
    if (!$meu($s)) return ['ok' => false, 'erro' => 'fora'];
    if ($s['img'] >= MAX_IMG) return ['ok' => false, 'erro' => 'muitos'];
    $n = ++$s['img'];
    file_put_contents("$DIR/qt_{$cod}_$n.php", CAB . $d);
    return ['ok' => true, 'n' => $n];
  });
  out($r ?: ['ok' => false, 'erro' => 'sala']);
}
if ($acao === 'ver') {
  $n = (int)campo('n');
  $pode = mexe($cod, fn(&$s) => $meu($s));
  $f = "$DIR/qt_{$cod}_$n.php";
  if (!$pode || !is_file($f)) out(['ok' => false, 'erro' => 'img']);
  out(['ok' => true, 'd' => substr((string)file_get_contents($f), strlen(CAB))]);
}
if ($acao === 'sair') { mexe($cod, function(&$s) use ($meu, $id) { if ($meu($s)) tira($s, $id); return true; }); out(['ok' => true]); }
if ($acao !== 'troca') out(['ok' => false, 'erro' => 'acao']);

$ops = json_decode(campo('ops'), true); if (!is_array($ops)) $ops = [];
$r = mexe($cod, function(&$s, $agora) use ($meu, $id, $ops) {
  if (!$meu($s)) return ['ok' => false, 'erro' => 'fora'];
  $s['j'][$id]['visto'] = $agora; $nao = [];
  foreach (array_slice($ops, 0, 60) as $o) if (is_array($o)) { $x = aplica($s, $id, $o); if ($x) $nao[] = $x; }
  $js = []; foreach ($s['j'] as $k => $j) $js[(string)$k] = $j['nome'];
  return ['ok' => true, 'cena' => $s['cena'], 'nar' => $s['nar'], 'j' => (object)$js, 'a' => (object)$s['a'], 'o' => (object)$s['o'], 'nao' => $nao];
});
out($r ?: ['ok' => false, 'erro' => 'sala']);
