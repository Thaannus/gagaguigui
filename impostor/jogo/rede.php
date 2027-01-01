<?php
/* impostor.php — "O Bichinho Impostor" online.
   Sem código: quem entra cai na primeira nave com vaga (até 8). Quem escreve a mesma palavra da turma cai numa nave só deles.
   O servidor sorteia o impostor e decide ataques, tarefas, reuniões e votos; cada aparelho só recebe o que pode saber.
   Não existe chat: só frases prontas. */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
const MAX_JOG = 8; const NAVES = 20; const SUMIU = 12; const MIN_BIX = 6;
const CAB = "<?php exit; ?>\n";
const SX = 700; const SY = 515; const ESPERA_ATAQUE = 17; const ESPERA_REUNIAO = 18; const POR_TRIP = 8.5;
const CORES = ['#ff5b6e','#ff9a3f','#ffd23f','#5bd96b','#39c7b0','#4aa3ff','#7d8cff','#b07bff','#ff7bd0','#ffffff'];
const CHAPEUS = ['none','party','cap','bow','flower','crown','prop','top'];
const NOMES = ['Pim','Tuca','Belo','Nina','Zuzu','Dudu','Lilo','Fofo','Tito','Mel','Bibi','Juba','Pipo','Nico'];
if (!defined('PASSOU')) { http_response_code(403); exit; }
$DIR = dirname(__DIR__, 2) . '/salas';
if (!is_dir($DIR)) { @mkdir($DIR, 0775, true); }
function out($a){ echo json_encode($a, JSON_UNESCAPED_UNICODE); exit; }
function campo($k){ return isset($_POST[$k]) && is_string($_POST[$k]) ? $_POST[$k] : ''; }
function vazia(){ return ['fase'=>'espera','ate'=>0,'ep'=>1,'prox'=>1,'j'=>[],'p'=>[],'corpos'=>[],'nc'=>1,'tar'=>0,'total'=>1,'mcd'=>0,'mae'=>0,'v'=>[],'f'=>[],'res'=>null,'sub'=>'','ev'=>[],'nev'=>1,'ult'=>'','lado'=>'','todos'=>0]; }

/* abre a nave com trava, faz o tempo andar, muda e salva */
function mexe($arq, $fn){
  global $DIR;
  $fp = @fopen("$DIR/$arq.php", 'c+'); if (!$fp) return null;
  flock($fp, LOCK_EX);
  $s = json_decode(substr((string)stream_get_contents($fp), strlen(CAB)), true);
  if (!is_array($s) || !isset($s['fase'])) $s = vazia();
  $agora = microtime(true);
  anda($s, $agora);
  $r = $fn($s, $agora);
  $txt = CAB . json_encode($s, JSON_UNESCAPED_UNICODE);
  rewind($fp); fwrite($fp, $txt); ftruncate($fp, strlen($txt)); fflush($fp);
  flock($fp, LOCK_UN); fclose($fp);
  return $r;
}
function vivos($s, $imp = null){ return array_filter($s['p'], fn($p) => $p['vivo'] && ($imp === null || $p['imp'] === $imp)); }
function longe($a, $b){ return hypot($a['x'] - $b['x'], $a['y'] - $b['y']); }

function larga(&$s, $k){ // saiu no meio: o computador assume o bichinho, a partida continua
  unset($s['j'][$k]); if (isset($s['p'][$k])) $s['p'][$k]['bot'] = true;
}
function anda(&$s, $t){
  foreach ($s['j'] as $k => $j) if ($t - $j['visto'] > SUMIU) larga($s, $k);
  if (!$s['j']) { $px = $s['prox']; $ult = $s['ult']; $s = vazia(); $s['prox'] = $px; $s['ult'] = $ult; return; }
  // quem calcula os bichinhos do computador
  $ok = fn($k) => isset($s['j'][$k]) && !$s['j'][$k]['oc'] && $t - $s['j'][$k]['visto'] < 2.5;
  if (!$ok($s['mae'])) { foreach (array_keys($s['j']) as $k) if ($ok($k)) { $s['mae'] = $k; break; } }
  if ($s['fase'] === 'contando' && $t >= $s['ate']) comeca($s, $t);
  elseif ($s['fase'] === 'reuniao') {
    $falta = false;
    foreach (vivos($s) as $k => $p) if (!$p['bot'] && !isset($s['v'][$k])) $falta = true;
    if (!$falta && $s['ate'] - $t > 4 && $t - $s['todos'] > 7) $s['ate'] = $t + 3; // todo mundo votou
    if ($t >= $s['ate']) apura($s, $t);
  }
  elseif ($s['fase'] === 'resultado' && $t >= $s['ate']) { $s['fase'] = 'jogo'; $s['ep']++; venceu($s, $t); }
  elseif ($s['fase'] === 'fim' && $t >= $s['ate']) { $s['fase'] = 'espera'; $s['p'] = []; $s['corpos'] = []; $s['res'] = null; $s['ep']++; }
}
function comeca(&$s, $t){
  $s['p'] = []; $cores = CORES; $nomes = NOMES; shuffle($cores); shuffle($nomes);
  foreach ($s['j'] as $k => $j) {
    $c = in_array($j['cor'], $cores, true) ? $j['cor'] : $cores[0];
    $cores = array_values(array_diff($cores, [$c])); $nomes = array_values(array_diff($nomes, [$j['nome']]));
    $s['p'][$k] = ['nome'=>$j['nome'],'cor'=>$c,'hat'=>$j['hat'],'bot'=>false,'tok'=>$j['tok']];
  }
  $gente = array_keys($s['p']);
  for ($b = 1; count($s['p']) < MIN_BIX; $b++)
    $s['p'][(string)(-$b - 1)] = ['nome'=>array_pop($nomes),'cor'=>array_pop($cores),'hat'=>CHAPEUS[random_int(0, 7)],'bot'=>true,'tok'=>''];
  $i = 0; $n = count($s['p']);
  foreach ($s['p'] as $k => &$p) { $a = $i++ / $n * 6.283; $p += ['vivo'=>true,'imp'=>false,'x'=>SX + cos($a) * 85,'y'=>SY + sin($a) * 65,'l'=>0,'fz'=>0,'cd'=>$t + ESPERA_ATAQUE,'ut'=>0]; } unset($p);
  // sorteio: gente tem mais chance que bichinho do computador, e quase nunca a mesma pessoa duas vezes seguidas
  for ($q = $n >= 7 ? 2 : 1; $q > 0; $q--) {
    $saco = [];
    foreach ($s['p'] as $k => $p) { if ($p['imp']) continue; $peso = $p['bot'] ? 2 : ((string)$k === (string)$s['ult'] ? 1 : 5); for ($w = 0; $w < $peso; $w++) $saco[] = $k; }
    $e = $saco[random_int(0, count($saco) - 1)]; $s['p'][$e]['imp'] = true;
  }
  $s['ult'] = ''; foreach ($s['p'] as $k => $p) if ($p['imp'] && !$p['bot']) $s['ult'] = (string)$k;
  $s['total'] = (int)round(count(vivos($s, false)) * POR_TRIP);
  $s['tar'] = 0; $s['corpos'] = []; $s['ev'] = []; $s['res'] = null; $s['mcd'] = $t + ESPERA_REUNIAO; $s['fase'] = 'jogo'; $s['ep']++; $s['ate'] = 0;
}
function venceu(&$s, $t){
  $i = count(vivos($s, true)); $c = count(vivos($s, false)); $l = '';
  if ($i === 0) $l = 'crew:reuniao'; elseif ($i >= $c) $l = 'imp:kills'; elseif ($s['tar'] >= $s['total']) $l = 'crew:tarefas';
  if ($l !== '') { $s['fase'] = 'fim'; $s['lado'] = $l; $s['ate'] = $t + 12; $s['ep']++; }
}
function apura(&$s, $t){
  $ac = []; foreach ($s['v'] as $k => $v) if (isset($s['p'][$k]) && !$s['p'][$k]['bot'] && $v['q'] !== '-1') $ac[] = $v['q'];
  $cont = []; $pulou = 0;
  foreach (vivos($s) as $k => $p) {
    $v = $s['v'][$k] ?? ['q' => '-1', 'c' => 0]; $q = $v['q'];
    // bichinho do computador em dúvida pode acreditar na acusação de alguém
    if ($p['bot'] && !$v['c'] && $ac && random_int(1, 100) <= 45) { $a = $ac[random_int(0, count($ac) - 1)]; if ($a !== (string)$k) $q = $a; }
    if ($q === '-1' || !isset($s['p'][$q]) || !$s['p'][$q]['vivo']) $pulou++; else $cont[$q] = ($cont[$q] ?? 0) + 1;
  }
  arsort($cont); $ks = array_keys($cont); $e = null;
  if ($ks && $cont[$ks[0]] > $pulou && (count($ks) < 2 || $cont[$ks[1]] < $cont[$ks[0]])) $e = (string)$ks[0];
  if ($e !== null) $s['p'][$e]['vivo'] = false;
  $s['res'] = ['q' => $e === null ? null : (int)$e, 'imp' => $e !== null && $s['p'][$e]['imp'], 'cont' => (object)$cont];
  foreach ($s['p'] as &$p) $p['cd'] = max($p['cd'], $t + 12); unset($p);
  $s['fase'] = 'resultado'; $s['ate'] = $t + 4; $s['mcd'] = $t + 4 + ESPERA_REUNIAO;
}
/* um pedido vindo do aparelho $id */
function acao(&$s, $id, $a, $t){
  $tp = $a['t'] ?? '';
  if ($tp === 'c') { if ($s['fase'] === 'espera') { $s['fase'] = 'contando'; $s['ate'] = $t + 4; } return; }
  $k = (string)(int)($a['de'] ?? $id); if ($tp === 'f') $k = (string)$id;
  if (!isset($s['p'][$k])) return; $p = &$s['p'][$k];
  if ($k !== (string)$id && !($p['bot'] && (string)$s['mae'] === (string)$id)) return; // só mexe no seu, ou nos do computador se for quem calcula
  if ($s['fase'] === 'jogo') {
    if ($tp === 'm') {
      $q = (string)(int)($a['q'] ?? 0);
      if (!$p['vivo'] || !$p['imp'] || $t < $p['cd'] - .4 || !isset($s['p'][$q]) || !$s['p'][$q]['vivo'] || $s['p'][$q]['imp'] || longe($p, $s['p'][$q]) > 170) return;
      $v = &$s['p'][$q]; $v['vivo'] = false; $v['fz'] = 0; $p['cd'] = $t + ESPERA_ATAQUE;
      $s['corpos'][] = ['id'=>$s['nc']++,'x'=>round($v['x']),'y'=>round($v['y']),'cor'=>$v['cor'],'hat'=>$v['hat'],'nome'=>$v['nome']];
      $s['ev'][] = ['n'=>$s['nev']++,'k'=>(int)$k,'v'=>(int)$q,'x'=>round($v['x']),'y'=>round($v['y'])]; $s['ev'] = array_slice($s['ev'], -6);
      unset($v); venceu($s, $t);
    } elseif ($tp === 't') {
      if ($p['imp'] || $t - $p['ut'] < 2 || (!$p['vivo'] && $p['bot'])) return;
      $p['ut'] = $t; $s['tar']++; venceu($s, $t);
    } elseif ($tp === 'r') {
      if (!$p['vivo']) return; $c = null; $ci = (int)($a['c'] ?? -1);
      if ($ci >= 0) { foreach ($s['corpos'] as $b) if ($b['id'] === $ci && longe($p, $b) < 170) $c = $b; if (!$c) return; }
      elseif ($t < $s['mcd']) return;
      $s['sub'] = $c ? "{$p['nome']} encontrou {$c['nome']} caído!" : "{$p['nome']} chamou reunião de emergência!";
      $s['fase'] = 'reuniao'; $s['todos'] = $t; $s['ate'] = $t + 40; $s['v'] = []; $s['f'] = []; $s['res'] = null; $s['corpos'] = []; $s['ep']++;
      $i = 0; $n = count(vivos($s)); foreach ($s['p'] as &$z) if ($z['vivo']) { $an = $i++ / $n * 6.283; $z['x'] = SX + cos($an) * 85; $z['y'] = SY + sin($an) * 65; $z['fz'] = 0; } unset($z);
    }
  } elseif ($s['fase'] === 'reuniao' && $p['vivo']) {
    if ($tp === 'v') {
      $q = (string)(int)($a['q'] ?? -1); if ($q === $k) return;
      if ($q !== '-1' && (!isset($s['p'][$q]) || !$s['p'][$q]['vivo'])) return;
      $s['v'][$k] = ['q' => $q, 'c' => $p['bot'] && !empty($a['c']) ? 1 : 0];
      if ($p['bot']) $s['f'][$k] = [!empty($a['viu']) ? 11 : ($q === '-1' ? 3 : 10), (int)$q]; elseif ($q !== '-1') $s['f'][$k] = [10, (int)$q];
    } elseif ($tp === 'f') { $n = (int)($a['n'] ?? -1); if ($n >= 0 && $n < 6) $s['f'][$k] = [$n, 0]; }
  }
}
function visao($s, $id, $t){
  $eu = $s['p'][$id] ?? null; $mae = (string)$s['mae'] === (string)$id; $fim = $s['fase'] === 'fim';
  $botImp = false; foreach ($s['p'] as $p) if ($p['imp'] && $p['bot']) $botImp = true;
  $ps = []; foreach ($s['p'] as $k => $p) {
    $sabe = $fim || (string)$k === (string)$id || ($eu && $eu['imp']) || ($mae && ($p['bot'] || $botImp)) || ($s['res'] && $s['res']['q'] === (int)$k);
    $ps[] = [(int)$k,$p['nome'],$p['cor'],$p['hat'],$p['vivo']?1:0,round($p['x']),round($p['y']),$p['l'],$p['fz'],$p['bot']?1:0,$sabe&&$p['imp']?1:0];
  }
  $js = []; foreach ($s['j'] as $k => $j) $js[] = ['id'=>(int)$k,'nome'=>$j['nome'],'cor'=>$j['cor'],'hat'=>$j['hat']];
  $r = ['ok'=>true,'ep'=>$s['ep'],'fase'=>$s['fase'],'resta'=>max(0, round($s['ate'] - $t, 1)),'j'=>$js,'p'=>$ps,'corpos'=>$s['corpos'],'tar'=>$s['tar'],'total'=>$s['total'],'mcd'=>max(0, round($s['mcd'] - $t, 1)),'cd'=>$eu ? max(0, round($eu['cd'] - $t, 1)) : 0,'mae'=>$mae];
  if ($s['fase'] === 'reuniao' || $s['fase'] === 'resultado') { $r['sub'] = $s['sub']; $r['f'] = (object)$s['f']; $r['res'] = $s['res']; $r['vot'] = array_map('intval', array_keys(array_filter($s['v'], fn($v, $k) => !($s['p'][$k]['bot'] ?? true), ARRAY_FILTER_USE_BOTH))); }
  if ($fim) { $r['lado'] = $s['lado']; $r['res'] = null; }
  if ($mae) $r['ev'] = $s['ev'];
  return $r;
}
/* alguns apelidos secretos ganham fantasia (aqui só o embaralhado deles) */
const FANTASIAS = ['35dda254810acf89577487fa98c30946e74bf9f065c71498bb0a0884451ec682' => 'galinha', 'a75db9ecc4101eefd52892cb6b6606b861ea8a831845ecdcd3b4520129b40f02' => 'rato', 'f49e95c45f53eb45210537d490b2c8195c9dd1587e75004ae5b4ebbe31e9097f' => 'ratoqueijo',
  '2d684026d7fa4d7afbd4a654522154132b971bdf80b1c6a821f9b1b714a69136' => 'pug', 'e649fce2a68cf7f073c5521f660746275b86d4a443448e8a4dcf65460191aa68' => 'troll', 'ace0a6809771785b1a1d1caaeb7c49b7b172e1ed4c4fbf79c48ad9d71f21de2e' => 'flores', '18d98a24f97ce7c78eaefa7a7bff5010b508d56578fdaea7463ba49b40780806' => 'lince', 'ea5254dc7c84d484a06dcc657758de5f01aafb4c62954efe4ff8cbe6a8484255' => 'lince', 'de7c9db47e114ab86599504f3b7a8001279d5deabb1878f6f8e52022321d03ab' => 'ovelha', 'd7cc7fd3c47adadbd68786f505a8892cdb1918cef8fabaad96c1c4c40eca70e4' => 'preguica'];
function fantasia($n){ return FANTASIAS[hash('sha256', 'fantasia:' . strtr(mb_strtolower(trim((string)preg_replace('/\s+/u', ' ', $n))), ['á'=>'a','à'=>'a','ã'=>'a','â'=>'a','é'=>'e','ê'=>'e','í'=>'i','ó'=>'o','ô'=>'o']))] ?? null; }
/* apelido: só letras (sem telefone, @ ou link) e sem palavrão */
function apelido($n){
  $n = mb_substr(trim((string)preg_replace('/\s+/u', ' ', (string)preg_replace('/[^\p{L} ]/u', '', $n))), 0, 20);
  $c = (string)preg_replace('/[^a-z]/', '', strtr(mb_strtolower($n), ['á'=>'a','à'=>'a','ã'=>'a','â'=>'a','é'=>'e','ê'=>'e','í'=>'i','ó'=>'o','ô'=>'o','õ'=>'o','ú'=>'u','ç'=>'c']));
  foreach (['caralh','porra','merda','bosta','buceta','boceta','puta','puto','viado','foder','fodas','fodid','piroca','cacete','arrombad','punhet','xoxota','xereca','fuck','shit','bitch','nazi','hitler','estupr','sexo','penis','vagina','otario','vadia','piranha'] as $x) if (strpos($c, $x) !== false) return '';
  return in_array($c, ['cu','pau','pinto','rola','pica'], true) ? '' : $n;
}

$acao = campo('acao');
if ($acao === 'ping') out(['ok' => true]);
if ($acao === 'fantasia') out(['ok' => true, 'hat' => fantasia(campo('nome'))]); // jogar sozinho

if ($acao === 'entrar') {
  $nome = apelido(campo('nome')); if ($nome === '') out(['ok' => false, 'erro' => 'nome']);
  $cor = in_array(campo('cor'), CORES, true) ? campo('cor') : CORES[5]; $hat = in_array(campo('hat'), CHAPEUS, true) ? campo('hat') : 'none'; $hat = fantasia($nome) ?? $hat;
  $pal = mb_strtolower((string)preg_replace('/[^\p{L}\p{N}]/u', '', campo('palavra')));
  $tok = preg_match('/^[0-9a-f]{16}$/', campo('tok')) ? campo('tok') : bin2hex(random_bytes(8));
  if ($pal !== '') {
    foreach (glob("$DIR/impt_*.php") ?: [] as $v) if (time() - (int)@filemtime($v) > 86400) @unlink($v);
    $arqs = ['impt_' . substr(hash('sha256', 'nave:' . mb_substr($pal, 0, 20)), 0, 20)];
  } else $arqs = array_map(fn($n) => "imp_$n", range(1, NAVES));
  foreach ($arqs as $arq) {
    $r = mexe($arq, function(&$s, $t) use ($nome, $cor, $hat, $tok, $arq) {
      $id = null;
      foreach ($s['j'] as $k => $j) if (hash_equals($j['tok'], $tok)) $id = (string)$k;           // já estava aqui
      if ($id === null) foreach ($s['p'] as $k => $p) if ($p['tok'] !== '' && hash_equals($p['tok'], $tok)) $id = (string)$k; // voltou: pega o bichinho de volta
      if ($id === null) { if (count($s['j']) >= MAX_JOG) return null; $id = (string)$s['prox']++; }
      elseif (!isset($s['j'][$id]) && count($s['j']) >= MAX_JOG) return null;
      $n = $nome; $i = 2; $tem = []; foreach ($s['j'] as $k => $j) if ((string)$k !== $id) $tem[] = mb_strtolower($j['nome']);
      while (in_array(mb_strtolower($n), $tem, true)) $n = $nome . ' ' . $i++;
      $s['j'][$id] = ['nome'=>$n,'cor'=>$cor,'hat'=>$hat,'tok'=>$tok,'visto'=>$t,'oc'=>false];
      if (isset($s['p'][$id])) $s['p'][$id]['bot'] = false;
      return ['ok'=>true,'nave'=>$arq,'id'=>(int)$id,'tok'=>$tok];
    });
    if ($r) out($r);
  }
  out(['ok' => false, 'erro' => 'cheio']);
}

$arq = campo('nave'); $id = (string)(int)campo('id'); $tok = campo('tok');
if (!preg_match('/^(imp_([1-9]|1\d|20)|impt_[0-9a-f]{20})$/', $arq) || !is_file("$DIR/$arq.php")) out(['ok' => false, 'erro' => 'fora']);
if ($acao !== 'troca' && $acao !== 'sair') out(['ok' => false, 'erro' => 'acao']);
$e = strlen(campo('e')) < 3000 ? json_decode(campo('e'), true) : null; $as = strlen(campo('a')) < 4000 ? json_decode(campo('a'), true) : null;
$r = mexe($arq, function(&$s, $t) use ($id, $tok, $e, $as, $acao) {
  if (!isset($s['j'][$id]) || !hash_equals($s['j'][$id]['tok'], $tok)) return ['ok' => false, 'erro' => 'fora'];
  if ($acao === 'sair') { larga($s, $id); return ['ok' => true]; }
  $s['j'][$id]['visto'] = $t; $s['j'][$id]['oc'] = !empty($e['oc']);
  if (is_array($e) && ($e['ep'] ?? 0) === $s['ep'] && $s['fase'] === 'jogo' && is_array($e['p'] ?? null)) foreach (array_slice($e['p'], 0, 10) as $q) {
    if (!is_array($q) || count($q) < 5) continue; $k = (string)(int)$q[0];
    if (!isset($s['p'][$k]) || !is_numeric($q[1]) || !is_numeric($q[2])) continue;
    if ($k !== $id && !($s['p'][$k]['bot'] && (string)$s['mae'] === $id)) continue;
    $s['p'][$k]['x'] = max(0, min(1400, (float)$q[1])); $s['p'][$k]['y'] = max(0, min(980, (float)$q[2])); $s['p'][$k]['l'] = $q[3] ? 1 : 0; $s['p'][$k]['fz'] = $q[4] ? 1 : 0;
  }
  if (is_array($as)) foreach (array_slice($as, 0, 20) as $a) if (is_array($a)) acao($s, $id, $a, $t);
  return visao($s, $id, $t);
});
out($r ?: ['ok' => false, 'erro' => 'fora']);
