// Embedded HTTP server for Electron app
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Data persistence paths
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const TRADES_FILE = path.join(DATA_DIR, 'trades.json');
const ATTACHMENTS_FILE = path.join(DATA_DIR, 'attachments.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}

// Persistent storage with automatic save/load
let users = new Map();
let trades = new Map();
let currentUserId = null;
let tradeAttachments = new Map();

// Load data from disk
function loadData() {
    try {
        // Load users
        if (fs.existsSync(USERS_FILE)) {
            const usersData = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
            users = new Map(usersData);
            console.log(`📁 Loaded ${users.size} users from disk`);
        }
        
        // Load trades
        if (fs.existsSync(TRADES_FILE)) {
            const tradesData = JSON.parse(fs.readFileSync(TRADES_FILE, 'utf8'));
            trades = new Map(tradesData);
            console.log(`📊 Loaded ${trades.size} trades from disk`);
        }
        
        // Load attachments
        if (fs.existsSync(ATTACHMENTS_FILE)) {
            const attachmentsData = JSON.parse(fs.readFileSync(ATTACHMENTS_FILE, 'utf8'));
            tradeAttachments = new Map(attachmentsData.map(([key, value]) => [key, value]));
            console.log(`📷 Loaded attachments for ${tradeAttachments.size} trades from disk`);
        }
        
    } catch (error) {
        console.error('❌ Error loading data:', error.message);
        console.log('🔄 Starting with fresh data...');
    }
}

// Save data to disk
function saveData() {
    try {
        // Save users
        fs.writeFileSync(USERS_FILE, JSON.stringify(Array.from(users.entries()), null, 2));
        
        // Save trades
        fs.writeFileSync(TRADES_FILE, JSON.stringify(Array.from(trades.entries()), null, 2));
        
        // Save attachments
        fs.writeFileSync(ATTACHMENTS_FILE, JSON.stringify(Array.from(tradeAttachments.entries()), null, 2));
        
        console.log('💾 Data saved to disk');
    } catch (error) {
        console.error('❌ Error saving data:', error.message);
    }
}

// Auto-save every 30 seconds
setInterval(saveData, 30000);

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Auth endpoints
app.post('/api/auth/register', (req, res) => {
    const { email, password, firstName, lastName } = req.body;
    
    if (users.has(email)) {
        return res.status(400).json({ 
            error: 'Account already exists',
            message: `An account with the email address "${email}" already exists. Please use a different email or try logging in instead.`
        });
    }
    
    const userId = Date.now().toString();
    const user = {
        id: userId,
        email,
        firstName,
        lastName,
        password // In a real app, hash this!
    };
    
    users.set(email, user);
    currentUserId = userId;
    saveData(); // Save after user registration
    
    // Generate a simple token
    const token = Buffer.from(JSON.stringify({ userId, email })).toString('base64');
    
    res.json({
        message: 'User registered successfully',
        token: token,
        user: { id: userId, email, firstName, lastName }
    });
});

app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    
    const user = users.get(email);
    if (!user) {
        return res.status(401).json({ 
            error: 'Email not found',
            message: 'No account found with this email address. Please check your email or create a new account.'
        });
    }
    
    if (user.password !== password) {
        return res.status(401).json({ 
            error: 'Incorrect password',
            message: 'The password you entered is incorrect. Please try again.'
        });
    }
    
    currentUserId = user.id;
    
    // Generate a simple token
    const token = Buffer.from(JSON.stringify({ userId: user.id, email })).toString('base64');
    
    res.json({
        message: 'Login successful',
        token: token,
        user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName }
    });
});

// Middleware to check auth
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided' });
    }
    
    try {
        const token = authHeader.split(' ')[1];
        const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
}

// Trades endpoints
app.get('/api/trades', authMiddleware, (req, res) => {
    const userTrades = Array.from(trades.values()).filter(trade => trade.userId === req.user.userId);
    res.json({ trades: userTrades, count: userTrades.length });
});

app.get('/api/trades/:id', authMiddleware, (req, res) => {
    const trade = trades.get(req.params.id);
    if (!trade || trade.userId !== req.user.userId) {
        return res.status(404).json({ error: 'Trade not found' });
    }
    res.json(trade);
});

app.post('/api/trades', authMiddleware, (req, res) => {
    const {
        symbol, type, quantity, entryPrice, entryDate,
        strategy, notes, stopLoss, takeProfit, commission
    } = req.body;
    
    const tradeId = Date.now().toString();
    const totalValue = quantity * entryPrice;
    
    const trade = {
        id: tradeId,
        userId: req.user.userId,
        symbol: symbol.toUpperCase(),
        type,
        quantity: parseFloat(quantity),
        entryPrice: parseFloat(entryPrice),
        entryDate: new Date(entryDate).toISOString(),
        exitPrice: null,
        exitDate: null,
        stopLoss: stopLoss ? parseFloat(stopLoss) : null,
        takeProfit: takeProfit ? parseFloat(takeProfit) : null,
        strategy: strategy || 'Default',
        notes: notes || '',
        commission: commission || 0,
        pnl: 0,
        status: 'OPEN',
        totalValue,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    trades.set(tradeId, trade);
    saveData(); // Save after trade creation
    res.status(201).json({ message: 'Trade created successfully', trade });
});

app.patch('/api/trades/:id/comments', authMiddleware, (req, res) => {
    const trade = trades.get(req.params.id);
    if (!trade || trade.userId !== req.user.userId) {
        return res.status(404).json({ error: 'Trade not found' });
    }
    
    trade.comments = req.body.comments;
    trade.updatedAt = new Date().toISOString();
    trades.set(req.params.id, trade);
    saveData(); // Save after comments update
    
    res.json({ message: 'Comments updated successfully', trade });
});

app.get('/api/trades/:id/attachments', authMiddleware, (req, res) => {
    const trade = trades.get(req.params.id);
    if (!trade || trade.userId !== req.user.userId) {
        return res.status(404).json({ error: 'Trade not found' });
    }
    
    const attachments = tradeAttachments.get(req.params.id) || [];
    res.json({ attachments });
});

// Add multer for file uploads
const multer = require('multer');

// Configure multer for memory storage (simple demo)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: function (req, file, cb) {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'), false);
        }
    }
});

// Upload endpoint
app.post('/api/trades/:id/upload', authMiddleware, upload.single('screenshot'), (req, res) => {
    const trade = trades.get(req.params.id);
    if (!trade || trade.userId !== req.user.userId) {
        return res.status(404).json({ error: 'Trade not found' });
    }
    
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    
    // Create attachment record with actual file data
    const attachmentId = Date.now().toString();
    const mockAttachment = {
        id: attachmentId,
        tradeId: req.params.id,
        fileName: req.file.originalname,
        filePath: `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`, // Store as base64 data URL
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        attachmentType: req.body.type || 'SCREENSHOT',
        description: req.body.description || 'Trading screenshot',
        createdAt: new Date().toISOString()
    };
    
    // Store attachment
    if (!tradeAttachments.has(req.params.id)) {
        tradeAttachments.set(req.params.id, []);
    }
    tradeAttachments.get(req.params.id).push(mockAttachment);
    saveData(); // Save after attachment upload
    
    console.log(`📷 Screenshot uploaded for trade ${req.params.id}: ${req.file.originalname} (${req.file.size} bytes)`);
    
    res.json({
        message: 'Screenshot uploaded successfully',
        attachment: mockAttachment
    });
});

// Delete attachment endpoint
app.delete('/api/trades/:id/attachments/:attachmentId', authMiddleware, (req, res) => {
    console.log(`🔍 DELETE request for trade ${req.params.id}, attachment ${req.params.attachmentId}`);
    
    const trade = trades.get(req.params.id);
    if (!trade || trade.userId !== req.user.userId) {
        console.log(`❌ Trade not found or unauthorized: ${req.params.id}`);
        return res.status(404).json({ error: 'Trade not found' });
    }
    
    // Find and remove attachment
    const attachments = tradeAttachments.get(req.params.id) || [];
    console.log(`📋 Current attachments for trade ${req.params.id}:`, attachments.map(a => ({ id: a.id, fileName: a.fileName })));
    
    const attachmentIndex = attachments.findIndex(att => att.id === req.params.attachmentId);
    
    if (attachmentIndex === -1) {
        console.log(`❌ Attachment not found: ${req.params.attachmentId}`);
        return res.status(404).json({ error: 'Attachment not found' });
    }
    
    // Remove the attachment from memory
    const removedAttachment = attachments.splice(attachmentIndex, 1)[0];
    tradeAttachments.set(req.params.id, attachments);
    saveData(); // Save after attachment deletion
    
    console.log(`🗑️ Attachment deleted for trade ${req.params.id}: ${removedAttachment.fileName}`);
    console.log(`📋 Remaining attachments:`, attachments.map(a => ({ id: a.id, fileName: a.fileName })));
    
    res.json({ 
        message: 'Attachment deleted successfully',
        deletedAttachment: {
            id: removedAttachment.id,
            fileName: removedAttachment.fileName
        }
    });
});

// Clear all trades for a user (useful for demo account)
app.delete('/api/trades/all', authMiddleware, (req, res) => {
    console.log(`🧹 Clearing all trades for user ${req.user.userId}`);
    
    // Find and delete all user trades
    const userTradeIds = [];
    for (const [tradeId, trade] of trades.entries()) {
        if (trade.userId === req.user.userId) {
            userTradeIds.push(tradeId);
        }
    }
    
    // Delete trades and their attachments
    userTradeIds.forEach(tradeId => {
        trades.delete(tradeId);
        tradeAttachments.delete(tradeId);
    });
    saveData(); // Save after clearing all trades
    
    console.log(`✨ Deleted ${userTradeIds.length} trades for user ${req.user.userId}`);
    
    res.json({
        message: 'All trades cleared successfully',
        deletedCount: userTradeIds.length
    });
});

// Delete account endpoint
app.delete('/api/auth/delete', authMiddleware, (req, res) => {
    console.log(`🗑️ Deleting account for user ${req.user.userId}`);
    
    // Get user email for display in response
    let userEmail = "unknown";
    let userId = req.user.userId;
    
    // Find user by userId
    for (const [email, user] of users.entries()) {
        if (user.id === userId) {
            userEmail = email;
            break;
        }
    }
    
    // 1. Delete all user's trade attachments
    const userTradeIds = [];
    for (const [tradeId, trade] of trades.entries()) {
        if (trade.userId === userId) {
            userTradeIds.push(tradeId);
        }
    }
    
    // Delete trades and their attachments
    userTradeIds.forEach(tradeId => {
        trades.delete(tradeId);
        tradeAttachments.delete(tradeId);
    });
    
    // 2. Delete the user account
    users.delete(userEmail);
    
    // 3. Save changes
    saveData();
    
    console.log(`⚠️ Account deleted for ${userEmail} with ${userTradeIds.length} trades`);
    
    res.json({
        message: 'Account deleted successfully',
        email: userEmail,
        deletedTrades: userTradeIds.length
    });
});

// Analytics endpoint
app.get('/api/analytics/dashboard', authMiddleware, (req, res) => {
    const userTrades = Array.from(trades.values()).filter(trade => trade.userId === req.user.userId);
    const closedTrades = userTrades.filter(trade => trade.status === 'CLOSED');
    
    const totalPnL = closedTrades.reduce((sum, trade) => sum + trade.pnl, 0);
    const winningTrades = closedTrades.filter(trade => trade.pnl > 0);
    const winRate = closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0;
    
    const overview = {
        totalTrades: closedTrades.length,
        totalPnL: totalPnL,
        winRate: winRate,
        profitFactor: 1.0
    };
    
    res.json({
        overview,
        recentTrades: closedTrades.slice(-5),
        openTrades: userTrades.filter(trade => trade.status === 'OPEN')
    });
});

// Initialize demo data only if no users exist
function initializeDemoData() {
    if (users.size === 0) {
        // Create demo user only if no users exist
        const demoUser = {
            id: 'demo-user-123',
            email: 'demo@trader.com',
            firstName: 'Demo',
            lastName: 'Trader',
            password: 'demo123'
        };
        users.set('demo@trader.com', demoUser);
        console.log('🎯 Demo user created (empty account for clean start)');
        saveData(); // Save the demo user
    } else {
        console.log(`📁 Found existing data: ${users.size} users, ${trades.size} trades`);
    }
}

// Start server function
function startEmbeddedServer(port = 3001) {
    return new Promise((resolve, reject) => {
        // Load existing data first
        loadData();
        
        const server = app.listen(port, 'localhost', (err) => {
            if (err) {
                reject(err);
            } else {
                console.log(`🚀 Embedded server running on http://localhost:${port}`);
                initializeDemoData();
                resolve(server);
            }
        });
        
        // Save data when the server shuts down
        process.on('SIGINT', () => {
            console.log('\n💾 Saving data before shutdown...');
            saveData();
            process.exit(0);
        });
    });
}

module.exports = { startEmbeddedServer };