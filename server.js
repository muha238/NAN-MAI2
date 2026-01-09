const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Pool } = require('pg');
const multer = require('multer');
const path = require('path');

const app = express();

// --- 1. Middleware (Баптаулар) ---
app.use(bodyParser.json());
app.use(cors());

// Видеоларды браузерден көру үшін "videos" папкасын ашық қалдырамыз
app.use('/videos', express.static(path.join(__dirname, "videos")));

// --- 2. Деректер қоры (PostgreSQL) ---
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'streaming',
    password: 'muha09', // Пароль дұрыс екеніне көз жеткізіңіз
    port: 5432
});

// Базаға қосылуды тексеру
pool.connect((err) => {
    if (err) {
        console.error('Деректер қорына қосылу қатесі:', err.stack);
    } else {
        console.log('Деректер қорына сәтті қосылды!');
    }
});

// --- 3. Multer (Файл жүктеу баптауы) ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'videos/'); 
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

// --- 4. API Роуттары ---

// Тіркелу
app.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        await pool.query('INSERT INTO users (username, email, password) VALUES ($1, $2, $3)', [username, email, password]);
        res.status(201).send({ message: 'Тіркелу сәтті өтті!' });
    } catch (err) {
        res.status(500).send({ message: 'Қате: Пайдаланушы аты немесе Email бос емес.' });
    }
});

// Кіру
app.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE username = $1 AND password = $2', [username, password]);
        if (result.rows.length > 0) {
            res.send({ success: true, message: 'Сәтті кірдіңіз!', user: result.rows[0] });
        } else {
            res.status(401).send({ success: false, message: 'Қате логин немесе құпия сөз!' });
        }
    } catch (err) {
        res.status(500).send({ message: 'Серверде қате туындады.' });
    }
});

// Видеолар тізімін алу (БІР РЕТ ҚАЛДЫРЫЛДЫ)
app.get('/videos', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM videos');
        console.log("Видеолар сұралды, саны:", result.rows.length);
        res.json(result.rows);
    } catch (err) {
        console.error("DB Error:", err.message);
        res.status(500).json({ error: 'Деректер қорынан видеоларды алу мүмкін болмады' });
    }
});

// Админ логині
app.post('/admin-login', async (req, res) => {
    const { username, password } = req.body;
    if (username === 'admin' && password === '12345') {
        res.send({ success: true, message: 'Админ ретінде кірдіңіз!' });
    } else {
        res.status(401).send({ success: false, message: 'Қате админ мәліметтері!' });
    }
});

// Видео жүктеу
app.post('/upload-video', upload.single('videoFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send({ message: 'Файл таңдалмады!' });
        }
        const title = req.body.title;
        const filePath = `videos/${req.file.filename}`;
        await pool.query('INSERT INTO videos (title, src) VALUES ($1, $2)', [title, filePath]);
        res.status(201).send({ message: 'Видео сәтті жүктелді!' });
    } catch (err) {
        console.error("Жүктеу қатесі:", err.message);
        res.status(500).send({ message: 'Қате: ' + err.message });
    }
});

// --- 5. Серверді іске қосу ---
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});