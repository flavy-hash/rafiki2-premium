# RAFIKI v2 — Profile Listing & Social Discovery Platform

> "Let's Connect" — Tanzania's paid profile directory

## Overview

RAFIKI is a full-stack platform where users create profiles with photos/videos,
and only **admin-approved + paid** profiles appear publicly.

## Tech Stack

| Layer    | Technology              |
|----------|-------------------------|
| Frontend | React 18 + Tailwind CSS |
| Backend  | Node.js + Express       |
| Database | MySQL                   |
| Auth     | JWT                     |
| Storage  | Local filesystem        |

---

## Project Structure

```
rafiki2/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── schema.sql       ← Full DB schema
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── publicController.js
│   │   │   ├── userController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── auth.js          ← JWT + role guards
│   │   │   └── upload.js        ← Multer file handling
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── publicRoutes.js
│   │   │   ├── userRoutes.js
│   │   │   └── adminRoutes.js
│   │   ├── utils/seed.js        ← Demo data
│   │   └── server.js
│   ├── uploads/
│   │   ├── photos/
│   │   └── videos/
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── App.js
    │   ├── context/AuthContext.js
    │   ├── utils/{api.js, helpers.js}
    │   ├── components/shared/
    │   │   ├── Logo.jsx
    │   │   ├── PublicNav.jsx
    │   │   ├── AdminNav.jsx
    │   │   ├── UserNav.jsx
    │   │   ├── Badge.jsx
    │   │   └── ProfileCard.jsx
    │   └── pages/
    │       ├── public/  → HomePage, ProfilePage
    │       ├── auth/    → Login, Register, AdminLogin
    │       ├── user/    → Dashboard, ProfileEdit, Media, Payment
    │       └── admin/   → Dashboard, Profiles, ProfileView, Payments, Locations
    ├── tailwind.config.js
    └── package.json
```

---

## Quick Start

### 1. Database
```bash
mysql -u root -p < backend/src/config/schema.sql
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your DB credentials + JWT secret
mkdir -p uploads/photos uploads/videos
npm run seed
npm run dev
# → http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env
# REACT_APP_API_URL=http://localhost:5000/api
# REACT_APP_UPLOADS_URL=http://localhost:5000
npm start
# → http://localhost:3000
```

---

## Demo Credentials

| Role  | Email              | Password   |
|-------|--------------------|------------|
| Admin | admin@rafiki.tz    | Admin@1234 |
| User  | amina@rafiki.tz    | User@1234  |
| User  | zawadi@rafiki.tz   | User@1234  |

---

## Core Business Logic

A profile appears on the **public homepage** only when:
```
profile_status = 'approved'  AND  payment_status = 'approved'
```

## API Documentation

### Public (no auth)
| Method | Endpoint                      | Description                       |
|--------|-------------------------------|-----------------------------------|
| GET    | /api/public/profiles          | List approved public profiles     |
| GET    | /api/public/profiles/:id      | Single profile detail             |
| GET    | /api/public/locations         | Active locations for dropdowns    |
| POST   | /api/public/report/:id        | Report a profile                  |

### Auth
| Method | Endpoint                      | Description                       |
|--------|-------------------------------|-----------------------------------|
| POST   | /api/auth/register            | Register new user                 |
| POST   | /api/auth/login               | User login → JWT                  |
| POST   | /api/auth/admin/login         | Admin login → JWT                 |
| GET    | /api/auth/me                  | Get current profile               |

### User (JWT required)
| Method | Endpoint                      | Description                       |
|--------|-------------------------------|-----------------------------------|
| GET    | /api/user/profile             | My full profile + media + payments|
| PUT    | /api/user/profile             | Update profile info               |
| POST   | /api/user/profile-photo       | Upload profile cover photo        |
| POST   | /api/user/media               | Upload photos/videos (up to 10)   |
| DELETE | /api/user/media/:id           | Delete media                      |
| PUT    | /api/user/social-links        | Update social links               |
| POST   | /api/user/payment             | Submit payment request            |

### Admin (Admin JWT required)
| Method | Endpoint                          | Description                   |
|--------|-----------------------------------|-------------------------------|
| GET    | /api/admin/dashboard              | Full analytics                |
| GET    | /api/admin/profiles               | All profiles (filterable)     |
| GET    | /api/admin/profiles/:id           | Profile detail                |
| PUT    | /api/admin/profiles/:id/status    | Approve/reject profile        |
| PUT    | /api/admin/profiles/:id/featured  | Toggle featured               |
| DELETE | /api/admin/profiles/:id           | Delete profile                |
| GET    | /api/admin/payments               | All payment requests          |
| PUT    | /api/admin/payments/:id           | Approve/reject payment        |
| GET    | /api/admin/locations              | All locations                 |
| POST   | /api/admin/locations              | Add location                  |
| PUT    | /api/admin/locations/:id          | Edit location                 |
| PUT    | /api/admin/locations/:id/toggle   | Toggle active/inactive        |
| DELETE | /api/admin/locations/:id          | Delete location               |

---

## Production Deployment

### Backend (PM2)
```bash
cd backend && npm install
NODE_ENV=production pm2 start src/server.js --name rafiki-api
```

### Frontend (Build)
```bash
cd frontend && npm run build
# Serve /build with Nginx
```

### Nginx Config
```nginx
server {
    listen 80;
    server_name rafiki.yourdomain.tz;

    root /var/www/rafiki/build;
    index index.html;

    location / { try_files $uri $uri/ /index.html; }

    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        client_max_body_size 50M;
    }

    location /uploads/ {
        proxy_pass http://localhost:5000/uploads/;
    }
}
```

---

Built with ❤️ for Tanzania · RAFIKI © 2026