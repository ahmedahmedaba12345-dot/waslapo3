<?php
// POST: add a review to a place
require 'db.php';

$data = input(['place_id', 'name', 'stars', 'comment']);
$stars = (int) $data['stars'];
if ($stars < 1 || $stars > 5) send(['error' => 'Stars must be 1 to 5'], 400);

$query = $db->prepare('SELECT id FROM places WHERE id = ?');
$query->execute([$data['place_id']]);
if (!$query->fetch()) send(['error' => 'Place not found'], 404);

// The ? marks protect the database from SQL injection
$query = $db->prepare('INSERT INTO reviews (place_id, name, stars, comment) VALUES (?, ?, ?, ?)');
$query->execute([$data['place_id'], $data['name'], $stars, $data['comment']]);

send(['id' => $db->lastInsertId()], 201);
