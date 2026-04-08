<?php
require __DIR__ . '/../config.php';
session_start();
try {
  $cfg = oauthConfig();
  $appId = $cfg['FACEBOOK_APP_ID'];
  $appSecret = $cfg['FACEBOOK_APP_SECRET'];
  $redirectUri = rtrim($cfg['REDIRECT_BASE'], '/') . '/api/auth/facebook_callback.php';

  if (!isset($_GET['state']) || $_GET['state'] !== ($_SESSION['oauth_state'] ?? '')) { http_response_code(400); echo 'Invalid state'; exit; }
  if (!isset($_GET['code'])) { http_response_code(400); echo 'Missing code'; exit; }

  $code = $_GET['code'];
  $tokenUrl = 'https://graph.facebook.com/v17.0/oauth/access_token?' . http_build_query([
    'client_id' => $appId,
    'redirect_uri' => $redirectUri,
    'client_secret' => $appSecret,
    'code' => $code,
  ]);
  [$tStatus, $tResp] = http_get_json($tokenUrl);
  if ($tStatus !== 200) { http_response_code(500); echo 'Token exchange failed'; exit; }
  $token = json_decode($tResp, true);
  $access = $token['access_token'] ?? null;
  if (!$access) { http_response_code(500); echo 'No access token'; exit; }

  $meUrl = 'https://graph.facebook.com/me?fields=id,name,email';
  [$mStatus, $mResp] = http_get_json($meUrl, [ 'Authorization: Bearer ' . $access ]);
  if ($mStatus !== 200) { http_response_code(500); echo 'Failed userinfo'; exit; }
  $info = json_decode($mResp, true);
  $email = $info['email'] ?? null;
  if (!$email) { http_response_code(500); echo 'No email'; exit; }

  $pdo = db();
  $stmt = $pdo->prepare('SELECT id FROM users WHERE email = :email');
  $stmt->execute([':email' => $email]);
  $row = $stmt->fetch();
  if (!$row) {
    $rand = bin2hex(random_bytes(8));
    $hash = password_hash($rand, PASSWORD_DEFAULT);
    $ins = $pdo->prepare('INSERT INTO users (email, password_hash, created_at) VALUES (:email, :hash, NOW())');
    $ins->execute([':email' => $email, ':hash' => $hash]);
    $id = $pdo->lastInsertId();
  } else { $id = $row['id']; }
  $_SESSION['user'] = ['id' => $id, 'email' => $email];
  header('Location: /');
  exit;
} catch (Throwable $e) {
  http_response_code(500);
  echo 'Server error';
}
?>