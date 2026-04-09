const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

const DATA_FILE = path.join(__dirname, 'data.json');
const CONFIG_FILE = path.join(__dirname, 'config.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `couple-photo${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) return cb(null, true);
    cb(new Error('Only .jpg, .jpeg, .png, .webp files are allowed'));
  },
});

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
}));
app.use(express.json());
app.use('/uploads', express.static(UPLOADS_DIR));

function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8').trim();
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function readConfig() {
  try {
    const raw = fs.readFileSync(CONFIG_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {
      brideName: 'Bride',
      groomName: 'Groom',
      weddingDate: '2026-06-15',
      venue: '',
      adminPassword: 'admin123',
    };
  }
}

function sanitize(str) {
  return str
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/&(?!lt;|gt;|amp;)/g, '&amp;')
    .trim();
}

// --- Wedding Config ---
app.get('/api/config', (_req, res) => {
  const config = readConfig();
  const { adminPassword, ...publicConfig } = config;
  res.json(publicConfig);
});

app.put('/api/config', (req, res) => {
  const config = readConfig();
  const { brideName, groomName, weddingDate, venue } = req.body;
  if (brideName) config.brideName = sanitize(brideName);
  if (groomName) config.groomName = sanitize(groomName);
  if (weddingDate) config.weddingDate = weddingDate;
  if (venue) config.venue = sanitize(venue);
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
  const { adminPassword, ...publicConfig } = config;
  res.json(publicConfig);
});

// --- Admin Auth ---
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  const config = readConfig();
  if (password === config.adminPassword) {
    return res.json({ success: true });
  }
  res.status(401).json({ success: false, error: 'Invalid password' });
});

// --- Greetings CRUD ---
app.get('/api/greetings', (_req, res) => {
  const greetings = readData();
  greetings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(greetings);
});

app.post('/api/greetings', (req, res) => {
  const { name, message } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }

  const greeting = {
    id: uuidv4(),
    name: sanitize(name),
    message: sanitize(message),
    createdAt: new Date().toISOString(),
  };

  const greetings = readData();
  greetings.push(greeting);
  writeData(greetings);

  res.status(201).json(greeting);
});

app.delete('/api/greetings', (_req, res) => {
  writeData([]);
  res.json({ success: true });
});

app.delete('/api/greetings/:id', (req, res) => {
  const { id } = req.params;
  let greetings = readData();
  const index = greetings.findIndex((g) => g.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Greeting not found' });
  }

  greetings.splice(index, 1);
  writeData(greetings);
  res.json({ success: true });
});

// --- Export endpoint ---
app.get('/api/greetings/export', (_req, res) => {
  const config = readConfig();
  const { adminPassword, ...publicConfig } = config;
  const greetings = readData();
  greetings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({
    config: publicConfig,
    greetings,
    exportedAt: new Date().toISOString(),
  });
});

// --- Couple Photo ---
app.get('/api/photo', (_req, res) => {
  const extensions = ['.jpg', '.jpeg', '.png', '.webp'];
  for (const ext of extensions) {
    const filePath = path.join(UPLOADS_DIR, `couple-photo${ext}`);
    if (fs.existsSync(filePath)) {
      return res.json({ url: `/uploads/couple-photo${ext}` });
    }
  }
  res.json({ url: null });
});

app.post('/api/photo', upload.single('photo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No photo uploaded' });
  }

  const extensions = ['.jpg', '.jpeg', '.png', '.webp'];
  const uploadedExt = path.extname(req.file.originalname).toLowerCase();
  for (const ext of extensions) {
    if (ext !== uploadedExt) {
      const old = path.join(UPLOADS_DIR, `couple-photo${ext}`);
      if (fs.existsSync(old)) fs.unlinkSync(old);
    }
  }

  res.json({ url: `/uploads/${req.file.filename}` });
});

app.delete('/api/photo', (_req, res) => {
  const extensions = ['.jpg', '.jpeg', '.png', '.webp'];
  for (const ext of extensions) {
    const filePath = path.join(UPLOADS_DIR, `couple-photo${ext}`);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Wedding Greetings API running on http://localhost:${PORT}`);
});
