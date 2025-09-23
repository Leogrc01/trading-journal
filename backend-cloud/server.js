// Trading Journal Backend API - Optimized for Render.com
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
    origin: ['http://localhost:3000', 'https://trading-journal-app.vercel.app', '*'],
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Multer for file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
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

        await pool.query(`
            CREATE TABLE IF NOT EXISTS trade_attachments (
                id SERIAL PRIMARY KEY,
                trade_id INTEGER REFERENCES trades(id) ON DELETE CASCADE,
                file_name VARCHAR(255) NOT NULL,
                file_data TEXT NOT NULL,
                file_size INTEGER NOT NULL,
                mime_type VARCHAR(100) NOT NULL,
                attachment_type VARCHAR(50) DEFAULT 'SCREENSHOT',
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('✅ Database initialized');
        
        // Create demo user
        const demoExists = await pool.query('SELECT id FROM users WHERE email = $1', ['demo@trader.com']);
        if (demoExists.rows.length === 0) {
            const hashedPassword = await bcrypt.hash('demo123', 10);
            await pool.query(
                'INSERT INTO users (email, password, first_name, last_name) VALUES ($1, $2, $3, $4)',
                ['demo@trader.com', hashedPassword, 'Demo', 'Trader']
            );
            console.log('🎯 Demo user created');
        }

    } catch (error) {
        console.error('❌ Database error:', error);
    }
}

// Auth middleware
const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided' });
    }

    try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'trading-journal-secret');
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Trading Journal API is running', timestamp: new Date() });
});

// Auth routes
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, firstName, lastName } = req.body;
        
        const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ 
                error: 'Account already exists',
                message: `An account with the email address "${email}" already exists. Please use a different email or try logging in instead.`
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query(
            'INSERT INTO users (email, password, first_name, last_name) VALUES ($1, $2, $3, $4) RETURNING id, email, first_name, last_name',
            [email, hashedPassword, firstName, lastName]
        );

        const user = result.rows[0];
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET || 'trading-journal-secret',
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

        // Check if email exists
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) {
            return res.status(401).json({ 
                error: 'Email not found',
                message: 'No account found with this email address. Please check your email or create a new account.'
            });
        }

        // Check password
        const user = result.rows[0];
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ 
                error: 'Incorrect password',
                message: 'The password you entered is incorrect. Please try again.'
            });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET || 'trading-journal-secret',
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

// Account deletion endpoint
app.delete('/api/auth/delete', authMiddleware, async (req, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        
        // First, delete all trade attachments for this user
        await client.query(`
            DELETE FROM trade_attachments 
            WHERE trade_id IN (
                SELECT id FROM trades WHERE user_id = $1
            )
        `, [req.user.userId]);
        
        // Then, delete all trades for this user
        const tradesResult = await client.query(
            'DELETE FROM trades WHERE user_id = $1',
            [req.user.userId]
        );
        
        // Finally, delete the user account
        const userResult = await client.query(
            'DELETE FROM users WHERE id = $1 RETURNING email',
            [req.user.userId]
        );
        
        if (userResult.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'User not found' });
        }
        
        await client.query('COMMIT');
        
        console.log(`🗑️ Account deleted: ${userResult.rows[0].email} (${tradesResult.rowCount} trades removed)`);
        
        res.json({
            message: 'Account deleted successfully',
            email: userResult.rows[0].email,
            deletedTrades: tradesResult.rowCount
        });
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Account deletion error:', error);
        res.status(500).json({ error: 'Failed to delete account' });
    } finally {
        client.release();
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
        res.status(500).json({ error: 'Failed to fetch trade' });
    }
});

app.post('/api/trades', authMiddleware, async (req, res) => {
    try {
        const { symbol, type, quantity, entryPrice, entryDate, strategy, notes, stopLoss, takeProfit, commission } = req.body;

        const result = await pool.query(`
            INSERT INTO trades (
                user_id, symbol, type, quantity, entry_price, entry_date,
                strategy, notes, stop_loss, take_profit, commission, total_value
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *
        `, [
            req.user.userId, symbol.toUpperCase(), type, quantity, entryPrice, entryDate,
            strategy || 'Default', notes || '', stopLoss, takeProfit, commission || 0, quantity * entryPrice
        ]);

        res.status(201).json({ message: 'Trade created successfully', trade: result.rows[0] });

    } catch (error) {
        res.status(500).json({ error: 'Failed to create trade' });
    }
});

app.patch('/api/trades/:id/comments', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            'UPDATE trades SET comments = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND user_id = $3 RETURNING *',
            [req.body.comments, req.params.id, req.user.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Trade not found' });
        }

        res.json({ message: 'Comments updated successfully', trade: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update comments' });
    }
});

// Attachments
app.get('/api/trades/:id/attachments', authMiddleware, async (req, res) => {
    try {
        const trade = await pool.query('SELECT id FROM trades WHERE id = $1 AND user_id = $2', [req.params.id, req.user.userId]);
        if (trade.rows.length === 0) {
            return res.status(404).json({ error: 'Trade not found' });
        }

        const result = await pool.query('SELECT * FROM trade_attachments WHERE trade_id = $1', [req.params.id]);
        const attachments = result.rows.map(att => ({
            id: att.id,
            fileName: att.file_name,
            filePath: `data:${att.mime_type};base64,${att.file_data}`,
            fileSize: att.file_size,
            mimeType: att.mime_type,
            description: att.description,
            createdAt: att.created_at
        }));

        res.json({ attachments });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch attachments' });
    }
});

app.post('/api/trades/:id/upload', authMiddleware, upload.single('screenshot'), async (req, res) => {
    try {
        const trade = await pool.query('SELECT id FROM trades WHERE id = $1 AND user_id = $2', [req.params.id, req.user.userId]);
        if (trade.rows.length === 0) {
            return res.status(404).json({ error: 'Trade not found' });
        }

        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const result = await pool.query(`
            INSERT INTO trade_attachments (trade_id, file_name, file_data, file_size, mime_type, description)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, file_name, file_size, mime_type, description, created_at
        `, [
            req.params.id,
            req.file.originalname,
            req.file.buffer.toString('base64'),
            req.file.size,
            req.file.mimetype,
            req.body.description || 'Trading screenshot'
        ]);

        const attachment = result.rows[0];
        res.json({
            message: 'Screenshot uploaded successfully',
            attachment: {
                id: attachment.id,
                fileName: attachment.file_name,
                filePath: `data:${attachment.mime_type};base64,${req.file.buffer.toString('base64')}`,
                fileSize: attachment.file_size,
                mimeType: attachment.mime_type,
                description: attachment.description,
                createdAt: attachment.created_at
            }
        });

    } catch (error) {
        res.status(500).json({ error: 'Failed to upload screenshot' });
    }
});

app.delete('/api/trades/:id/attachments/:attachmentId', authMiddleware, async (req, res) => {
    try {
        const trade = await pool.query('SELECT id FROM trades WHERE id = $1 AND user_id = $2', [req.params.id, req.user.userId]);
        if (trade.rows.length === 0) {
            return res.status(404).json({ error: 'Trade not found' });
        }

        const result = await pool.query(
            'DELETE FROM trade_attachments WHERE id = $1 AND trade_id = $2 RETURNING file_name',
            [req.params.attachmentId, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Attachment not found' });
        }

        res.json({ message: 'Attachment deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete attachment' });
    }
});

app.delete('/api/trades/all', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query('DELETE FROM trades WHERE user_id = $1', [req.user.userId]);
        res.json({ message: 'All trades cleared successfully', deletedCount: result.rowCount });
    } catch (error) {
        res.status(500).json({ error: 'Failed to clear trades' });
    }
});

// Analytics
app.get('/api/analytics/dashboard', authMiddleware, async (req, res) => {
    try {
        const tradesResult = await pool.query('SELECT * FROM trades WHERE user_id = $1', [req.user.userId]);
        const trades = tradesResult.rows;
        const closedTrades = trades.filter(t => t.status === 'CLOSED');
        
        const totalPnL = closedTrades.reduce((sum, t) => sum + parseFloat(t.pnl), 0);
        const winningTrades = closedTrades.filter(t => parseFloat(t.pnl) > 0);
        const winRate = closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0;

        res.json({
            overview: {
                totalTrades: closedTrades.length,
                totalPnL: totalPnL,
                winRate: winRate,
                profitFactor: 1.0
            },
            recentTrades: closedTrades.slice(-5),
            openTrades: trades.filter(t => t.status === 'OPEN')
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
});

// Start server
app.listen(PORT, async () => {
    console.log(`🚀 Trading Journal API running on port ${PORT}`);
    await initializeDatabase();
});

module.exports = app;