<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use Rafiki\Db;

$email = (string)($argv[1] ?? 'admin@rafiki.tz');
$password = (string)($argv[2] ?? 'Admin@1234');
$name = (string)($argv[3] ?? 'Admin');

$pdo = Db::pdo();

$hash = password_hash($password, PASSWORD_BCRYPT);

$st = $pdo->prepare('SELECT id FROM admins WHERE email=?');
$st->execute([$email]);
$existing = $st->fetch();

if ($existing) {
    $st = $pdo->prepare('UPDATE admins SET name=?, password=? WHERE email=?');
    $st->execute([$name, $hash, $email]);
    echo "✅ Admin updated: {$email}\n";
} else {
    $st = $pdo->prepare('INSERT INTO admins (name, email, password) VALUES (?,?,?)');
    $st->execute([$name, $email, $hash]);
    echo "✅ Admin created: {$email}\n";
}

echo "Password set to: {$password}\n";
