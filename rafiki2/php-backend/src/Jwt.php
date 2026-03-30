<?php

declare(strict_types=1);

namespace Rafiki;

final class Jwt
{
    private static function b64urlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function b64urlDecode(string $data): string
    {
        $data = strtr($data, '-_', '+/');
        $pad = strlen($data) % 4;
        if ($pad) {
            $data .= str_repeat('=', 4 - $pad);
        }
        return base64_decode($data) ?: '';
    }

    private static function now(): int
    {
        return time();
    }

    private static function parseExpire(string $spec): int
    {
        if (preg_match('/^(\d+)([smhd])$/', trim($spec), $m)) {
            $n = (int)$m[1];
            return match ($m[2]) {
                's' => $n,
                'm' => $n * 60,
                'h' => $n * 3600,
                'd' => $n * 86400,
                default => $n * 86400,
            };
        }
        return 7 * 86400;
    }

    public static function sign(array $payload): string
    {
        $cfg = require __DIR__ . '/../config.php';
        $secret = (string)$cfg['jwt']['secret'];
        $expire = (string)($cfg['jwt']['expire'] ?? '7d');

        $header = ['alg' => 'HS256', 'typ' => 'JWT'];
        $payload = $payload + ['iat' => self::now(), 'exp' => self::now() + self::parseExpire($expire)];

        $h = self::b64urlEncode(json_encode($header));
        $p = self::b64urlEncode(json_encode($payload));
        $sig = self::b64urlEncode(hash_hmac('sha256', "$h.$p", $secret, true));
        return "$h.$p.$sig";
    }

    public static function verify(string $token): ?array
    {
        $cfg = require __DIR__ . '/../config.php';
        $secret = (string)$cfg['jwt']['secret'];

        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }
        [$h, $p, $s] = $parts;
        $expect = self::b64urlEncode(hash_hmac('sha256', "$h.$p", $secret, true));
        if (!hash_equals($expect, $s)) {
            return null;
        }
        $payload = json_decode(self::b64urlDecode($p), true);
        if (!is_array($payload)) {
            return null;
        }
        if (isset($payload['exp']) && self::now() > (int)$payload['exp']) {
            return null;
        }
        return $payload;
    }
}
