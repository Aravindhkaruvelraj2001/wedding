# Wedding Greetings Application

A full-stack web application that allows wedding guests to submit heartfelt greetings, and provides admins with a dashboard to manage, search, and export them as a keepsake.

## Tech Stack

- **Frontend:** React 18 + Vite + Tailwind CSS + Framer Motion
- **Backend:** Node.js + Express
- **Storage:** JSON file (`data.json`) — no database required

## Setup & Run

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Start the Application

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

## Pages

| Route    | Description                          |
| -------- | ------------------------------------ |
| `/`      | Guest page — submit wedding wishes   |
| `/admin` | Admin dashboard — manage & export    |
| `/print` | Print-friendly view for all greetings|

## Admin Login

Default password: `wedding2026` (configurable in `backend/config.json`)

## Configuration

Edit `backend/config.json` to set:

- Bride & Groom names
- Wedding date
- Venue
- Admin password

## API Endpoints

| Method | Endpoint                 | Description            |
| ------ | ------------------------ | ---------------------- |
| GET    | `/api/config`            | Get wedding config     |
| PUT    | `/api/config`            | Update wedding config  |
| POST   | `/api/admin/login`       | Admin authentication   |
| GET    | `/api/greetings`         | Get all greetings      |
| POST   | `/api/greetings`         | Submit a new greeting  |
| DELETE | `/api/greetings/:id`     | Delete a greeting      |
| GET    | `/api/greetings/export`  | Export all greetings   |

## Export Features

- **Print Greetings** — Opens a clean print-friendly page with `window.print()`
- **Download as PDF** — Generates a styled PDF using `html2pdf.js`
