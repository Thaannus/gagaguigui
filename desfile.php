<?php
/* desfile.php — lobbies abertos do "Desfile Fashion".
   Ninguém digita código: quem entra cai no primeiro lobby com vaga (até 8 pessoas).
   Faltou gente? Robôs completam até 6. Só passam apelido, look e estrelas. Não existe chat.
   As regras aqui são as mesmas do motor "sozinho" em desfile.js: mudou uma, mude a outra. */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
const MAX_JOG = 8; const MINIMO = 6; const LOBBIES = 20; const SUMIU = 15;
const T_SALA = 10; const T_VESTIR = 100; const T_VEZ = 9; const T_PODIO = 16;
const CAB = "<?php exit; ?>\n";
$DIR = __DIR__ . '/salas';
if (!is_dir($DIR)) { @mkdir($DIR, 0775, true); }
$txt = (string)file_get_contents(__DIR__ . '/desfile-dados.js');
$D = json_decode(substr($txt, strpos($txt, '{')), true);
function out($a){ echo json_encode($a, JSON_UNESCAPED_UNICODE); exit; }
function campo($k){ return isset($_POST[$k]) && is_string($_POST[$k]) ? $_POST[$k] : ''; }
function sorteia($a){ return $a[random_int(0, count($a) - 1)]; }

/* apelido: só letras (sem telefone, @ ou link) e sem palavrão */
function apelido($n){
  $n = mb_substr(trim((string)preg_replace('/\s+/u', ' ', (string)preg_replace('/[^\p{L} ]/u', '', $n))), 0, 14);
  $c = (string)preg_replace('/[^a-z]/', '', strtr(mb_strtolower($n), ['á'=>'a','à'=>'a','ã'=>'a','â'=>'a','é'=>'e','ê'=>'e','í'=>'i','ó'=>'o','ô'=>'o','õ'=>'o','ú'=>'u','ç'=>'c']));
  foreach (['caralh','porra','merda','bosta','buceta','boceta','puta','puto','viado','foder','fodas','fodid','piroca','cacete','arrombad','punhet','xoxota','xereca','fuck','shit','bitch','nazi','hitler','estupr','sexo','penis','vagina','otario','vadia','piranha'] as $x) if (strpos($c, $x) !== false) return '';
  return in_array($c, ['cu','pau','pinto','rola','pica'], true) ? '' : $n;
}
/* peças VIP: dependem do apelido (só o resumo dele fica aqui) */
const VIPS = ['710c3b9cf649959e53a7acff8c90701671c5059b0c0c9748a7db80393cd49f64' => 'a', '2134f4069db221b4fe1ca06e6ddff348bebb480cbb309987b8a390f5c0491069' => 'a', '6c627fc26db1aea21a724b0a032b4e064a6c58b1f28377050cb1b356c5c7fece' => 'a', '316cf64b3a608175127a278baa20239014db8502a72c9bf94e0e6242fb272070' => 'b'];
function vip($n){ return VIPS[hash('sha256', 'desfile:' . strtr(mb_strtolower(trim($n)), ['á'=>'a','à'=>'a','ã'=>'a','â'=>'a','é'=>'e','ê'=>'e','í'=>'i','ó'=>'o','ô'=>'o']))] ?? ''; }
function comuns($c){ if (isset($c['grupos'])) return array_merge(...array_values($c['grupos'])); return array_values(array_diff(array_keys($c['itens']), array_keys($c['vip'] ?? []))); } // números das peças de todo mundo
/* look = uma trinca [peça, cor, estampa] por categoria; volta null se vier torto. Peça VIP de quem não é VIP vira a primeira da lista */
function look($v, $vip){
  global $D; if (!is_array($v) || count($v) !== count($D['cats'])) return null; $r = [];
  foreach ($D['cats'] as $k => $c) {
    $x = $v[$k] ?? null; if (!is_array($x) || count($x) !== 3) return null;
    $lim = [count($c['itens']), count($D['cores']), count($D['estampas'])]; $t = [];
    for ($i = 0; $i < 3; $i++) { if (!isset($x[$i]) || !is_int($x[$i]) || $x[$i] < 0 || $x[$i] >= $lim[$i]) return null; $t[] = $x[$i]; }
    $de = $c['vip'][$t[0]] ?? ''; if ($de !== '' && $de !== $vip && !($de === 'c' && $vip !== '')) $t[0] = 0; // 'c' = de todo VIP
    $r[] = $t;
  }
  return $r;
}
function look_robo($tema){
  global $D; $T = $D['temas'][$tema]; $r = []; $caprichado = random_int(45, 90); $usaVestido = isset($T['pref']['vestido']) && random_int(0, 99) < 65;
  foreach ($D['cats'] as $c) {
    $p = $T['pref'][$c['id']] ?? null; $i = sorteia(comuns($c));
    if ($p && random_int(0, 99) < $caprichado) $i = sorteia($p);
    elseif (in_array($c['id'], ['cabeca','oculos','costas','mao','joia'], true) && random_int(0, 99) < 70) $i = 0;
    if ($c['id'] === 'vestido') $i = $usaVestido ? sorteia($p) : 0;
    $cor = random_int(0, 99) < $caprichado ? sorteia($T['cores']) : random_int(0, count($D['cores']) - 1);
    $r[] = [$i, $cor, random_int(0, 99) < 55 ? 0 : random_int(0, count($D['estampas']) - 1)];
  }
  $r[0] = [0, 0, 0];
  return $r;
}
/* estrelas que um robô dá: quanto mais a ver com o tema, melhor */
function nota_robo($l, $tema){
  global $D; $T = $D['temas'][$tema]; $a = 0; $cor = 0; $vest = 0; $nv = 0;
  foreach ($D['cats'] as $k => $c) if ($c['id'] === 'vestido') $vest = $l[$k][0];
  foreach ($D['cats'] as $k => $c) {
    $id = $c['id']; if ($vest && ($id === 'cima' || $id === 'baixo')) continue;
    if (in_array($l[$k][0], $T['pref'][$id] ?? [], true)) $a++;
    if (isset($c['vip'][$l[$k][0]]) && $nv < 2) { $nv++; $a++; } // VIP combina com qualquer tema
    if (!empty($c['cor']) && $id !== 'cabelo' && !($l[$k][0] === 0 && in_array($c['itens'][0], ['Nada', 'Nenhum'], true)) && in_array($l[$k][1], $T['cores'], true)) $cor++;
  }
  if ($cor >= 2) $a++;
  $n = 2 + 3 * min(1, $a / 4) + random_int(-70, 70) / 100;
  return max(1, min(5, (int)round($n)));
}
function humanos($s){ return array_filter($s['j'], fn($j) => empty($j['bot'])); }
function robos(&$s){
  global $D; $jog = count(array_filter($s['j'], fn($j) => $j['joga']));
  foreach (array_reverse($s['j'], true) as $k => $j) if ($jog > MINIMO && !empty($j['bot'])) { unset($s['j'][$k]); $jog--; }
  while ($jog < MINIMO) {
    $livres = array_values(array_diff($D['robos'], array_column($s['j'], 'nome')));
    $s['j'][(string)$s['prox']++] = ['nome' => sorteia($livres), 'bot' => 1, 'joga' => true, 'pronto' => true, 'look' => null]; $jog++;
  }
}
/* relógio do lobby: passa de fase quando o tempo acaba */
function avanca(&$s, $agora){
  global $D;
  if (!humanos($s)) { $s = ['prox' => $s['prox'], 'rodada' => 0, 'fase' => 'sala', 'ini' => $agora, 'fim' => $agora + T_SALA, 'tema' => -1, 'usados' => [], 'j' => [], 'des' => [], 'v' => [], 'res' => []]; return; }
  if ($s['fase'] === 'vestir') {
    $f = array_filter(humanos($s), fn($j) => $j['joga'] && !$j['pronto']);
    if (!$f && $s['fim'] > $agora + 2) $s['fim'] = $agora + 2;
  }
  if ($agora < $s['fim']) return;
  if ($s['fase'] === 'sala') {
    $l = array_values(array_diff(array_keys($D['temas']), $s['usados'])); $s['tema'] = sorteia($l);
    $s['usados'] = array_slice(array_merge($s['usados'], [$s['tema']]), -10);
    foreach ($s['j'] as $k => $j) { $s['j'][$k]['joga'] = true; $s['j'][$k]['pronto'] = !empty($j['bot']); }
    robos($s); $s['rodada']++; $s['fase'] = 'vestir'; $s['fim'] = $agora + T_VESTIR; $s['v'] = []; $s['des'] = []; $s['res'] = [];
  } elseif ($s['fase'] === 'vestir') {
    $d = []; foreach ($s['j'] as $k => $j) {
      if (!$j['joga'] || (empty($j['bot']) && !$j['look'])) continue;
      $d[] = ['id' => (int)$k, 'nome' => $j['nome'], 'bot' => !empty($j['bot']) ? 1 : 0, 'look' => !empty($j['bot']) ? look_robo($s['tema']) : $j['look']];
    }
    shuffle($d); $s['des'] = $d; $s['fase'] = 'desfile'; $s['fim'] = $agora + T_VEZ * count($d);
  } elseif ($s['fase'] === 'desfile') {
    $res = []; foreach ($s['des'] as $d) {
      $v = array_values($s['v'][$d['id']] ?? []);
      foreach ($s['des'] as $b) if ($b['bot'] && $b['id'] !== $d['id']) $v[] = nota_robo($d['look'], $s['tema']);
      $res[] = ['id' => $d['id'], 'm' => $v ? round(array_sum($v) / count($v), 2) : 0, 'n' => count($v)];
    }
    usort($res, fn($a, $b) => $b['m'] <=> $a['m']); $s['res'] = $res; $s['fase'] = 'podio'; $s['fim'] = $agora + T_PODIO;
  } else {
    $s['fase'] = 'sala'; $s['fim'] = $agora + T_SALA; $s['des'] = []; $s['res'] = []; $s['v'] = [];
  }
  $s['ini'] = $agora;
}
function mexe($n, $fn){
  global $DIR;
  $fp = @fopen("$DIR/dv_$n.php", 'c+'); if (!$fp) return null;
  flock($fp, LOCK_EX); $agora = microtime(true);
  $s = json_decode(substr((string)stream_get_contents($fp), strlen(CAB)), true);
  if (!is_array($s) || !isset($s['fase'])) $s = ['prox' => 1, 'j' => []];
  foreach ($s['j'] as $k => $j) if (empty($j['bot']) && $agora - $j['visto'] > SUMIU) unset($s['j'][$k]);
  avanca($s, $agora);
  $r = $fn($s, $agora);
  $txt = CAB . json_encode($s, JSON_UNESCAPED_UNICODE);
  rewind($fp); fwrite($fp, $txt); ftruncate($fp, strlen($txt)); fflush($fp); flock($fp, LOCK_UN); fclose($fp);
  return $r;
}
function estado($s, $id, $agora){
  $js = []; foreach ($s['j'] as $k => $j) $js[] = ['id' => (int)$k, 'nome' => $j['nome'], 'bot' => !empty($j['bot']) ? 1 : 0, 'pronto' => $j['pronto'] ? 1 : 0, 'joga' => $j['joga'] ? 1 : 0];
  return ['ok' => true, 'fase' => $s['fase'], 'resta' => round($s['fim'] - $agora, 2), 'foi' => round($agora - $s['ini'], 2), 'vez' => T_VEZ, 'tema' => $s['tema'], 'rodada' => $s['rodada'],
    'eu' => (int)$id, 'j' => $js, 'des' => $s['des'], 'res' => $s['res']];
}

$acao = campo('acao');
if ($acao === 'ping') out(['ok' => true]);
if ($acao === 'entrar') {
  $nome = apelido(campo('nome')); if ($nome === '') out(['ok' => false, 'erro' => 'nome']);
  $vip = vip($nome); $lk = look(json_decode(campo('look'), true), $vip); if (!$lk) out(['ok' => false, 'erro' => 'look']);
  $tok = bin2hex(random_bytes(8));
  for ($n = 1; $n <= LOBBIES; $n++) {
    $r = mexe($n, function(&$s, $agora) use ($nome, $tok, $n, $lk, $vip) {
      if (count(humanos($s)) >= MAX_JOG) return null;
      $joga = $s['fase'] === 'sala' || ($s['fase'] === 'vestir' && $s['fim'] - $agora > 35); $id = (string)$s['prox']++;
      $s['j'][$id] = ['nome' => $nome, 'tok' => $tok, 'visto' => $agora, 'joga' => $joga, 'pronto' => false, 'vip' => $vip, 'look' => $lk];
      if ($s['fase'] === 'vestir' && $joga) robos($s);
      return ['lobby' => $n, 'id' => (int)$id, 'tok' => $tok] + estado($s, $id, $agora);
    });
    if ($r) out($r);
  }
  out(['ok' => false, 'erro' => 'cheio']);
}
$n = (int)campo('lobby'); $id = (string)(int)campo('id'); $tok = campo('tok');
if ($n < 1 || $n > LOBBIES || !is_file("$DIR/dv_$n.php")) out(['ok' => false, 'erro' => 'fora']);
if ($acao !== 'troca' && $acao !== 'sair') out(['ok' => false, 'erro' => 'acao']);
$r = mexe($n, function(&$s, $agora) use ($id, $tok, $acao) {
  if (!isset($s['j'][$id]['tok']) || !hash_equals($s['j'][$id]['tok'], $tok)) return ['ok' => false, 'erro' => 'fora'];
  if ($acao === 'sair') { unset($s['j'][$id]); return ['ok' => true]; }
  $s['j'][$id]['visto'] = $agora;
  if (campo('look') !== '' && strlen(campo('look')) < 400 && ($l = look(json_decode(campo('look'), true), $s['j'][$id]['vip'] ?? ''))) $s['j'][$id]['look'] = $l;
  if (campo('pronto') !== '' && $s['fase'] === 'vestir') $s['j'][$id]['pronto'] = campo('pronto') === '1';
  $alvo = (int)campo('alvo'); $est = (int)campo('est');
  if ($s['fase'] === 'desfile' && $est >= 1 && $est <= 5 && $alvo !== (int)$id)
    foreach ($s['des'] as $k => $d) if ($d['id'] === $alvo) {
      $t = $agora - $s['ini'] - $k * T_VEZ; if ($t >= 0 && $t < T_VEZ + 2) $s['v'][$alvo][$id] = $est; // só vota em quem está na passarela
    }
  return estado($s, $id, $agora);
});
out($r ?: ['ok' => false, 'erro' => 'fora']);
