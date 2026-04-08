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
  $stmt = $pdo->prepare('SELECT id FROM users WHERE email = :email');
  $stmt->execute([':email' => $email]);
  if ($stmt->fetch()) { http_response_code(409); echo json_encode(['error' => 'email_exists']); exit; }
  $hash = password_hash($password, PASSWORD_DEFAULT);
  $stmt = $pdo->prepare('INSERT INTO users (email, password_hash, created_at) VALUES (:email, :hash, NOW())');
  $stmt->execute([':email' => $email, ':hash' => $hash]);
  $id = $pdo->lastInsertId();
  $_SESSION['user'] = ['id' => $id, 'email' => $email];
  echo json_encode($_SESSION['user']);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['error' => 'server_error']);
}
?>