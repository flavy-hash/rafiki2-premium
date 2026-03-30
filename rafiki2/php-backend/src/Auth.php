<?php

declare(strict_types=1);

namespace Rafiki;

final class Auth
{
    public static function requireToken(): array
    {
        $t = Http::bearerToken();
        if (!$t) {
            Response::fail('No token.', 401);
            exit;
        }
        $u = Jwt::verify($t);
        if (!$u) {
            Response::fail('Invalid token.', 401);
            exit;
        }
        return $u;
    }

    public static function requireUser(array $u): void
    {
        if (($u['type'] ?? null) !== 'user') {
            Response::fail('User only.', 403);
            exit;
        }
    }

    public static function requireAdmin(array $u): void
    {
        if (($u['type'] ?? null) !== 'admin') {
            Response::fail('Admin only.', 403);
            exit;
        }
    }
}
