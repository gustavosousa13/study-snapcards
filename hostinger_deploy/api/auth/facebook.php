<?php
require __DIR__ . '/../config.php';
session_start();
$cfg = oauthConfig();
$appId = $cfg['FACEBOOK_APP_ID'];
$redirectUri = rtrim($cfg['REDIRECT_BASE'], '/') . '/api/auth/facebook_callback.php';
$state = bin2hex(random_bytes(12));
$_SESSION['oauth_state'] = $state;
$params = http_build_query([
  'client_id' => $appId,
  'redirect_uri' => $redirectUri,
  'response_type' => 'code',
  'state' => $state,
  'scope' => 'email,public_profile'
]);
header('Location: https://www.facebook.com/v17.0/dialog/oauth?' . $params);
exit;
?>