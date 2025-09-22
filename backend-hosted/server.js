// Trading Journal Backend API for Cloud Hosting
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const multer = require('multer');

// Initialize Express
const app = express();
const PORT = process.env.PORT || 3001;

// Database connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Multer for file uploads (memory storage for cloud)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files allowed'), false);
        }
    }
});

// Database initialization
async function initializeDatabase() {
    try {
        // Users table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                first_name VARCHAR(100) NOT NULL,
                last_name VARCHAR(100) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Trades table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS trades (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                symbol VARCHAR(20) NOT NULL,
                type VARCHAR(10) NOT NULL CHECK (type IN ('BUY', 'SELL')),
                quantity DECIMAL(15,6) NOT NULL,
                entry_price DECIMAL(15,6) NOT NULL,
                entry_date TIMESTAMP NOT NULL,
                exit_price DECIMAL(15,6),
                exit_date TIMESTAMP,
                stop_loss DECIMAL(15,6),
                take_profit DECIMAL(15,6),
                strategy VARCHAR(100),
                notes TEXT,
                commission DECIMAL(10,2) DEFAULT 0,
                pnl DECIMAL(15,2) DEFAULT 0,
                status VARCHAR(10) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED')),
                total_value DECIMAL(15,2),
                comments TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Attachments table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS trade_attachments (
                id SERIAL PRIMARY KEY,
                trade_id INTEGER REFERENCES trades(id) ON DELETE CASCADE,
                file_name VARCHAR(255) NOT NULL,
                file_data TEXT NOT NULL, -- Base64 encoded
                file_size INTEGER NOT NULL,
                mime_type VARCHAR(100) NOT NULL,
                attachment_type VARCHAR(50) DEFAULT 'SCREENSHOT',
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('✅ Database initialized successfully');
        
        // Create demo user if not exists
        const demoUser = await pool.query('SELECT id FROM users WHERE email = $1', ['demo@trader.com']);
        if (demoUser.rows.length === 0) {
            const hashedPassword = await bcrypt.hash('demo123', 10);
            await pool.query(
                'INSERT INTO users (email, password, first_name, last_name) VALUES ($1, $2, $3, $4)',
                ['demo@trader.com', hashedPassword, 'Demo', 'Trader']
            );
            console.log('🎯 Demo user created');
        }

    } catch (error) {
        console.error('❌ Database initialization error:', error);
    }
}

// JWT Auth middleware
const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided' });
    }

    try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Trading Journal API is running' });
});

// Auth routes
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, firstName, lastName } = req.body;
        
        // Check if user exists
        const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password and create user
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query(
            'INSERT INTO users (email, password, first_name, last_name) VALUES ($1, $2, $3, $4) RETURNING id, email, first_name, last_name',
            [email, hashedPassword, firstName, lastName]
        );

        const user = result.rows[0];
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET || 'fallback-secret',
            { expiresIn: '7d' }
        );

        res.json({
            message: 'User registered successfully',
            token,
            user: { id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = result.rows[0];

        // Check password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate token
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET || 'fallback-secret',
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Trades routes
app.get('/api/trades', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM trades WHERE user_id = $1 ORDER BY created_at DESC',
            [req.user.userId]
        );
        res.json({ trades: result.rows, count: result.rows.length });
    } catch (error) {
        console.error('Get trades error:', error);
        res.status(500).json({ error: 'Failed to fetch trades' });
    }
});

app.get('/api/trades/:id', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM trades WHERE id = $1 AND user_id = $2',
            [req.params.id, req.user.userId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Trade not found' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Get trade error:', error);
        res.status(500).json({ error: 'Failed to fetch trade' });
    }
});

app.post('/api/trades', authMiddleware, async (req, res) => {
    try {
        const {
            symbol, type, quantity, entryPrice, entryDate,
            strategy, notes, stopLoss, takeProfit, commission
        } = req.body;

        const totalValue = quantity * entryPrice;

        const result = await pool.query(`
            INSERT INTO trades (
                user_id, symbol, type, quantity, entry_price, entry_date,
                strategy, notes, stop_loss, take_profit, commission, total_value
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *
        `, [
            req.user.userId, symbol.toUpperCase(), type, quantity, entryPrice, entryDate,
            strategy || 'Default', notes || '', stopLoss, takeProfit, commission || 0, totalValue
        ]);

        res.status(201).json({ message: 'Trade created successfully', trade: result.rows[0] });

    } catch (error) {
        console.error('Create trade error:', error);
        res.status(500).json({ error: 'Failed to create trade' });
    }
});

// More routes would go here...
// (attachments, comments, analytics, etc.)

// Start server
app.listen(PORT, async () => {
    console.log(`🚀 Trading Journal API running on port ${PORT}`);
    await initializeDatabase();
});

module.exports = app;