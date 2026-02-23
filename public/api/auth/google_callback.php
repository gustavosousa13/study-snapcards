<?php
require __DIR__ . '/../config.php';
session_start();
try {
  $cfg = oauthConfig();
  $clientId = $cfg['GOOGLE_CLIENT_ID'];
  $clientSecret = $cfg['GOOGLE_CLIENT_SECRET'];
  $redirectUri = rtrim($cfg['REDIRECT_BASE'], '/') . '/api/auth/google_callback.php';

  if (!isset($_GET['state']) || $_GET['state'] !== ($_SESSION['oauth_state'] ?? '')) {
    http_response_code(400); echo 'Invalid state'; exit;
  }
  if (!isset($_GET['code'])) { http_response_code(400); echo 'Missing code'; exit; }
  $code = $_GET['code'];

  // Exchange code for tokens
  [$status, $resp] = http_post_form('https://oauth2.googleapis.com/token', [
    'code' => $code,
    'client_id' => $clientId,
    'client_secret' => $clientSecret,
    'redirect_uri' => $redirectUri,
    'grant_type' => 'authorization_code'
  ]);
  if ($status !== 200) { http_response_code(500); echo 'Token exchange failed'; exit; }
  $token = json_decode($resp, true);
  $access = $token['access_token'] ?? null;
  if (!$access) { http_response_code(500); echo 'No access token'; exit; }

  // Get user info
  [$uStatus, $uResp] = http_get_json('https://www.googleapis.com/oauth2/v3/userinfo', [ 'Authorization: Bearer ' . $access ]);
  if ($uStatus !== 200) { http_response_code(500); echo 'Failed userinfo'; exit; }
  $userInfo = json_decode($uResp, true);
  $email = $userInfo['email'] ?? null;
  if (!$email) { http_response_code(500); echo 'No email'; exit; }

  // Upsert user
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
  } else {
    $id = $row['id'];
  }
  $_SESSION['user'] = ['id' => $id, 'email' => $email];
  header('Location: /');
  exit;
} catch (Throwable $e) {
  http_response_code(500);
  echo 'Server error';
}
?>