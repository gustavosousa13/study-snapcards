<?php
require __DIR__ . '/../config.php';
session_start();
try {
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo json_encode(['error' => 'method_not_allowed']); exit; }
  $pdo = db();
  $data = json();
  $email = isset($data['email']) ? trim($data['email']) : '';
  $password = isset($data['password']) ? $data['password'] : '';
  if (!$email || !$password) { http_response_code(400); echo json_encode(['error' => 'missing_fields']); exit; }
  $stmt = $pdo->prepare('SELECT id, password_hash FROM users WHERE email = :email');
  $stmt->execute([':email' => $email]);
  $row = $stmt->fetch();
  if (!$row || !password_verify($password, $row['password_hash'])) { http_response_code(401); echo json_encode(['error' => 'invalid_credentials']); exit; }
  $_SESSION['user'] = ['id' => $row['id'], 'email' => $email];
  echo json_encode($_SESSION['user']);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['error' => 'server_error']);
}
?>