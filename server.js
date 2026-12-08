const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: __dirname + '/.env' });

const app = express();
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// ==========================================
// LOCAL IMAGE UPLOAD SETUP
// ==========================================
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

app.use('/uploads', express.static('uploads'));

// Secret key for JWT
const JWT_SECRET = 'my_super_secret_key_123';

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    ssl: {
        rejectUnauthorized: true
    }
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.status(401).json({ error: 'Access denied. Please log in.' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token.' });
        req.user = user;
        next();
    });
};

// ==========================================
// AUTH ROUTES
// ==========================================
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, phone, password, area } = req.body;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await pool.query(
            'INSERT INTO users (name, phone, password, area) VALUES (?, ?, ?, ?)',
            [name, phone, hashedPassword, area]
        );
        res.status(201).json({ message: 'User registered successfully!' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Phone number already registered.' });
        }
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { phone, password } = req.body;
        const [users] = await pool.query('SELECT * FROM users WHERE phone = ?', [phone]);
        if (users.length === 0) return res.status(400).json({ error: 'User not found.' });

        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ error: 'Invalid password.' });

        const token = jwt.sign({ id: user.id, name: user.name, phone: user.phone }, JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, user: { id: user.id, name: user.name, phone: user.phone } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// POSTS ROUTES
// ==========================================
app.post('/api/posts', authenticateToken, upload.single('image'), async (req, res) => {
    try {
        const { food_description, total_quantity, area, pickup_by, latitude, longitude } = req.body;
        let imageUrl = null;

        if (req.file) {
            imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
        }

        const [result] = await pool.query(
            `INSERT INTO posts (food_description, total_quantity, available_quantity, area, contact, pickup_by, latitude, longitude, image_url) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                food_description, 
                total_quantity, 
                total_quantity, 
                area, 
                req.user.phone, 
                pickup_by || null,
                latitude || null,
                longitude || null,
                imageUrl
            ]
        );
        res.status(201).json({ message: 'Post created', postId: result.insertId });
    } catch (error) {
        console.error("POST ERROR:", error); 
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/posts', async (req, res) => {
    try {
        const { area } = req.query;
        let query = `SELECT * FROM posts WHERE status = 'active'`;
        let params = [];

        if (area) {
            query += ` AND area = ?`;
            params.push(area);
        }
        query += ` ORDER BY created_at DESC`;
        
        const [rows] = await pool.query(query, params);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/posts/:id/claim', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();
    try {
        const postId = req.params.id;
        const { people_count } = req.body;

        await connection.beginTransaction(); 
        const [posts] = await connection.query(
            'SELECT available_quantity, status FROM posts WHERE id = ? FOR UPDATE',
            [postId]
        );

        if (posts.length === 0) throw new Error('Post not found');
        const post = posts[0];

        if (post.status !== 'active' || post.available_quantity < people_count) {
            throw new Error(`Not enough food. Only ${post.available_quantity} portions left.`);
        }

        await connection.query(
            'INSERT INTO claims (post_id, people_count, claimer_contact) VALUES (?, ?, ?)',
            [postId, people_count, req.user.phone]
        );

        const newAvailable = post.available_quantity - people_count;
        const newStatus = newAvailable === 0 ? 'claimed' : 'active';

        await connection.query(
            'UPDATE posts SET available_quantity = ?, status = ? WHERE id = ?',
            [newAvailable, newStatus, postId]
        );

        await connection.commit(); 
        res.json({ message: 'Claim successful!', remaining: newAvailable });

    } catch (error) {
        await connection.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        connection.release();
    }
});

app.get('/api/my-posts', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT * FROM posts WHERE contact = CAST(? AS CHAR) ORDER BY created_at DESC`,
            [req.user.phone]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/my-claims', authenticateToken, async (req, res) => {
    try {
        const phoneStr = String(req.user.phone); 
        const [rows] = await pool.query(
            `SELECT claims.*, posts.food_description, posts.area, posts.contact AS poster_contact 
             FROM claims 
             JOIN posts ON claims.post_id = posts.id 
             WHERE claims.claimer_contact = ?
             ORDER BY claims.claimed_at DESC`,
            [phoneStr]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 8. Mark a post as completed (picked up) - SECURED
app.put('/api/posts/:id/complete', authenticateToken, async (req, res) => {
    try {
        const postId = req.params.id;
        const [result] = await pool.query(
            'UPDATE posts SET status = ? WHERE id = ? AND contact = ?',
            ['completed', postId, req.user.phone]
        );
        
        if (result.affectedRows === 0) {
            return res.status(403).json({ error: 'Unauthorized: You do not own this post.' });
        }
        res.json({ message: 'Post marked as completed' });
    } catch (error) {
        console.error("COMPLETE ERROR:", error); 
        res.status(500).json({ error: error.message });
    }
});

// 9. Delete a post - SECURED
app.delete('/api/posts/:id', authenticateToken, async (req, res) => {
    try {
        const postId = req.params.id;
        const [result] = await pool.query(
            'DELETE FROM posts WHERE id = ? AND contact = ?',
            [postId, req.user.phone]
        );
        
        if (result.affectedRows === 0) {
            return res.status(403).json({ error: 'Unauthorized: You do not own this post.' });
        }
        res.json({ message: 'Post deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});