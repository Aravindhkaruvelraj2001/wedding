# Wedding Greetings Application

A full-stack web application that allows wedding guests to submit heartfelt greetings, and provides admins with a dashboard to manage, search, and export them as a keepsake.

## Tech Stack

- **Frontend:** React 18 + Vite + Tailwind CSS + Framer Motion
- **Backend:** Node.js + Express
- **Storage:** JSON file (`data.json`) — no database required

---

## Local Development

### 1. Install Dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Start the Application

Open **two terminals**:

**Terminal 1 — Backend (port 5000):**

```bash
cd backend
npm start
```

**Terminal 2 — Frontend (port 3000):**

```bash
cd frontend
npm run dev
```

Then open **http://localhost:3000** in your browser.

---

## Deployment (Free Hosting)

### Architecture

- **Frontend** → Vercel (free)
- **Backend** → Render.com (free tier)

### Step 1: Push to GitHub

1. Create a new repository on [github.com/new](https://github.com/new) (e.g. `wedding-greetings`)
2. Push your code:

```bash
git remote add origin https://github.com/YOUR_USERNAME/wedding-greetings.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy Backend on Render

1. Go to [render.com](https://render.com) and sign in with GitHub
2. Click **New → Web Service**
3. Connect your `wedding-greetings` GitHub repo
4. Configure:
   - **Name:** `wedding-greetings-api`
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Plan:** Free
5. Click **Create Web Service**
6. Wait for it to deploy — note the URL (e.g. `https://wedding-greetings-api.onrender.com`)
7. Go to **Environment** tab, add:
   - `CORS_ORIGIN` = your Vercel frontend URL (add after Step 3)

### Step 3: Deploy Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **Add New → Project**
3. Import your `wedding-greetings` repo
4. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
5. Add **Environment Variable**:
   - `VITE_API_URL` = `https://wedding-greetings-api.onrender.com/api`
     (use your actual Render URL from Step 2)
6. Click **Deploy**

### Step 4: Update Render CORS

Go back to Render → your service → **Environment** tab:
- Set `CORS_ORIGIN` = your Vercel URL (e.g. `https://wedding-greetings.vercel.app`)

---

## Pages

| Route    | Description                           |
| -------- | ------------------------------------- |
| `/`      | Guest page — submit wedding wishes    |
| `/admin` | Admin dashboard — manage & export     |
| `/print` | Print-friendly view for all greetings |

## Admin Login

Default password: `wedding2026` (configurable in `backend/config.json`)

## API Endpoints

| Method | Endpoint                | Description           |
| ------ | ----------------------- | --------------------- |
| GET    | `/api/config`           | Get wedding config    |
| PUT    | `/api/config`           | Update wedding config |
| POST   | `/api/admin/login`      | Admin authentication  |
| GET    | `/api/greetings`        | Get all greetings     |
| POST   | `/api/greetings`        | Submit a new greeting |
| DELETE | `/api/greetings`        | Delete all greetings  |
| DELETE | `/api/greetings/:id`    | Delete a greeting     |
| GET    | `/api/greetings/export` | Export all greetings  |
| GET    | `/api/photo`            | Get couple photo URL  |
| POST   | `/api/photo`            | Upload couple photo   |
| DELETE | `/api/photo`            | Remove couple photo   |
