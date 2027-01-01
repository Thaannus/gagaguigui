<?php
/* O Bichinho Impostor — só entra quem sabe a senha, pedida sempre que alguém vai jogar.
   A senha NÃO está escrita aqui, só o embaralhado dela. */
const SENHA = '$2y$12$YXR0Cx2y43Hp7AzO8QPW0uyQnt9M5rGFEPDmPaZ1RCwFEdXyLSIP.';
session_set_cookie_params(['path' => '/impostor/', 'httponly' => true, 'samesite' => 'Lax', 'secure' => !empty($_SERVER['HTTPS'])]);
session_name('impostor'); session_start();
header('X-Robots-Tag: noindex'); header('Cache-Control: no-store');
$agora = time(); $ok = ($_SESSION['ate'] ?? 0) > $agora;

/* ---- partida online e arquivo do jogo: só para quem passou pela senha ---- */
if (isset($_GET['r']) || isset($_GET['f'])) {
  session_write_close();
  if (!$ok) { http_response_code(403); exit; }
  if (isset($_GET['r'])) { define('PASSOU', 1); require __DIR__ . '/jogo/rede.php'; exit; }
  header('Content-Type: text/javascript; charset=utf-8'); readfile(__DIR__ . '/jogo/impostor-rede.js'); exit;
}
$erro = '';
/* ---- conferir a senha (10 erros seguidos = espera 10 minutos) ---- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $dir = dirname(__DIR__) . '/salas'; if (!is_dir($dir)) @mkdir($dir, 0775, true);
  $arq = $dir . '/ti_' . substr(hash('sha256', 'impostor' . ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 20) . '.php';
  $c = is_file($arq) && $agora - filemtime($arq) < 600 ? (int)substr((string)file_get_contents($arq), 14) : 0;
  $s = mb_strtolower(trim(is_string($_POST['senha'] ?? null) ? $_POST['senha'] : ''));
  if ($c >= 10) $erro = 'Muitas tentativas. Espere 10 minutos.';
  elseif (strlen($s) <= 60 && password_verify($s, SENHA)) { @unlink($arq); $_SESSION['entrada'] = 1; header('Location: ./', true, 303); exit; }
  else { @file_put_contents($arq, '<?php exit; ?>' . ($c + 1)); $erro = 'Senha errada! Será que você é o impostor?'; }
}
/* ---- entrada vale uma vez só: recarregou, pede a senha de novo ---- */
elseif (!empty($_SESSION['entrada'])) { unset($_SESSION['entrada']); $_SESSION['ate'] = $agora + 43200; session_write_close(); readfile(__DIR__ . '/jogo/jogo.html'); exit; }
?>
<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>O Bichinho Impostor</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="color-scheme" content="dark">
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;min-height:100dvh;background:#160f33;color:#fdf2e3;font:500 17px/1.45 Fredoka,system-ui,sans-serif;display:grid;place-items:center;padding:20px}
main{width:100%;max-width:420px;background:linear-gradient(180deg,#2a2160,#1c1542);border:3px solid #5a4fa0;border-radius:22px;padding:24px;text-align:center}
h1{font-size:30px;line-height:1.15;margin:0 0 8px}p{margin:0;color:#e7defb}
input{width:100%;min-height:54px;margin:18px 0 12px;font:600 20px Fredoka,sans-serif;text-align:center;color:#fff;background:#0f0a26;border:2px solid #5a4fa0;border-radius:14px;padding:8px 14px}
button{width:100%;min-height:54px;font:700 20px Fredoka,sans-serif;border:0;border-radius:16px;background:#ffd23f;color:#1a1338;box-shadow:0 5px 0 #c98a00;cursor:pointer}
:focus-visible{outline:3px solid #fff;outline-offset:2px}.e{color:#ff8a98;font-weight:600;margin-bottom:12px}a{display:block;color:#b8aee0;padding:18px 0 0}
</style></head><body><main><h1>🛸 O Bichinho Impostor</h1><p>Só entra na nave quem sabe a senha.</p>
<form method="post" action="./"><input name="senha" type="password" maxlength="40" required placeholder="Senha" aria-label="Senha" autocomplete="off" autocapitalize="none">
<?php if ($erro): ?><p class="e" role="alert"><?= htmlspecialchars($erro) ?></p><?php endif ?><button>Entrar</button></form>
<a href="../index.html">← Voltar para o GagaGuigui</a></main></body></html>
