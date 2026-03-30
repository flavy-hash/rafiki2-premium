<?php

declare(strict_types=1);

namespace Rafiki;

final class Response
{
    public static function json(array $payload, int $status = 200): void
    {
        http_response_code($status);
        echo json_encode($payload);
    }

    public static function ok(array $data): void
    {
        self::json(['success' => true] + $data);
    }

    public static function fail(string $message, int $status = 400, array $extra = []): void
    {
        self::json(['success' => false, 'message' => $message] + $extra, $status);
    }
}
