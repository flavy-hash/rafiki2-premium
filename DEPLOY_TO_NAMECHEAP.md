# Deploy RAFIKI to rafiki.mileletechnologies.com

## 🚀 Quick Deployment Steps

### 1. Frontend Deployment (Immediate)
**Upload these files to your domain root:**
- Contents of `frontend/build/` folder → `public_html/` (or your domain root)

**Files to upload:**
```
frontend/build/
├── index.html
├── static/
│   ├── css/main.1ad66ffa.css
│   ├── js/main.33e8fbe9.js
│   └── media/
├── favicon.ico
├── manifest.json
└── robots.txt
```

### 2. Backend Deployment Options

#### Option A: External Backend (Recommended)
Deploy backend to Render/Railway/Heroku:
- Free tier available
- Updates API URL in production
- More reliable than shared hosting

#### Option B: Namecheap Node.js Hosting
If your plan supports Node.js:
- Upload `backend/` to `/node-apps/rafiki-backend/`
- Configure via cPanel Node.js Manager
- Set environment variables

### 3. Configuration Files Already Updated
✅ `.env.production` configured for `rafiki.mileletechnologies.com`
✅ Build optimized for production

### 4. Database Setup
1. Create MySQL database via Namecheap cPanel
2. Import: `backend/src/config/schema.sql`
3. Run: `npm run seed` (if deploying backend)

### 5. Next Steps
1. Upload frontend build files now
2. Choose backend deployment option
3. Test: https://rafiki.mileletechnologies.com

### 📁 File Structure After Upload:
```
rafiki.mileletechnologies.com/
├── index.html
├── static/
│   ├── css/
│   ├── js/
│   └── media/
└── ... (other build files)
```

Your frontend will be live immediately after uploading!
