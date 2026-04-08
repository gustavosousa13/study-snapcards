<?php
header('Content-Type: application/json');
function dbcfg() {
  $host = getenv('DB_HOST') ?: ($_ENV['DB_HOST'] ?? ($_SERVER['DB_HOST'] ?? null));
  $name = getenv('DB_NAME') ?: ($_ENV['DB_NAME'] ?? ($_SERVER['DB_NAME'] ?? null));
  $user = getenv('DB_USER') ?: ($_ENV['DB_USER'] ?? ($_SERVER['DB_USER'] ?? null));
  $pass = getenv('DB_PASS') ?: ($_ENV['DB_PASS'] ?? ($_SERVER['DB_PASS'] ?? null));
  if ($host && $name && $user && $pass) return [$host, $name, $user, $pass];
  $file = __DIR__ . '/config.local.php';
  if (is_file($file)) {
    $cfg = include $file;
    if (is_array($cfg)) {
      $host = $cfg['DB_HOST'] ?? $cfg['host'] ?? $host;
      $name = $cfg['DB_NAME'] ?? $cfg['name'] ?? $name;
      $user = $cfg['DB_USER'] ?? $cfg['user'] ?? $user;
      $pass = $cfg['DB_PASS'] ?? $cfg['pass'] ?? $pass;
    }
  }
  return [$host, $name, $user, $pass];
}
function db() {
  [$host, $name, $user, $pass] = dbcfg();
  if (!$host || !$name || !$user || !$pass) { http_response_code(500); echo json_encode(['error' => 'db_config_missing']); exit; }
  $dsn = "mysql:host=$host;dbname=$name;charset=utf8mb4";
  $pdo = new PDO($dsn, $user, $pass, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
  ]);
  return $pdo;
}
function json() {
  $input = file_get_contents('php://input');
  if (!$input) return [];
  $data = json_decode($input, true);
  return is_array($data) ? $data : [];
}
function oauthConfig() {
  $file = __DIR__ . '/config.local.php';
  $local = [];
  if (is_file($file)) {
    $local = include $file;
    if (!is_array($local)) $local = [];
  }
  
  return [
    'GOOGLE_CLIENT_ID' => getenv('GOOGLE_CLIENT_ID') ?: ($local['GOOGLE_CLIENT_ID'] ?? 'YOUR_GOOGLE_CLIENT_ID'),
    'GOOGLE_CLIENT_SECRET' => getenv('GOOGLE_CLIENT_SECRET') ?: ($local['GOOGLE_CLIENT_SECRET'] ?? 'YOUR_GOOGLE_CLIENT_SECRET'),
    'FACEBOOK_APP_ID' => getenv('FACEBOOK_APP_ID') ?: ($local['FACEBOOK_APP_ID'] ?? 'YOUR_FACEBOOK_APP_ID'),
    'FACEBOOK_APP_SECRET' => getenv('FACEBOOK_APP_SECRET') ?: ($local['FACEBOOK_APP_SECRET'] ?? 'YOUR_FACEBOOK_APP_SECRET'),
    'REDIRECT_BASE' => getenv('OAUTH_REDIRECT_BASE') ?: ($local['OAUTH_REDIRECT_BASE'] ?? (isset($_SERVER['HTTP_HOST']) ? (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https://' : 'http://') . $_SERVER['HTTP_HOST'] : '')),
  ];
}
function http_post_form($url, $fields) {
  $ch = curl_init($url);
  curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
  curl_setopt($ch, CURLOPT_POST, true);
  curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($fields));
  $response = curl_exec($ch);
  $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  curl_close($ch);
  return [$status, $response];
}
function http_get_json($url, $headers = []) {
  $ch = curl_init($url);
  curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
  if ($headers) curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
  $response = curl_exec($ch);
  $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  curl_close($ch);
  return [$status, $response];
}
?>