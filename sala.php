<?php
/* sala.php — salas de "um contra o outro" do gagaguigui gamers
   Guarda o estado de cada sala num arquivo JSON dentro de /salas.
   Não usa banco de dados. É só subir este arquivo junto com o jogo. */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$DIR = __DIR__ . '/salas';
if (!is_dir($DIR)) { @mkdir($DIR, 0775, true); }

function out($a){ echo json_encode($a, JSON_UNESCAPED_UNICODE); exit; }

function clean_code($c){
  $c = strtoupper(preg_replace('/[^0-9A-Za-z]/', '', (string)$c));
  return substr($c, 0, 6);
}
function path_for($DIR, $code){ return $DIR . '/sala_' . $code . '.json'; }

/* remove salas com mais de 6 horas (faxina simples) */
function cleanup($DIR){
  $now = time();
  foreach (glob($DIR . '/sala_*.json') as $f) {
    if ($now - @filemtime($f) > 6 * 3600) { @unlink($f); }
  }
}

/* lê uma sala (somente leitura) */
function read_room($DIR, $code){
  $p = path_for($DIR, $code);
  if (!is_file($p)) return null;
  $d = json_decode((string)file_get_contents($p), true);
  return is_array($d) ? $d : null;
}

/* abre com trava, modifica e salva — evita que os dois celulares se atropelem */
function update_room($DIR, $code, $fn){
  $p = path_for($DIR, $code);
  $fp = @fopen($p, 'c+');
  if (!$fp) return null;
  flock($fp, LOCK_EX);
  $raw = stream_get_contents($fp);
  $room = json_decode((string)$raw, true);
  if (!is_array($room)) { flock($fp, LOCK_UN); fclose($fp); return null; }
  $room = $fn($room);
  ftruncate($fp, 0); rewind($fp);
  fwrite($fp, json_encode($room, JSON_UNESCAPED_UNICODE));
  fflush($fp); flock($fp, LOCK_UN); fclose($fp);
  return $room;
}

$acao    = isset($_REQUEST['acao']) ? $_REQUEST['acao'] : '';
$name    = isset($_REQUEST['name']) ? mb_substr(trim($_REQUEST['name']), 0, 16) : '';
$charRaw = isset($_REQUEST['char']) ? $_REQUEST['char'] : '';
$char    = json_decode($charRaw, true); if (!is_array($char)) $char = null;
$code    = clean_code(isset($_REQUEST['code']) ? $_REQUEST['code'] : '');

/* ---- criar sala ---- */
if ($acao === 'criar') {
  cleanup($DIR);
  $code = '';
  for ($i = 0; $i < 30; $i++) {
    $try = str_pad((string)rand(0, 9999), 4, '0', STR_PAD_LEFT);
    if (!is_file(path_for($DIR, $try))) { $code = $try; break; }
  }
  if ($code === '') out(['ok' => false, 'erro' => 'cheio']);
  $room = [
    'code' => $code, 'criado' => time(), 'comecou' => false,
    'jogadores' => [
      '1' => ['nome' => $name, 'char' => $char, 'pinos' => 0, 'jogada' => 1, 'fim' => false, 'entrou' => true],
      '2' => ['nome' => '',    'char' => null,  'pinos' => 0, 'jogada' => 1, 'fim' => false, 'entrou' => false]
    ]
  ];
  file_put_contents(path_for($DIR, $code), json_encode($room, JSON_UNESCAPED_UNICODE), LOCK_EX);
  out(['ok' => true, 'code' => $code, 'num' => 1]);
}

/* ---- entrar numa sala ---- */
if ($acao === 'entrar') {
  if ($code === '') out(['ok' => false, 'erro' => 'codigo']);
  if (!is_file(path_for($DIR, $code))) out(['ok' => false, 'erro' => 'nao_existe']);
  $full = false;
  $room = update_room($DIR, $code, function($r) use ($name, $char, &$full) {
    if (!empty($r['jogadores']['2']['entrou'])) { $full = true; return $r; }
    $r['jogadores']['2']['nome']   = $name;
    $r['jogadores']['2']['char']   = $char;
    $r['jogadores']['2']['entrou'] = true;
    $r['comecou'] = true;
    return $r;
  });
  if ($full) out(['ok' => false, 'erro' => 'cheia']);
  if (!$room) out(['ok' => false, 'erro' => 'nao_existe']);
  out(['ok' => true, 'code' => $code, 'num' => 2, 'sala' => $room]);
}

/* ---- ver o estado atual (polling) ---- */
if ($acao === 'estado') {
  $room = read_room($DIR, $code);
  if (!$room) out(['ok' => false, 'erro' => 'nao_existe']);
  out(['ok' => true, 'sala' => $room]);
}

/* ---- enviar minha jogada/placar ---- */
if ($acao === 'jogada') {
  if (!is_file(path_for($DIR, $code))) out(['ok' => false, 'erro' => 'nao_existe']);
  $num   = (isset($_REQUEST['num']) && $_REQUEST['num'] === '2') ? '2' : '1';
  $pinos = isset($_REQUEST['pinos']) ? max(0, (int)$_REQUEST['pinos']) : 0;
  $jog   = isset($_REQUEST['jogada']) ? max(1, min(6, (int)$_REQUEST['jogada'])) : 1;
  $fim   = (isset($_REQUEST['fim']) && $_REQUEST['fim'] === '1');
  $room = update_room($DIR, $code, function($r) use ($num, $pinos, $jog, $fim) {
    $r['jogadores'][$num]['pinos']  = $pinos;
    $r['jogadores'][$num]['jogada'] = $jog;
    $r['jogadores'][$num]['fim']    = $fim;
    return $r;
  });
  if (!$room) out(['ok' => false, 'erro' => 'nao_existe']);
  out(['ok' => true, 'sala' => $room]);
}

/* ---- WebRTC: enviar um sinal (offer/answer/ice) pro outro jogador ---- */
if ($acao === 'sinal') {
  if (!is_file(path_for($DIR, $code))) out(['ok' => false, 'erro' => 'nao_existe']);
  $num  = (isset($_REQUEST['num']) && $_REQUEST['num'] === '2') ? '2' : '1';
  $data = isset($_REQUEST['data']) ? (string)$_REQUEST['data'] : '';
  if (strlen($data) > 30000) out(['ok' => false, 'erro' => 'grande']);
  $room = update_room($DIR, $code, function($r) use ($num, $data) {
    if (!isset($r['sinais']) || !is_array($r['sinais'])) $r['sinais'] = [];
    $r['sinais'][] = ['de' => $num, 'data' => $data];
    if (count($r['sinais']) > 300) $r['sinais'] = array_slice($r['sinais'], -300);
    return $r;
  });
  if (!$room) out(['ok' => false, 'erro' => 'nao_existe']);
  out(['ok' => true]);
}

/* ---- WebRTC: ler (e limpar) os sinais que o OUTRO jogador deixou pra mim ---- */
if ($acao === 'sinais') {
  if (!is_file(path_for($DIR, $code))) out(['ok' => false, 'erro' => 'nao_existe']);
  $num  = (isset($_REQUEST['num']) && $_REQUEST['num'] === '2') ? '2' : '1';
  $mine = [];
  $room = update_room($DIR, $code, function($r) use ($num, &$mine) {
    $keep = [];
    if (isset($r['sinais']) && is_array($r['sinais'])) {
      foreach ($r['sinais'] as $m) {
        if (isset($m['de']) && $m['de'] !== $num) { $mine[] = $m; }
        else { $keep[] = $m; }
      }
    }
    $r['sinais'] = $keep;
    return $r;
  });
  if (!$room) out(['ok' => false, 'erro' => 'nao_existe']);
  out(['ok' => true, 'sinais' => $mine]);
}

out(['ok' => false, 'erro' => 'acao']);
