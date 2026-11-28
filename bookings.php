<?php
// POST: save a repair booking
require 'db.php';

$data = input(['name', 'phone', 'car', 'place_id', 'problem', 'date', 'time']);
checkPhone($data['phone']);
checkPlace($db, $data['place_id'], 'repair');

$query = $db->prepare('INSERT INTO bookings (name, phone, car, place_id, problem, notes, date, time)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
$query->execute([
    $data['name'], $data['phone'], $data['car'], $data['place_id'],
    $data['problem'], $data['notes'] ?? '', $data['date'], $data['time']
]);

send(['id' => $db->lastInsertId()], 201);
