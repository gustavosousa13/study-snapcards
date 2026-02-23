<?php
require __DIR__ . '/config.php';
try {
  $pdo = db();
  $method = $_SERVER['REQUEST_METHOD'];
  if ($method === 'GET') {
    $userId = isset($_GET['user_id']) ? $_GET['user_id'] : null;
    if (!$userId) { http_response_code(400); echo json_encode([]); exit; }
    $start = isset($_GET['start']) ? $_GET['start'] : null;
    $end = isset($_GET['end']) ? $_GET['end'] : null;
    $sql = 'SELECT id, subject_id, scheduled_date, start_time, duration_minutes, completed, created_at FROM study_sessions WHERE user_id = :uid';
    $params = [ ':uid' => $userId ];
    if ($start) { $sql .= ' AND scheduled_date >= :start'; $params[':start'] = $start; }
    if ($end) { $sql .= ' AND scheduled_date <= :end'; $params[':end'] = $end; }
    $sql .= ' ORDER BY scheduled_date, start_time';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    echo json_encode($stmt->fetchAll());
    exit;
  }
  if ($method === 'POST') {
    $data = json();
    $userId = isset($data['user_id']) ? $data['user_id'] : null;
    $subjectId = isset($data['subject_id']) ? $data['subject_id'] : null;
    $scheduledDate = isset($data['scheduled_date']) ? $data['scheduled_date'] : null;
    $startTime = isset($data['start_time']) ? $data['start_time'] : null;
    $duration = isset($data['duration_minutes']) ? intval($data['duration_minutes']) : null;
    $completed = isset($data['completed']) ? (int)!!$data['completed'] : 0;
    if (!$userId || !$subjectId || !$scheduledDate || !$startTime || !$duration) { http_response_code(400); echo json_encode(['error' => 'missing_fields']); exit; }
    $stmt = $pdo->prepare('INSERT INTO study_sessions (user_id, subject_id, scheduled_date, start_time, duration_minutes, completed, created_at) VALUES (:uid, :sid, :date, :start, :dur, :comp, NOW())');
    $stmt->execute([':uid' => $userId, ':sid' => $subjectId, ':date' => $scheduledDate, ':start' => $startTime, ':dur' => $duration, ':comp' => $completed]);
    $id = $pdo->lastInsertId();
    echo json_encode(['id' => $id, 'scheduled_date' => $scheduledDate]);
    exit;
  }
  if ($method === 'PUT' || $method === 'PATCH') {
    $data = json();
    $id = isset($data['id']) ? $data['id'] : null;
    $userId = isset($data['user_id']) ? $data['user_id'] : null;
    $completed = isset($data['completed']) ? (int)!!$data['completed'] : null;
    if (!$id || !$userId) { http_response_code(400); echo json_encode(['error' => 'id and user_id required']); exit; }
    $sql = 'UPDATE study_sessions SET '; $params = [ ':id' => $id, ':uid' => $userId ]; $sets = [];
    if ($completed !== null) { $sets[] = 'completed = :comp'; $params[':comp'] = $completed; }
    if (!$sets) { http_response_code(400); echo json_encode(['error' => 'no_fields']); exit; }
    $sql .= implode(', ', $sets) . ' WHERE id = :id AND user_id = :uid';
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
    $stmt = $pdo->prepare('DELETE FROM study_sessions WHERE id = :id AND user_id = :uid');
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