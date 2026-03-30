# Deploy RAFIKI PHP Backend to Namecheap (cPanel)

## 1) Upload files
- In cPanel → File Manager, go to your domain’s `public_html/`
- Upload the entire contents of `php-backend/` into `public_html/`
- Verify you see:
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
  ```

## 2) Create uploads folders and set permissions
- In File Manager:
  - Select `uploads/photos` → Permissions → 755 (or 755)
  - Select `uploads/videos` → Permissions → 755 (or 755)

## 3) Database
- cPanel → MySQL Databases
  - Create a new database (e.g., `rafiki2_db`)
  - Create a user and attach it to the DB with all privileges
  - Import the schema: `backend/src/config/schema.sql`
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

## 4) JWT secret
- In `public_html/config.php`, replace the placeholder:
  ```php
  'jwt' => [
      'secret' => 'CHANGE_THIS_TO_A_VERY_LONG_RANDOM_STRING_64_CHARS',
      'expire' => '7d',
  ],
  ```
  Use a long random string (e.g., generate at https://www.allkeysgenerator.com/Random/Security-Encryption-Key-Generator.aspx)

## 5) Frontend build
- If you haven’t already, in your local repo:
  ```bash
  cd frontend
  npm run build
  ```
- Upload the contents of `frontend/build/` into `public_html/` (overwrites `index.html`, `static/`, etc.)

## 6) Test the API
```bash
curl https://yourdomain.com/api/health
curl https://yourdomain.com/api/public/locations
```

Both should return JSON with `success:true`.

## 7) Test the full site
- Visit `https://yourdomain.com`
- You should see the React homepage with profiles (if any are approved/paid).

## 8) Optional: SSL
- In cPanel → Let’s Encrypt SSL → Issue a certificate for your domain
- Verify `https://yourdomain.com/api/health` works

---

## Troubleshooting
- **500 error**: Ensure PHP ≥ 8.0 and `public_html/src/bootstrap.php` is present.
- **Database error**: Verify DB credentials in `config.php` and that the schema was imported.
- **Uploads 403/404**: Ensure `uploads/photos` and `uploads/videos` are chmod 755.
- **CORS error**: The PHP bootstrap already sends CORS headers; no extra config needed.

---

Done. Your site should now run entirely on Namecheap shared hosting with the PHP backend.
