# RAFIKI PHP Backend — Namecheap Shared Hosting

## What this is

- A drop‑in replacement for the Node backend that works on Namecheap shared hosting (cPanel).
- Exposes the same API URLs (`/api/...`) and JSON responses, so the React frontend needs **no changes**.
- Uses PHP 8+ with PDO, MySQL, and a tiny JWT implementation.

---

## Folder structure (what you will upload)

```
public_html/
├── api/
│   ├── index.php
│   └── .htaccess
├── uploads/
│   ├── photos/
│   └── videos/
├── config.php
└── src/
    ├── bootstrap.php
    ├── Http.php
    ├── Response.php
    ├── Router.php
    ├── Db.php
    ├── Jwt.php
    ├── Auth.php
    ├── Upload.php
    └── routes.php
```

---

## Deploy steps (copy‑paste checklist)

### 1) Upload the files
- Copy the entire contents of `php-backend/` into your domain’s `public_html/`.
- Ensure `uploads/photos/` and `uploads/videos/` exist and are writable (cPanel File Manager → Permissions → 755).

### 2) Database
- In cPanel → MySQL Databases, create a database and user.
- Import the schema: `backend/src/config/schema.sql`.
- Edit `public_html/config.php`:
  ```php
  'db' => [
      'host' => 'localhost',
      'port' => 3306,
      'name' => 'your_db_name',
      'user' => 'your_db_user',
      'pass' => 'your_db_password',
      'charset' => 'utf8mb4',
  ],
  ```

### 3) JWT secret
- In `public_html/config.php`, replace the placeholder:
  ```php
  'jwt' => [
      'secret' => 'CHANGE_THIS_TO_A_VERY_LONG_RANDOM_STRING_64_CHARS',
      'expire' => '7d',
  ],
  ```

### 4) Uploads directory (optional)
- If you want uploads under the web root, keep the default:
  ```php
  'uploads' => [
      'base_url' => '/uploads',
      'photos_dir' => __DIR__ . '/uploads/photos',
      'videos_dir' => __DIR__ . '/uploads/videos',
      'max_bytes' => 50 * 1024 * 1024,
  ],
  ```

---

## Test the API

```bash
# Health
curl https://yourdomain.com/api/health
# Expected: {"ok":true,"project":"RAFIKI","version":"2.0.0"}

# Public locations
curl https://yourdomain.com/api/public/locations
# Expected: {"success":true,"data":[...]}

# Register (example)
curl -X POST https://yourdomain.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"123456"}'
```

If these work, the React frontend (built with `REACT_APP_API_URL=/api`) will work unchanged.

---

## What changed vs the Node backend

- **No Nginx proxy needed** — Apache/cPanel serves `/api/*` via PHP.
- **Same URLs** (`/api/auth/login`, `/api/user/profile`, `/api/admin/...`, etc.).
- **Same JSON shapes** and status codes.
- **Uploads** go to `/uploads/photos` and `/uploads/videos` (web‑accessible).

---

## Next steps

1) Upload the files and configure DB/JWT.
2) Import the MySQL schema.
3) Test the health and a public endpoint.
4) Upload the React build (already built with `/api` relative URLs) into `public_html/`.
5) Visit your site and confirm the homepage shows profiles.

---

## Troubleshooting

- **500 error**: Check `public_html/src/bootstrap.php` is present and PHP ≥ 8.0.
- **Database error**: Verify DB credentials and that the schema was imported.
- **Uploads 403**: Ensure `uploads/photos` and `uploads/videos` are chmod 755.
- **CORS error**: The PHP bootstrap already sends CORS headers; no extra config needed.

---

Built for Namecheap shared hosting · RAFIKI © 2026
