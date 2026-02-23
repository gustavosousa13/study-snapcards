<?php
require __DIR__ . '/../config.php';
session_start();
$cfg = oauthConfig();
$clientId = $cfg['GOOGLE_CLIENT_ID'];
$redirectBase = $cfg['REDIRECT_BASE'];
$redirectUri = rtrim($redirectBase, '/') . '/api/auth/google_callback.php';
$state = bin2hex(random_bytes(12));
$_SESSION['oauth_state'] = $state;
$params = http_build_query([
  'client_id' => $clientId,
  'redirect_uri' => $redirectUri,
  'response_type' => 'code',
  'scope' => 'openid email profile',
  'state' => $state,
  'access_type' => 'online',
  'prompt' => 'select_account'
]);
header('Location: https://accounts.google.com/o/oauth2/v2/auth?' . $params);
exit;
?>