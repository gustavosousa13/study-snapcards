<?php
require __DIR__ . '/config.php';
try {
  $pdo = db();
  $method = $_SERVER['REQUEST_METHOD'];
  if ($method === 'GET') {
    $userId = isset($_GET['user_id']) ? $_GET['user_id'] : null;
    $id = isset($_GET['id']) ? $_GET['id'] : null;
    if (!$userId) { http_response_code(400); echo json_encode(['error' => 'user_id required']); exit; }
    if ($id) {
      $stmt = $pdo->prepare('SELECT s.id, s.name, s.color, s.user_id, s.created_at FROM subjects s WHERE s.user_id = :uid AND s.id = :id');
      $stmt->execute([':uid' => $userId, ':id' => $id]);
      $row = $stmt->fetch();
      echo json_encode($row ?: null);
      exit;
    }
    $stmt = $pdo->prepare('SELECT s.id, s.name, s.color, s.user_id, s.created_at, (SELECT COUNT(*) FROM flashcards f WHERE f.subject_id = s.id AND f.user_id = s.user_id) AS card_count FROM subjects s WHERE s.user_id = :uid ORDER BY s.created_at DESC');
    $stmt->execute([':uid' => $userId]);
    echo json_encode($stmt->fetchAll());
    exit;
  }
  if ($method === 'POST') {
    $data = json();
    $name = isset($data['name']) ? trim($data['name']) : '';
    $color = isset($data['color']) ? trim($data['color']) : '#3B82F6';
    $userId = isset($data['user_id']) ? $data['user_id'] : null;
    if (!$name || !$userId) { http_response_code(400); echo json_encode(['error' => 'name and user_id required']); exit; }
    $stmt = $pdo->prepare('INSERT INTO subjects (name, color, user_id, created_at) VALUES (:name, :color, :uid, NOW())');
    $stmt->execute([':name' => $name, ':color' => $color, ':uid' => $userId]);
    $id = $pdo->lastInsertId();
    $row = [ 'id' => $id, 'name' => $name, 'color' => $color, 'user_id' => $userId, 'created_at' => date('c'), 'card_count' => 0 ];
    echo json_encode($row);
    exit;
  }
  if ($method === 'DELETE') {
    $data = json();
    $id = isset($data['id']) ? $data['id'] : null;
    $userId = isset($data['user_id']) ? $data['user_id'] : null;
    if (!$id || !$userId) { http_response_code(400); echo json_encode(['error' => 'id and user_id required']); exit; }
    $pdo->beginTransaction();
    $delCards = $pdo->prepare('DELETE FROM flashcards WHERE subject_id = :sid AND user_id = :uid');
    $delCards->execute([':sid' => $id, ':uid' => $userId]);
    $delSubject = $pdo->prepare('DELETE FROM subjects WHERE id = :sid AND user_id = :uid');
    $delSubject->execute([':sid' => $id, ':uid' => $userId]);
    $pdo->commit();
    echo json_encode(['ok' => true]);
    exit;
  }
  http_response_code(405); echo json_encode(['error' => 'method not allowed']);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['error' => 'server_error']);
}
?>