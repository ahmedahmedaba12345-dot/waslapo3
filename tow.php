<?php
// POST: save a tow truck request
require 'db.php';

$data = input(['name', 'phone', 'car', 'location', 'destination', 'truck_id']);
checkPhone($data['phone']);
checkPlace($db, $data['truck_id'], 'winch');

$query = $db->prepare('INSERT INTO tow_requests (name, phone, car, location, destination, truck_id)
                       VALUES (?, ?, ?, ?, ?, ?)');
$query->execute([
    $data['name'], $data['phone'], $data['car'],
    $data['location'], $data['destination'], $data['truck_id']
]);

send(['id' => $db->lastInsertId()], 201);
