<?php
// GET: all places with their reviews
require 'db.php';

send(allPlaces($db));
