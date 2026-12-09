<?php

require __DIR__.'/../vendor/autoload.php';

$host = getenv('DB_HOST');
$database = (string) getenv('DB_DATABASE');

if ($host !== false && str_ends_with($database, '_test')) {
    $connection = new PDO(
        sprintf('pgsql:host=%s;port=%s;dbname=postgres', $host, getenv('DB_PORT') ?: '5432'),
        (string) getenv('DB_USERNAME'),
        (string) getenv('DB_PASSWORD'),
    );

    $exists = $connection->prepare('SELECT 1 FROM pg_database WHERE datname = ?');
    $exists->execute([$database]);

    if ($exists->fetchColumn() === false) {
        $connection->exec('CREATE DATABASE "'.str_replace('"', '""', $database).'"');
    }
}
