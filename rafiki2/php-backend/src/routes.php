<?php

declare(strict_types=1);

use Rafiki\Auth;
use Rafiki\Db;
use Rafiki\Http;
use Rafiki\Jwt;
use Rafiki\Response;
use Rafiki\Upload;

function rafiki_normalize_files(array $files): array
{
    $out = [];
    if (!isset($files['name'])) {
        return $out;
    }
    if (!is_array($files['name'])) {
        return [$files];
    }
    foreach ($files['name'] as $i => $_) {
        $out[] = [
            'name' => $files['name'][$i] ?? '',
            'type' => $files['type'][$i] ?? '',
            'tmp_name' => $files['tmp_name'][$i] ?? '',
            'error' => $files['error'][$i] ?? UPLOAD_ERR_NO_FILE,
            'size' => $files['size'][$i] ?? 0,
        ];
    }
    return $out;
}

$router->add('GET', '/api/health', static function (): void {
    Response::json(['ok' => true, 'project' => 'RAFIKI', 'version' => '2.0.0']);
});

$router->add('GET', '/api/public/locations', static function (): void {
    $pdo = Db::pdo();
    $st = $pdo->query("SELECT id, name FROM locations WHERE status='active' ORDER BY name ASC");
    Response::json(['success' => true, 'data' => $st->fetchAll()]);
});

$router->add('GET', '/api/public/sub-locations', static function (): void {
    $locationId = $_GET['location_id'] ?? null;
    if (!$locationId) {
        Response::json(['success' => true, 'data' => []]);
        return;
    }
    $pdo = Db::pdo();
    $st = $pdo->prepare("SELECT id, name FROM sub_locations WHERE location_id=? AND status='active' ORDER BY name ASC");
    $st->execute([(int)$locationId]);
    Response::json(['success' => true, 'data' => $st->fetchAll()]);
});

$router->add('GET', '/api/public/packages', static function (): void {
    $pdo = Db::pdo();
    $st = $pdo->query("SELECT * FROM packages WHERE status='active' ORDER BY price ASC");
    Response::json(['success' => true, 'data' => $st->fetchAll()]);
});

$router->add('GET', '/api/public/profiles', static function (): void {
    $search = (string)($_GET['search'] ?? '');
    $locationId = (string)($_GET['location_id'] ?? '');
    $subLocationId = (string)($_GET['sub_location_id'] ?? '');
    $page = (int)($_GET['page'] ?? 1);
    $limit = (int)($_GET['limit'] ?? 12);
    $featured = (string)($_GET['featured'] ?? '');

    $page = $page > 0 ? $page : 1;
    $limit = $limit > 0 ? $limit : 12;
    $offset = ($page - 1) * $limit;

    $where = "u.profile_status='approved' AND u.payment_status='approved'";
    $params = [];
    if ($search !== '') {
        $where .= ' AND u.name LIKE ?';
        $params[] = '%' . $search . '%';
    }
    if ($locationId !== '') {
        $where .= ' AND u.location_id=?';
        $params[] = (int)$locationId;
    }
    if ($subLocationId !== '') {
        $where .= ' AND u.sub_location_id=?';
        $params[] = (int)$subLocationId;
    }
    if ($featured === '1') {
        $where .= ' AND u.is_featured=1';
    }

    $pdo = Db::pdo();
    $sql = "SELECT u.id, u.name, u.bio, u.phone, u.whatsapp, u.profile_photo, u.is_featured,
                   l.name AS location, sl.name AS sub_location
            FROM users u
            LEFT JOIN locations l ON l.id=u.location_id
            LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
            WHERE $where
            ORDER BY u.is_featured DESC, u.created_at DESC
            LIMIT ? OFFSET ?";

    $st = $pdo->prepare($sql);
    foreach ($params as $key => $val) {
        $st->bindValue($key + 1, $val);
    }
    $st->bindValue(count($params) + 1, $limit, PDO::PARAM_INT);
    $st->bindValue(count($params) + 2, $offset, PDO::PARAM_INT);
    $st->execute();
    $profiles = $st->fetchAll();

    $st2 = $pdo->prepare("SELECT COUNT(*) AS total FROM users u WHERE $where");
    $st2->execute($params);
    $total = (int)($st2->fetch()['total'] ?? 0);

    Response::json(['success' => true, 'data' => $profiles, 'total' => $total, 'page' => $page, 'limit' => $limit]);
});

$router->add('GET', '/api/public/profiles/{id}', static function (array $p): void {
    $pdo = Db::pdo();
    $id = (int)($p['id'] ?? 0);

    $st = $pdo->prepare("SELECT u.id, u.name, u.bio, u.phone, u.whatsapp, u.profile_photo, u.is_featured,
                                l.name AS location, l.id AS location_id, sl.name AS sub_location, sl.id AS sub_location_id
                         FROM users u
                         LEFT JOIN locations l ON l.id=u.location_id
                         LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
                         WHERE u.id=? AND u.profile_status='approved' AND u.payment_status='approved'");
    $st->execute([$id]);
    $user = $st->fetch();
    if (!$user) {
        Response::fail('Profile not found.', 404);
        return;
    }

    $st = $pdo->prepare('SELECT * FROM media WHERE user_id=? ORDER BY is_cover DESC, created_at ASC');
    $st->execute([$id]);
    $media = $st->fetchAll();

    $st = $pdo->prepare('SELECT * FROM social_links WHERE user_id=?');
    $st->execute([$id]);
    $links = $st->fetchAll();

    $related = [];
    if (!empty($user['sub_location_id'])) {
        $st = $pdo->prepare("SELECT u.id, u.name, u.profile_photo, u.phone, u.whatsapp, u.is_featured, l.name AS location, sl.name AS sub_location
                             FROM users u
                             LEFT JOIN locations l ON l.id=u.location_id
                             LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
                             WHERE u.id!=? AND u.profile_status='approved' AND u.payment_status='approved'
                               AND (u.sub_location_id=? OR u.location_id=?)
                             ORDER BY u.is_featured DESC, RAND() LIMIT 6");
        $st->execute([$id, (int)$user['sub_location_id'], (int)$user['location_id']]);
        $related = $st->fetchAll();
    }

    if (count($related) < 4) {
        $exclude = array_merge([$id], array_map(static fn ($r) => (int)$r['id'], $related));
        $placeholders = implode(',', array_fill(0, count($exclude), '?'));
        $need = 6 - count($related);
        $st = $pdo->prepare("SELECT u.id, u.name, u.profile_photo, u.phone, u.whatsapp, u.is_featured, l.name AS location, sl.name AS sub_location
                             FROM users u
                             LEFT JOIN locations l ON l.id=u.location_id
                             LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
                             WHERE u.id NOT IN ($placeholders) AND u.profile_status='approved' AND u.payment_status='approved'
                             ORDER BY RAND() LIMIT ?");
        foreach ($exclude as $key => $val) {
            $st->bindValue($key + 1, $val, PDO::PARAM_INT);
        }
        $st->bindValue(count($exclude) + 1, $need, PDO::PARAM_INT);
        $st->execute();
        $related = array_merge($related, $st->fetchAll());
    }

    Response::json(['success' => true, 'data' => array_merge($user, ['media' => $media, 'social_links' => $links, 'related' => $related])]);
});

$router->add('POST', '/api/public/report/{id}', static function (array $p): void {
    $id = (int)($p['id'] ?? 0);
    $body = Http::jsonBody();
    $reason = $body['reason'] ?? null;

    $pdo = Db::pdo();
    $st = $pdo->prepare('INSERT INTO reports (reporter_ip, profile_id, reason) VALUES (?,?,?)');
    $st->execute([Http::ip(), $id, $reason ?: null]);

    $st = $pdo->prepare('UPDATE users SET is_reported=is_reported+1 WHERE id=?');
    $st->execute([$id]);

    Response::json(['success' => true, 'message' => 'Report submitted.']);
});

$router->add('POST', '/api/auth/register', static function (): void {
    $b = Http::jsonBody();
    $name = trim((string)($b['name'] ?? ''));
    $email = trim((string)($b['email'] ?? ''));
    $password = (string)($b['password'] ?? '');

    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
        Response::json(['success' => false, 'errors' => [['msg' => 'Invalid input.']]], 422);
        return;
    }

    $phone = $b['phone'] ?? null;
    $whatsapp = $b['whatsapp'] ?? null;
    $locationId = $b['location_id'] ?? null;
    $bio = $b['bio'] ?? null;

    $pdo = Db::pdo();
    $st = $pdo->prepare('SELECT id FROM users WHERE email=?');
    $st->execute([$email]);
    if ($st->fetch()) {
        Response::fail('Email already registered.', 409);
        return;
    }

    $hash = password_hash($password, PASSWORD_BCRYPT);
    $st = $pdo->prepare('INSERT INTO users (name,email,password,phone,whatsapp,location_id,bio) VALUES (?,?,?,?,?,?,?)');
    $st->execute([$name, $email, $hash, $phone ?: null, $whatsapp ?: null, $locationId ?: null, $bio ?: null]);

    Response::json(['success' => true, 'message' => 'Account created. Please complete your profile and submit payment.'], 201);
});

$router->add('POST', '/api/auth/login', static function (): void {
    $b = Http::jsonBody();
    $email = (string)($b['email'] ?? '');
    $password = (string)($b['password'] ?? '');

    $pdo = Db::pdo();
    $st = $pdo->prepare('SELECT * FROM users WHERE email=?');
    $st->execute([$email]);
    $user = $st->fetch();
    if (!$user || !password_verify($password, (string)$user['password'])) {
        Response::fail('Invalid credentials.', 401);
        return;
    }

    unset($user['password']);
    $token = Jwt::sign(['id' => (int)$user['id'], 'type' => 'user']);
    Response::json(['success' => true, 'token' => $token, 'user' => $user]);
});

$router->add('POST', '/api/auth/admin/login', static function (): void {
    $b = Http::jsonBody();
    $email = (string)($b['email'] ?? '');
    $password = (string)($b['password'] ?? '');

    $pdo = Db::pdo();
    $st = $pdo->prepare('SELECT * FROM admins WHERE email=?');
    $st->execute([$email]);
    $admin = $st->fetch();
    if (!$admin || !password_verify($password, (string)$admin['password'])) {
        Response::fail('Invalid credentials.', 401);
        return;
    }

    unset($admin['password']);
    $token = Jwt::sign(['id' => (int)$admin['id'], 'type' => 'admin']);
    Response::json(['success' => true, 'token' => $token, 'admin' => $admin]);
});

$router->add('GET', '/api/auth/me', static function (): void {
    $u = Auth::requireToken();
    $table = ($u['type'] ?? '') === 'admin' ? 'admins' : 'users';

    $pdo = Db::pdo();
    $st = $pdo->prepare("SELECT * FROM $table WHERE id=?");
    $st->execute([(int)$u['id']]);
    $row = $st->fetch();
    if (!$row) {
        Response::fail('Not found.', 404);
        return;
    }

    unset($row['password']);
    Response::json(['success' => true, 'data' => $row]);
});

$router->add('GET', '/api/user/profile', static function (): void {
    $u = Auth::requireToken();
    Auth::requireUser($u);

    $pdo = Db::pdo();
    $st = $pdo->prepare("SELECT u.*, l.name AS location, sl.name AS sub_location, pk.name AS pkg_name, pk.price AS pkg_price, pk.duration AS pkg_duration
                          FROM users u
                          LEFT JOIN locations l ON l.id=u.location_id
                          LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
                          LEFT JOIN packages pk ON pk.id=u.package_id
                          WHERE u.id=?");
    $st->execute([(int)$u['id']]);
    $user = $st->fetch();
    if (!$user) {
        Response::fail('Not found.', 404);
        return;
    }
    unset($user['password']);

    $st = $pdo->prepare('SELECT * FROM media WHERE user_id=?');
    $st->execute([(int)$u['id']]);
    $media = $st->fetchAll();

    $st = $pdo->prepare('SELECT * FROM social_links WHERE user_id=?');
    $st->execute([(int)$u['id']]);
    $links = $st->fetchAll();

    $st = $pdo->prepare('SELECT p.*, pk.name AS pkg_name FROM payments p LEFT JOIN packages pk ON pk.id=p.package_id WHERE p.user_id=? ORDER BY p.created_at DESC');
    $st->execute([(int)$u['id']]);
    $pays = $st->fetchAll();

    Response::json(['success' => true, 'data' => array_merge($user, ['media' => $media, 'social_links' => $links, 'payments' => $pays])]);
});

$router->add('PUT', '/api/user/profile', static function (): void {
    $u = Auth::requireToken();
    Auth::requireUser($u);
    $b = Http::jsonBody();

    $name = $b['name'] ?? null;
    $phone = $b['phone'] ?? null;
    $whatsapp = $b['whatsapp'] ?? null;
    $locationId = $b['location_id'] ?? null;
    $subLocationId = $b['sub_location_id'] ?? null;
    $bio = $b['bio'] ?? null;

    $pdo = Db::pdo();
    $st = $pdo->prepare('UPDATE users SET name=?, phone=?, whatsapp=?, location_id=?, sub_location_id=?, bio=? WHERE id=?');
    $st->execute([
        $name ?: null,
        $phone ?: null,
        $whatsapp ?: null,
        $locationId ?: null,
        $subLocationId ?: null,
        $bio ?: null,
        (int)$u['id'],
    ]);

    Response::json(['success' => true, 'message' => 'Profile updated.']);
});

$router->add('POST', '/api/user/profile-photo', static function (): void {
    $u = Auth::requireToken();
    Auth::requireUser($u);

    if (!isset($_FILES['photo'])) {
        Response::fail('No file.', 400);
        return;
    }

    $cfg = require __DIR__ . '/../config.php';
    $dir = (string)$cfg['uploads']['photos_dir'];
    try {
        $saved = Upload::moveUploaded($_FILES['photo'], $dir);
        $url = '/uploads/photos/' . $saved['filename'];

        $pdo = Db::pdo();
        $st = $pdo->prepare('UPDATE users SET profile_photo=? WHERE id=?');
        $st->execute([$url, (int)$u['id']]);

        Response::json(['success' => true, 'url' => $url]);
    } catch (Throwable $e) {
        Response::fail($e->getMessage() ?: 'Server error.', 400);
    }
});

$router->add('POST', '/api/user/media', static function (): void {
    $u = Auth::requireToken();
    Auth::requireUser($u);

    if (!isset($_FILES['files'])) {
        Response::fail('No files.', 400);
        return;
    }

    $files = rafiki_normalize_files($_FILES['files']);
    if (count($files) === 0) {
        Response::fail('No files.', 400);
        return;
    }
    if (count($files) > 10) {
        Response::fail('Too many files.', 400);
        return;
    }

    $cfg = require __DIR__ . '/../config.php';
    $photosDir = (string)$cfg['uploads']['photos_dir'];
    $videosDir = (string)$cfg['uploads']['videos_dir'];

    $pdo = Db::pdo();
    $inserted = [];
    try {
        foreach ($files as $f) {
            $isVideo = is_string($f['type'] ?? null) && str_starts_with((string)$f['type'], 'video');
            $type = $isVideo ? 'video' : 'photo';
            $saved = Upload::moveUploaded($f, $isVideo ? $videosDir : $photosDir);
            $url = '/uploads/' . ($isVideo ? 'videos' : 'photos') . '/' . $saved['filename'];

            $st = $pdo->prepare('INSERT INTO media (user_id, type, url) VALUES (?,?,?)');
            $st->execute([(int)$u['id'], $type, $url]);
            $id = (int)$pdo->lastInsertId();
            $inserted[] = ['id' => $id, 'type' => $type, 'url' => $url];
        }
        Response::json(['success' => true, 'data' => $inserted]);
    } catch (Throwable $e) {
        Response::fail('Server error.', 500);
    }
});

$router->add('DELETE', '/api/user/media/{id}', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireUser($u);

    $id = (int)($p['id'] ?? 0);
    $pdo = Db::pdo();
    $st = $pdo->prepare('SELECT * FROM media WHERE id=? AND user_id=?');
    $st->execute([$id, (int)$u['id']]);
    $m = $st->fetch();
    if (!$m) {
        Response::fail('Not found.', 404);
        return;
    }
    $st = $pdo->prepare('DELETE FROM media WHERE id=?');
    $st->execute([$id]);
    Response::json(['success' => true]);
});

$router->add('PUT', '/api/user/social-links', static function (): void {
    $u = Auth::requireToken();
    Auth::requireUser($u);
    $b = Http::jsonBody();
    $links = $b['links'] ?? [];
    if (!is_array($links)) {
        $links = [];
    }

    $pdo = Db::pdo();
    try {
        $st = $pdo->prepare('DELETE FROM social_links WHERE user_id=?');
        $st->execute([(int)$u['id']]);

        $st = $pdo->prepare('INSERT INTO social_links (user_id,platform,url) VALUES (?,?,?)');
        foreach ($links as $l) {
            if (!is_array($l)) {
                continue;
            }
            $platform = $l['platform'] ?? null;
            $url = $l['url'] ?? null;
            if ($platform && $url) {
                $st->execute([(int)$u['id'], $platform, $url]);
            }
        }
        Response::json(['success' => true]);
    } catch (Throwable $e) {
        Response::fail('Server error.', 500);
    }
});

$router->add('POST', '/api/user/payment', static function (): void {
    $u = Auth::requireToken();
    Auth::requireUser($u);
    $b = Http::jsonBody();

    $packageId = $b['package_id'] ?? null;
    $reference = $b['reference'] ?? null;
    $notes = $b['notes'] ?? null;

    if (!$packageId) {
        Response::fail('Please select a package.', 400);
        return;
    }

    $pdo = Db::pdo();
    try {
        $st = $pdo->prepare("SELECT id FROM payments WHERE user_id=? AND status='pending'");
        $st->execute([(int)$u['id']]);
        if ($st->fetch()) {
            Response::fail('You already have a pending payment.', 400);
            return;
        }

        $st = $pdo->prepare("SELECT * FROM packages WHERE id=? AND status='active'");
        $st->execute([(int)$packageId]);
        $pkg = $st->fetch();
        if (!$pkg) {
            Response::fail('Package not found or inactive.', 400);
            return;
        }

        $st = $pdo->prepare('UPDATE users SET package_id=? WHERE id=?');
        $st->execute([(int)$packageId, (int)$u['id']]);

        $st = $pdo->prepare('INSERT INTO payments (user_id,package_id,amount,reference,notes) VALUES (?,?,?,?,?)');
        $st->execute([(int)$u['id'], (int)$packageId, $pkg['price'], $reference ?: null, $notes ?: null]);

        Response::json(['success' => true, 'message' => 'Payment submitted for review.', 'id' => (int)$pdo->lastInsertId()], 201);
    } catch (Throwable $e) {
        Response::fail('Server error.', 500);
    }
});

$router->add('GET', '/api/admin/dashboard', static function (): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);

    $pdo = Db::pdo();
    $users = $pdo->query("SELECT COUNT(*) AS t, SUM(profile_status='approved') AS ap, SUM(profile_status='pending') AS pe, SUM(profile_status='rejected') AS re FROM users")->fetch();
    $payments = $pdo->query("SELECT COUNT(*) AS t, SUM(status='approved') AS ap, SUM(status='pending') AS pe, COALESCE(SUM(CASE WHEN status='approved' THEN amount END),0) AS total_revenue FROM payments")->fetch();
    $featured = $pdo->query("SELECT COUNT(*) AS t FROM users WHERE is_featured=1")->fetch();
    $recent = $pdo->query("SELECT u.id,u.name,u.profile_status,u.payment_status,u.created_at,p.name AS pkg FROM users u LEFT JOIN packages p ON p.id=u.package_id ORDER BY u.created_at DESC LIMIT 8")->fetchAll();

    Response::json(['success' => true, 'data' => ['users' => $users, 'payments' => $payments, 'featured' => (int)($featured['t'] ?? 0), 'recent' => $recent]]);
});

$router->add('GET', '/api/admin/profiles', static function (): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);

    $status = (string)($_GET['status'] ?? '');
    $locationId = (string)($_GET['location_id'] ?? '');
    $subLocationId = (string)($_GET['sub_location_id'] ?? '');
    $search = (string)($_GET['search'] ?? '');
    $page = (int)($_GET['page'] ?? 1);
    $limit = (int)($_GET['limit'] ?? 20);

    $page = $page > 0 ? $page : 1;
    $limit = $limit > 0 ? $limit : 20;
    $offset = ($page - 1) * $limit;

    $where = '1=1';
    $params = [];
    if ($status !== '') {
        $where .= ' AND u.profile_status=?';
        $params[] = $status;
    }
    if ($locationId !== '') {
        $where .= ' AND u.location_id=?';
        $params[] = (int)$locationId;
    }
    if ($subLocationId !== '') {
        $where .= ' AND u.sub_location_id=?';
        $params[] = (int)$subLocationId;
    }
    if ($search !== '') {
        $where .= ' AND u.name LIKE ?';
        $params[] = '%' . $search . '%';
    }

    $pdo = Db::pdo();
    $sql = "SELECT u.id,u.name,u.email,u.phone,u.whatsapp,u.profile_photo,u.profile_status,u.payment_status,
                   u.is_featured,u.is_reported,u.created_at,
                   l.name AS location, sl.name AS sub_location, pk.name AS package, pk.price
            FROM users u
            LEFT JOIN locations l ON l.id=u.location_id
            LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
            LEFT JOIN packages pk ON pk.id=u.package_id
            WHERE $where ORDER BY u.created_at DESC LIMIT ? OFFSET ?";
    $st = $pdo->prepare($sql);
    foreach ($params as $key => $val) {
        $st->bindValue($key + 1, $val);
    }
    $st->bindValue(count($params) + 1, $limit, PDO::PARAM_INT);
    $st->bindValue(count($params) + 2, $offset, PDO::PARAM_INT);
    $st->execute();
    $rows = $st->fetchAll();

    $st = $pdo->prepare("SELECT COUNT(*) AS total FROM users u WHERE $where");
    $st->execute($params);
    $total = (int)($st->fetch()['total'] ?? 0);

    Response::json(['success' => true, 'data' => $rows, 'total' => $total]);
});

$router->add('GET', '/api/admin/profiles/{id}', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);

    $id = (int)($p['id'] ?? 0);
    $pdo = Db::pdo();
    $st = $pdo->prepare("SELECT u.*, l.name AS location, sl.name AS sub_location, pk.name AS package, pk.price AS package_price, pk.duration
                          FROM users u
                          LEFT JOIN locations l ON l.id=u.location_id
                          LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
                          LEFT JOIN packages pk ON pk.id=u.package_id
                          WHERE u.id=?");
    $st->execute([$id]);
    $user = $st->fetch();
    if (!$user) {
        Response::fail('Not found.', 404);
        return;
    }
    unset($user['password']);

    $st = $pdo->prepare('SELECT * FROM media WHERE user_id=?');
    $st->execute([$id]);
    $media = $st->fetchAll();

    $st = $pdo->prepare('SELECT * FROM social_links WHERE user_id=?');
    $st->execute([$id]);
    $links = $st->fetchAll();

    $st = $pdo->prepare('SELECT p.*, pk.name AS pkg_name FROM payments p LEFT JOIN packages pk ON pk.id=p.package_id WHERE p.user_id=? ORDER BY p.created_at DESC');
    $st->execute([$id]);
    $pays = $st->fetchAll();

    Response::json(['success' => true, 'data' => array_merge($user, ['media' => $media, 'social_links' => $links, 'payments' => $pays])]);
});

$router->add('PUT', '/api/admin/profiles/{id}/status', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);

    $b = Http::jsonBody();
    $profileStatus = $b['profile_status'] ?? null;
    if (!in_array($profileStatus, ['approved', 'rejected', 'pending'], true)) {
        Response::fail('Invalid status.', 400);
        return;
    }
    $pdo = Db::pdo();
    $st = $pdo->prepare('UPDATE users SET profile_status=? WHERE id=?');
    $st->execute([$profileStatus, (int)($p['id'] ?? 0)]);
    Response::json(['success' => true, 'message' => 'Profile ' . $profileStatus . '.']);
});

$router->add('PUT', '/api/admin/profiles/{id}/featured', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $pdo = Db::pdo();
    $st = $pdo->prepare('UPDATE users SET is_featured = NOT is_featured WHERE id=?');
    $st->execute([(int)($p['id'] ?? 0)]);
    Response::json(['success' => true]);
});

$router->add('DELETE', '/api/admin/profiles/{id}', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $pdo = Db::pdo();
    $st = $pdo->prepare('DELETE FROM users WHERE id=?');
    $st->execute([(int)($p['id'] ?? 0)]);
    Response::json(['success' => true, 'message' => 'Deleted.']);
});

$router->add('GET', '/api/admin/payments', static function (): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);

    $status = (string)($_GET['status'] ?? '');
    $page = (int)($_GET['page'] ?? 1);
    $limit = (int)($_GET['limit'] ?? 20);

    $page = $page > 0 ? $page : 1;
    $limit = $limit > 0 ? $limit : 20;
    $offset = ($page - 1) * $limit;

    $where = '1=1';
    $params = [];
    if ($status !== '') {
        $where .= ' AND p.status=?';
        $params[] = $status;
    }

    $pdo = Db::pdo();
    $sql = "SELECT p.*, u.name AS user_name, u.email AS user_email, pk.name AS pkg_name, pk.price AS pkg_price
            FROM payments p
            JOIN users u ON u.id=p.user_id
            LEFT JOIN packages pk ON pk.id=p.package_id
            WHERE $where ORDER BY p.created_at DESC LIMIT ? OFFSET ?";
    $st = $pdo->prepare($sql);
    foreach ($params as $key => $val) {
        $st->bindValue($key + 1, $val);
    }
    $st->bindValue(count($params) + 1, $limit, PDO::PARAM_INT);
    $st->bindValue(count($params) + 2, $offset, PDO::PARAM_INT);
    $st->execute();
    $rows = $st->fetchAll();

    $st = $pdo->prepare("SELECT COUNT(*) AS total FROM payments p WHERE $where");
    $st->execute($params);
    $total = (int)($st->fetch()['total'] ?? 0);

    Response::json(['success' => true, 'data' => $rows, 'total' => $total]);
});

$router->add('PUT', '/api/admin/payments/{id}', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);

    $b = Http::jsonBody();
    $status = $b['status'] ?? null;
    if (!in_array($status, ['approved', 'rejected'], true)) {
        Response::fail('Invalid status.', 400);
        return;
    }

    $pdo = Db::pdo();
    $st = $pdo->prepare('SELECT p.*, pk.duration FROM payments p LEFT JOIN packages pk ON pk.id=p.package_id WHERE p.id=?');
    $st->execute([(int)($p['id'] ?? 0)]);
    $pay = $st->fetch();
    if (!$pay) {
        Response::fail('Not found.', 404);
        return;
    }

    $st = $pdo->prepare('UPDATE payments SET status=?, reviewed_by=?, reviewed_at=NOW() WHERE id=?');
    $st->execute([$status, (int)$u['id'], (int)($p['id'] ?? 0)]);

    if ($status === 'approved') {
        $dur = (int)($pay['duration'] ?? 30);
        $dt = new DateTime('now');
        $dt->modify('+' . $dur . ' days');
        $expires = $dt->format('Y-m-d H:i:s');
        $st = $pdo->prepare('UPDATE users SET payment_status=?, package_expires_at=? WHERE id=?');
        $st->execute(['approved', $expires, (int)$pay['user_id']]);
    } else {
        $st = $pdo->prepare('UPDATE users SET payment_status=? WHERE id=?');
        $st->execute([$status, (int)$pay['user_id']]);
    }

    Response::json(['success' => true, 'message' => 'Payment ' . $status . '.']);
});

$router->add('GET', '/api/admin/packages', static function (): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $pdo = Db::pdo();
    $rows = $pdo->query('SELECT * FROM packages ORDER BY price ASC')->fetchAll();
    Response::json(['success' => true, 'data' => $rows]);
});

$router->add('POST', '/api/admin/packages', static function (): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $b = Http::jsonBody();

    $name = $b['name'] ?? null;
    $price = $b['price'] ?? null;
    $duration = $b['duration'] ?? null;
    $description = $b['description'] ?? null;
    if (!$name || !$price || !$duration) {
        Response::fail('name, price, duration required.', 400);
        return;
    }
    $pdo = Db::pdo();
    $st = $pdo->prepare('INSERT INTO packages (name,price,duration,description) VALUES (?,?,?,?)');
    $st->execute([$name, $price, $duration, $description ?: null]);
    Response::json(['success' => true, 'id' => (int)$pdo->lastInsertId()], 201);
});

$router->add('PUT', '/api/admin/packages/{id}', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $b = Http::jsonBody();

    $name = $b['name'] ?? null;
    $price = $b['price'] ?? null;
    $duration = $b['duration'] ?? null;
    $description = $b['description'] ?? null;
    $status = $b['status'] ?? null;

    $pdo = Db::pdo();
    $st = $pdo->prepare('UPDATE packages SET name=COALESCE(?,name), price=COALESCE(?,price), duration=COALESCE(?,duration), description=COALESCE(?,description), status=COALESCE(?,status) WHERE id=?');
    $st->execute([$name ?: null, $price ?: null, $duration ?: null, $description ?: null, $status ?: null, (int)($p['id'] ?? 0)]);
    Response::json(['success' => true]);
});

$router->add('DELETE', '/api/admin/packages/{id}', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $pdo = Db::pdo();
    $st = $pdo->prepare('DELETE FROM packages WHERE id=?');
    $st->execute([(int)($p['id'] ?? 0)]);
    Response::json(['success' => true]);
});

$router->add('PUT', '/api/admin/packages/{id}/toggle', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $pdo = Db::pdo();
    $st = $pdo->prepare("UPDATE packages SET status=IF(status='active','inactive','active') WHERE id=?");
    $st->execute([(int)($p['id'] ?? 0)]);
    Response::json(['success' => true]);
});

$router->add('GET', '/api/admin/locations', static function (): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $pdo = Db::pdo();
    $rows = $pdo->query('SELECT * FROM locations ORDER BY name ASC')->fetchAll();
    Response::json(['success' => true, 'data' => $rows]);
});

$router->add('POST', '/api/admin/locations', static function (): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $b = Http::jsonBody();
    $name = $b['name'] ?? null;
    if (!$name) {
        Response::fail('Name required.', 400);
        return;
    }
    $pdo = Db::pdo();
    try {
        $st = $pdo->prepare('INSERT INTO locations (name) VALUES (?)');
        $st->execute([trim((string)$name)]);
        Response::json(['success' => true], 201);
    } catch (Throwable $e) {
        Response::fail('Server error.', 500);
    }
});

$router->add('PUT', '/api/admin/locations/{id}', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $b = Http::jsonBody();
    $name = $b['name'] ?? null;
    $status = $b['status'] ?? null;
    $pdo = Db::pdo();
    $st = $pdo->prepare('UPDATE locations SET name=COALESCE(?,name), status=COALESCE(?,status) WHERE id=?');
    $st->execute([$name ?: null, $status ?: null, (int)($p['id'] ?? 0)]);
    Response::json(['success' => true]);
});

$router->add('DELETE', '/api/admin/locations/{id}', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $pdo = Db::pdo();
    $st = $pdo->prepare('DELETE FROM locations WHERE id=?');
    $st->execute([(int)($p['id'] ?? 0)]);
    Response::json(['success' => true]);
});

$router->add('PUT', '/api/admin/locations/{id}/toggle', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $pdo = Db::pdo();
    $st = $pdo->prepare("UPDATE locations SET status=IF(status='active','inactive','active') WHERE id=?");
    $st->execute([(int)($p['id'] ?? 0)]);
    Response::json(['success' => true]);
});

$router->add('GET', '/api/admin/sub-locations', static function (): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $locationId = $_GET['location_id'] ?? null;
    $where = '1=1';
    $params = [];
    if ($locationId) {
        $where .= ' AND sl.location_id=?';
        $params[] = (int)$locationId;
    }
    $pdo = Db::pdo();
    $st = $pdo->prepare("SELECT sl.*, l.name AS location_name FROM sub_locations sl JOIN locations l ON l.id=sl.location_id WHERE $where ORDER BY l.name, sl.name");
    $st->execute($params);
    Response::json(['success' => true, 'data' => $st->fetchAll()]);
});

$router->add('POST', '/api/admin/sub-locations', static function (): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $b = Http::jsonBody();
    $locationId = $b['location_id'] ?? null;
    $name = $b['name'] ?? null;
    if (!$locationId || !$name) {
        Response::fail('location_id and name required.', 400);
        return;
    }
    $pdo = Db::pdo();
    try {
        $st = $pdo->prepare('INSERT INTO sub_locations (location_id, name) VALUES (?,?)');
        $st->execute([(int)$locationId, trim((string)$name)]);
        Response::json(['success' => true, 'id' => (int)$pdo->lastInsertId()], 201);
    } catch (Throwable $e) {
        Response::fail('Server error.', 500);
    }
});

$router->add('PUT', '/api/admin/sub-locations/{id}', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $b = Http::jsonBody();
    $name = $b['name'] ?? null;
    $status = $b['status'] ?? null;
    $pdo = Db::pdo();
    $st = $pdo->prepare('UPDATE sub_locations SET name=COALESCE(?,name), status=COALESCE(?,status) WHERE id=?');
    $st->execute([$name ?: null, $status ?: null, (int)($p['id'] ?? 0)]);
    Response::json(['success' => true]);
});

$router->add('DELETE', '/api/admin/sub-locations/{id}', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $pdo = Db::pdo();
    $st = $pdo->prepare('DELETE FROM sub_locations WHERE id=?');
    $st->execute([(int)($p['id'] ?? 0)]);
    Response::json(['success' => true]);
});

$router->add('PUT', '/api/admin/sub-locations/{id}/toggle', static function (array $p): void {
    $u = Auth::requireToken();
    Auth::requireAdmin($u);
    $pdo = Db::pdo();
    $st = $pdo->prepare("UPDATE sub_locations SET status=IF(status='active','inactive','active') WHERE id=?");
    $st->execute([(int)($p['id'] ?? 0)]);
    Response::json(['success' => true]);
});
