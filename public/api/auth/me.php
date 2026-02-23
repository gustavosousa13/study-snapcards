<?php
require __DIR__ . '/../config.php';
session_start();
try {
  if ($_SERVER['REQUEST_METHOD'] !== 'GET') { http_response_code(405); echo json_encode(['error' => 'method_not_allowed']); exit; }
  if (!isset($_SESSION['user'])) { http_response_code(200); echo json_encode(null); exit; }
  echo json_encode($_SESSION['user']);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['error' => 'server_error']);
}
?>