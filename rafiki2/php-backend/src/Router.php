<?php

declare(strict_types=1);

namespace Rafiki;

final class Router
{
    private array $routes = [];

    public function add(string $method, string $pattern, callable $handler): void
    {
        $method = strtoupper($method);
        $this->routes[] = [$method, $pattern, $handler];
    }

    public function dispatch(string $method, string $path): void
    {
        foreach ($this->routes as [$m, $pattern, $handler]) {
            if ($m !== $method) {
                continue;
            }
            $params = $this->match($pattern, $path);
            if ($params === null) {
                continue;
            }
            $handler($params);
            return;
        }
        Response::fail('Not found.', 404);
    }

    private function match(string $pattern, string $path): ?array
    {
        $re = '#^' . preg_replace('#\{([a-zA-Z_][a-zA-Z0-9_]*)\}#', '(?P<$1>[^/]+)', $pattern) . '$#';
        if (!preg_match($re, $path, $m)) {
            return null;
        }
        $out = [];
        foreach ($m as $k => $v) {
            if (!is_string($k)) {
                continue;
            }
            $out[$k] = $v;
        }
        return $out;
    }
}
