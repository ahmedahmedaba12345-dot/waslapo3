<?php
// Shared code: database connection and helper functions

$file = __DIR__ . '/../../database/waslaqo.db';
$isNew = !file_exists($file);

$db = new PDO('sqlite:' . $file);
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$db->exec('PRAGMA foreign_keys = ON');

// First run: create the tables and the sample data
if ($isNew) {
    $db->exec(file_get_contents(__DIR__ . '/../../database/schema.sql'));
}

// Send the answer to the browser as JSON, then stop
function send($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

// Read the JSON sent by JavaScript and make sure required fields are filled
function input($required) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') send(['error' => 'POST only'], 405);
    $data = json_decode(file_get_contents('php://input'), true);
    if (!is_array($data)) send(['error' => 'Invalid data'], 400);

    foreach ($data as $key => $value) {
        $data[$key] = is_scalar($value) ? substr(trim((string) $value), 0, 1000) : '';
    }
    foreach ($required as $field) {
        if (($data[$field] ?? '') === '') send(['error' => "Missing: $field"], 400);
    }
    return $data;
}

// Egyptian mobile number: 11 digits starting with 01
function checkPhone($phone) {
    if (!preg_match('/^01[0-9]{9}$/', $phone)) send(['error' => 'Wrong phone'], 400);
}

// Make sure the id exists and has the right type
function checkPlace($db, $id, $type) {
    $query = $db->prepare('SELECT id FROM places WHERE id = ? AND type = ?');
    $query->execute([$id, $type]);
    if (!$query->fetch()) send(['error' => 'Place not found'], 404);
}

// Get all places, each one with its reviews
function allPlaces($db) {
    $places = $db->query('SELECT * FROM places')->fetchAll();
    $query = $db->prepare('SELECT name, stars, comment FROM reviews WHERE place_id = ? ORDER BY id');

    foreach ($places as &$place) {
        $place['name'] = ['ar' => $place['name_ar'], 'en' => $place['name_en']];
        unset($place['name_ar'], $place['name_en']);
        $query->execute([$place['id']]);
        $place['reviews'] = $query->fetchAll();
    }
    return $places;
}
