<?php

declare(strict_types=1);

return [
    'debug' => true,
    'db' => [
        'host' => 'localhost',
        'port' => 3306,
        'name' => 'rafiki2_db',
        'user' => 'root',
        'pass' => '',
        'charset' => 'utf8mb4',
    ],
    'jwt' => [
        'secret' => 'CHANGE_THIS_TO_A_VERY_LONG_RANDOM_STRING_64_CHARS',
        'expire' => '7d',
    ],
    'uploads' => [
        'base_url' => '/uploads',
        'photos_dir' => __DIR__ . '/uploads/photos',
        'videos_dir' => __DIR__ . '/uploads/videos',
        'max_bytes' => 50 * 1024 * 1024,
    ],
];
