<?php
/* Pasta de jogos de terror. Cada vez que alguém vai jogar, precisa da senha.
   A senha NÃO está escrita aqui, só o embaralhado dela.
   Um jogo pode ter senha própria: é o 5º item da linha dele. */
const SENHA = '$2y$12$DbgsHBAbqP0skjEmWhiP6OUTo/YYWvGlX53UIFzKnoibdTg4rFIEq';
$JOGOS = [
  'ratao' => ['A Noite do Ratão', 'Fuja do rato gigante no escuro. Sozinho ou com até 8 jogadores.', 'ratao.html', '#ffc93c'],
  'ovo'   => ['O Falso Super Ovo', 'Você tem 3 dias para descobrir o que há de errado com ele.', 'ovo-falso.html', '#4db4f0'],
  'van'   => ['A Última Van', 'Apocalipse zumbi em 3D. Conserte a van e fuja da cidade.', 'ultima-van.html', '#a8cf5c'],
  'parkour' => ['Parkour do Pesadelo', 'Todo mundo junto na mesma pista, sem código de sala. A senha é só deste jogo.', 'parkour.html', '#8fe36b',
    '$2y$12$3kHu.Ep/H7urQQQy8IajaeeY8MHlLanQx2GeZVHR2aPW1HGwnNBsa'],
  'montanha' => ['Montanha-Russa do Medo', 'Entre na fila, sente com a sua dupla e segure firme. Até 8 por viagem, sem código de sala.', 'montanha.html', '#ff8a4a'],
  'barata' => ['A Barata Voadora', 'Festa do pijama com visita voadora: a Lola foge, a Coqui assiste e um chinelo resolve. De 1 a 5 jogadores. A senha é só deste jogo.', 'barata.html', '#c8e04a',
    '$2y$12$enHyLU3aC9MU2HDu5lYyEuTSQJd8PMzKeOnZkyhrSHgaGX/cfkovK'],
  'fora'  => ['O Monstro Lá Fora', 'Um enfrenta o monstro, outro cuida da base. De 1 a 5 jogadores. A senha é só deste jogo.', 'la-fora.html', '#ff9ccf',
    '$2y$12$7EcNKeu.s8Cb8dva63va8Ou7N5Q2YCpfBTbqICXmAgdqUP1E/Ri.u'],
];
session_set_cookie_params(['path' => '/terror/', 'httponly' => true, 'samesite' => 'Lax', 'secure' => !empty($_SERVER['HTTPS'])]);
session_name('terror'); session_start();
header('X-Robots-Tag: noindex');
$agora = time();

/* ---- arquivos do jogo: só para quem acabou de passar pela senha ---- */
if (isset($_GET['f'])) {
  $f = basename((string)$_GET['f']);
  $ok = ($_SESSION['ate'] ?? 0) > $agora; session_write_close();
  if (!$ok || !preg_match('/^[a-z0-9.-]+\.js$/', $f) || !is_file(__DIR__ . "/jogos/$f")) { http_response_code(403); exit; }
  header('Content-Type: text/javascript; charset=utf-8'); header('Cache-Control: private, no-cache');
  $et = '"' . md5_file(__DIR__ . "/jogos/$f") . '"'; header("ETag: $et");
  if (trim($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $et) { http_response_code(304); exit; }
  if (!ini_get('zlib.output_compression')) ob_start('ob_gzhandler');
  readfile(__DIR__ . "/jogos/$f"); exit;
}
header('Cache-Control: no-store');
$j = (string)($_POST['j'] ?? $_GET['j'] ?? '');
$sala = preg_match('/^\d{5}$/', (string)($_POST['sala'] ?? $_GET['sala'] ?? '')) ? (string)($_POST['sala'] ?? $_GET['sala']) : '';
$erro = '';

/* ---- conferir a senha (10 erros seguidos = espera 10 minutos) ---- */
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($JOGOS[$j])) {
  $dir = dirname(__DIR__) . '/salas'; if (!is_dir($dir)) @mkdir($dir, 0775, true);
  $arq = $dir . '/t_' . substr(hash('sha256', 'terror' . ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 20) . '.php';
  $c = is_file($arq) && $agora - filemtime($arq) < 600 ? (int)substr((string)file_get_contents($arq), 14) : 0;
  $s = mb_strtolower(trim(is_string($_POST['senha'] ?? null) ? $_POST['senha'] : ''));
  if ($c >= 10) $erro = 'Muitas tentativas. Espere 10 minutos.';
  elseif (strlen($s) <= 60 && password_verify($s, $JOGOS[$j][4] ?? SENHA)) {
    @unlink($arq); $_SESSION['entrada'] = $j;
    header('Location: ./?j=' . $j . ($sala && in_array($j, ['ratao', 'fora', 'barata']) ? '&sala=' . $sala : ''), true, 303); exit;
  } else { @file_put_contents($arq, '<?php exit; ?>' . ($c + 1)); $erro = 'Senha errada… alguém ouviu você errar.'; }
}
/* ---- entrada vale uma vez só: recarregou, pede a senha de novo ---- */
elseif (isset($JOGOS[$j]) && ($_SESSION['entrada'] ?? '') === $j) {
  unset($_SESSION['entrada']); $_SESSION['ate'] = $agora + 300; session_write_close();
  $h = file_get_contents(__DIR__ . '/jogos/' . $JOGOS[$j][2]);
  echo preg_replace('/<script src="([a-z0-9.-]+\.js)">/', '<script src="./?f=$1">', $h); exit;
}
if ($sala && $j !== 'fora' && $j !== 'barata') $j = 'ratao';
$e = fn($t) => htmlspecialchars($t, ENT_QUOTES, 'UTF-8');
?>
<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Jogos de Terror</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="color-scheme" content="dark">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Fredoka:wght@400;600&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;min-height:100dvh;background:#150c1f;color:#f3ead9;font:17px/1.4 Fredoka,system-ui,sans-serif;padding:calc(16px + env(safe-area-inset-top)) 16px 32px}
main{max-width:460px;margin:auto;display:grid;grid-template-columns:minmax(0,1fr);gap:14px}h1{font:800 46px/1 'Baloo 2',sans-serif;margin:0;text-align:center}
.olhos{height:92px;display:flex;justify-content:center;align-items:center;gap:34px}.olhos i{width:46px;height:34px;border-radius:50%;background:radial-gradient(circle,#0a0208 0 16%,#ffb04a 18%,#ff3a22 48%,#3a0308 75%);animation:p 5s infinite}
@keyframes p{0%,92%,100%{transform:none}95%{transform:scaleY(.05)}}@media(prefers-reduced-motion:reduce){.olhos i{animation:none}}
p{margin:0}.t{text-align:center;color:#b7a6c6}
form{background:#2b1a3b;border:3px solid #0a0510;border-left:12px solid var(--c);border-radius:18px;padding:12px 14px}
h2{font:800 25px/1.1 'Baloo 2',sans-serif;margin:0;color:var(--c)}.l{display:flex;gap:8px;margin-top:10px}
input{flex:1;min-width:0;min-height:50px;font:inherit;font-size:18px;color:inherit;background:#0a0510;border:3px solid #4a3160;border-radius:13px;padding:6px 12px}
button{min-height:50px;font:800 19px 'Baloo 2',sans-serif;border:3px solid #0a0510;border-radius:13px;background:var(--c);color:#1a0a12;padding:0 18px;cursor:pointer}
:focus-visible{outline:3px solid #f3ead9;outline-offset:2px}.e{color:#ff6a5e;font-weight:600;margin-top:8px}a{color:#b7a6c6;display:block;text-align:center;padding:12px}
</style></head><body><main>
<div class="olhos" aria-hidden="true"><i></i><i></i></div><h1>Jogos de Terror</h1>
<p class="t"><?= $sala ? 'Um amigo chamou você para a sala ' . $sala . '. Qual é a senha?' : 'Só entra quem sabe a senha.' ?></p>
<?php foreach ($JOGOS as $k => $g): if ($sala && $k !== $j) continue; ?>
<form method="post" action="./" style="--c:<?= $g[3] ?>"><h2><?= $e($g[0]) ?></h2><p><?= $e($g[1]) ?></p>
<input type="hidden" name="j" value="<?= $k ?>"><?php if ($sala): ?><input type="hidden" name="sala" value="<?= $sala ?>"><?php endif ?>
<div class="l"><input name="senha" type="password" maxlength="40" required placeholder="Senha" aria-label="Senha de <?= $e($g[0]) ?>" autocomplete="off" autocapitalize="none"><button>Jogar</button></div>
<?php if ($erro && $j === $k): ?><p class="e" role="alert"><?= $e($erro) ?></p><?php endif ?></form>
<?php endforeach ?>
<a href="../index.html">← Voltar para o GagaGuigui</a></main></body></html>
