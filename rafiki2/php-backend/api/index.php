<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use Rafiki\Http;
use Rafiki\Router;

$router = new Router();
require __DIR__ . '/../src/routes.php';

$router->dispatch(Http::method(), Http::path());
