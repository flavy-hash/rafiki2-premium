<?php

declare(strict_types=1);

namespace Rafiki;

final class Upload
{
    public static function ensureDir(string $dir): void
    {
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
    }

    public static function randomName(string $originalName): string
    {
        $ext = pathinfo($originalName, PATHINFO_EXTENSION);
        $ext = $ext ? ('.' . strtolower($ext)) : '';
        return (string)round(microtime(true) * 1000) . '_' . bin2hex(random_bytes(6)) . $ext;
    }

    public static function isAllowedMime(string $mime): bool
    {
        $allowed = [
            'image/jpeg','image/png','image/webp','image/gif',
            'video/mp4','video/webm','video/ogg',
        ];
        return in_array($mime, $allowed, true);
    }

    public static function moveUploaded(array $file, string $dir): array
    {
        if (!isset($file['tmp_name'], $file['name'], $file['type'], $file['error'], $file['size'])) {
            throw new \RuntimeException('Invalid upload.');
        }
        if ((int)$file['error'] !== UPLOAD_ERR_OK) {
            throw new \RuntimeException('Upload failed.');
        }

        $cfg = require __DIR__ . '/../config.php';
        $max = (int)($cfg['uploads']['max_bytes'] ?? (50 * 1024 * 1024));
        if ((int)$file['size'] > $max) {
            throw new \RuntimeException('File too large.');
        }

        if (!self::isAllowedMime((string)$file['type'])) {
            throw new \RuntimeException('Only images and videos allowed');
        }

        self::ensureDir($dir);
        $name = self::randomName((string)$file['name']);
        $dest = rtrim($dir, '/\\') . DIRECTORY_SEPARATOR . $name;
        if (!move_uploaded_file((string)$file['tmp_name'], $dest)) {
            throw new \RuntimeException('Failed to save file.');
        }

        return ['filename' => $name, 'path' => $dest, 'mime' => (string)$file['type']];
    }
}
