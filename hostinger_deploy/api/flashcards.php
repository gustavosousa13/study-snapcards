<?php
require __DIR__ . '/config.php';
try {
  $pdo = db();
  $method = $_SERVER['REQUEST_METHOD'];
  if ($method === 'GET') {
    $id = isset($_GET['id']) ? $_GET['id'] : null;
    $subjectId = isset($_GET['subject_id']) ? $_GET['subject_id'] : null;
    $userId = isset($_GET['user_id']) ? $_GET['user_id'] : null;
    if ($id && $userId) {
      $stmt = $pdo->prepare('SELECT id, front_content, back_content, difficulty, subject_id, user_id, last_studied, created_at, updated_at FROM flashcards WHERE id = :id AND user_id = :uid');
      $stmt->execute([':id' => $id, ':uid' => $userId]);
      $row = $stmt->fetch();
      echo json_encode($row ?: null);
      exit;
    }
    if (!$subjectId || !$userId) { http_response_code(400); echo json_encode(['error' => 'subject_id and user_id required']); exit; }
    $stmt = $pdo->prepare('SELECT id, front_content, back_content, difficulty, subject_id, user_id, last_studied, created_at, updated_at FROM flashcards WHERE subject_id = :sid AND user_id = :uid ORDER BY created_at DESC');
    $stmt->execute([':sid' => $subjectId, ':uid' => $userId]);
    echo json_encode($stmt->fetchAll());
    exit;
  }
  if ($method === 'POST') {
    $data = json();
    $front = isset($data['front_content']) ? trim($data['front_content']) : '';
    $back = isset($data['back_content']) ? trim($data['back_content']) : '';
    $difficulty = isset($data['difficulty']) ? $data['difficulty'] : 'easy';
    $subjectId = isset($data['subject_id']) ? $data['subject_id'] : null;
    $userId = isset($data['user_id']) ? $data['user_id'] : null;
    if (!$front || !$back || !$subjectId || !$userId) { http_response_code(400); echo json_encode(['error' => 'missing fields']); exit; }
    $stmt = $pdo->prepare('INSERT INTO flashcards (front_content, back_content, difficulty, subject_id, user_id, created_at) VALUES (:front, :back, :diff, :sid, :uid, NOW())');
    $stmt->execute([':front' => $front, ':back' => $back, ':diff' => $difficulty, ':sid' => $subjectId, ':uid' => $userId]);
    $id = $pdo->lastInsertId();
    echo json_encode(['id' => $id]);
    exit;
  }
  if ($method === 'PUT' || $method === 'PATCH') {
    $data = json();
    $id = isset($data['id']) ? $data['id'] : null;
    $userId = isset($data['user_id']) ? $data['user_id'] : null;
    $front = isset($data['front_content']) ? trim($data['front_content']) : null;
    $back = isset($data['back_content']) ? trim($data['back_content']) : null;
    $difficulty = isset($data['difficulty']) ? $data['difficulty'] : null;
    $lastStudied = isset($data['last_studied']) ? $data['last_studied'] : null;
    if (!$id || !$userId) { http_response_code(400); echo json_encode(['error' => 'id and user_id required']); exit; }
    $sql = 'UPDATE flashcards SET updated_at = NOW()';
    $params = [ ':id' => $id, ':uid' => $userId ];
    if ($front !== null) { $sql .= ', front_content = :front'; $params[':front'] = $front; }
    if ($back !== null) { $sql .= ', back_content = :back'; $params[':back'] = $back; }
    if ($difficulty !== null) { $sql .= ', difficulty = :diff'; $params[':diff'] = $difficulty; }
    if ($lastStudied !== null) { $sql .= ', last_studied = :ls'; $params[':ls'] = $lastStudied; }
    $sql .= ' WHERE id = :id AND user_id = :uid';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    echo json_encode(['ok' => true]);
    exit;
  }
  if ($method === 'DELETE') {
    $data = json();
    $id = isset($data['id']) ? $data['id'] : null;
    $userId = isset($data['user_id']) ? $data['user_id'] : null;
    if (!$id || !$userId) { http_response_code(400); echo json_encode(['error' => 'id and user_id required']); exit; }
    $stmt = $pdo->prepare('DELETE FROM flashcards WHERE id = :id AND user_id = :uid');
    $stmt->execute([':id' => $id, ':uid' => $userId]);
    echo json_encode(['ok' => true]);
    exit;
  }
  http_response_code(405); echo json_encode(['error' => 'method not allowed']);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['error' => 'server_error']);
}
?>