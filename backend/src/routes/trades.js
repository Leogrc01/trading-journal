const express = require('express');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const auth = require('../middleware/auth');
const router = express.Router();

// Use shared data store
const sharedData = require('../utils/sharedData');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async function (req, file, cb) {
    const uploadsDir = path.join(__dirname, '../../uploads/trades');
    try {
      await fs.mkdir(uploadsDir, { recursive: true });
    } catch (error) {
      console.error('Error creating upload directory:', error);
    }
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    // Create unique filename: tradeId_timestamp_originalname
    const uniqueName = `${req.params.id || 'temp'}_${Date.now()}_${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    // Allow images only
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Get all trades for authenticated user
router.get('/', auth, (req, res) => {
  try {
    const userTrades = sharedData.getUserTrades(req.user.userId);
    
    // Optional filtering
    const { symbol, strategy, dateFrom, dateTo, status } = req.query;
    let filteredTrades = [...userTrades];

    if (symbol) {
      filteredTrades = filteredTrades.filter(trade => 
        trade.symbol.toLowerCase().includes(symbol.toLowerCase())
      );
    }

    if (strategy) {
      filteredTrades = filteredTrades.filter(trade => trade.strategy === strategy);
    }

    if (dateFrom) {
      filteredTrades = filteredTrades.filter(trade => 
        new Date(trade.entryDate) >= new Date(dateFrom)
      );
    }

    if (dateTo) {
      filteredTrades = filteredTrades.filter(trade => 
        new Date(trade.entryDate) <= new Date(dateTo)
      );
    }

    if (status) {
      filteredTrades = filteredTrades.filter(trade => trade.status === status);
    }

    res.json({
      trades: filteredTrades,
      count: filteredTrades.length,
      totalCount: userTrades.length
    });

  } catch (error) {
    console.error('Get trades error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to retrieve trades'
    });
  }
});

// Get single trade by ID
router.get('/:id', auth, (req, res) => {
  try {
    const trade = sharedData.getTradeById(req.params.id);
    
    if (trade && trade.userId !== req.user.userId) {
      return res.status(404).json({
        error: 'Trade not found',
        message: 'Trade does not exist or access denied'
      });
    }

    if (!trade) {
      return res.status(404).json({
        error: 'Trade not found',
        message: 'Trade does not exist or access denied'
      });
    }

    res.json(trade);

  } catch (error) {
    console.error('Get trade error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to retrieve trade'
    });
  }
});

// Create new trade
router.post('/', auth, [
  body('symbol').isLength({ min: 1 }).trim(),
  body('type').isIn(['BUY', 'SELL']),
  body('quantity').isNumeric({ min: 0 }),
  body('entryPrice').isNumeric({ min: 0 }),
  body('entryDate').isISO8601().toDate(),
  body('riskPercentage').optional().isNumeric({ min: 0.25, max: 10 }),
  body('strategy').optional().isLength({ min: 1 }).trim(),
  body('notes').optional().isLength({ max: 1000 }).trim()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const {
      symbol,
      type,
      quantity,
      entryPrice,
      entryDate,
      exitPrice,
      exitDate,
      stopLoss,
      takeProfit,
      riskPercentage,
      strategy,
      notes,
      commission
    } = req.body;

    // Calculate initial values
    const totalValue = quantity * entryPrice;
    const commissionCost = commission || 0;
    
    let pnl = 0;
    let status = 'OPEN';
    
    if (exitPrice && exitDate) {
      const exitValue = quantity * exitPrice;
      pnl = type === 'BUY' 
        ? (exitValue - totalValue - commissionCost)
        : (totalValue - exitValue - commissionCost);
      status = 'CLOSED';
    }

    const newTrade = {
      id: Date.now().toString(),
      userId: req.user.userId,
      symbol: symbol.toUpperCase(),
      type,
      quantity: parseFloat(quantity),
      entryPrice: parseFloat(entryPrice),
      entryDate: new Date(entryDate).toISOString(),
      exitPrice: exitPrice ? parseFloat(exitPrice) : null,
      exitDate: exitDate ? new Date(exitDate).toISOString() : null,
      stopLoss: stopLoss ? parseFloat(stopLoss) : null,
      takeProfit: takeProfit ? parseFloat(takeProfit) : null,
      riskPercentage: riskPercentage ? parseFloat(riskPercentage) : null,
      strategy: strategy || 'Default',
      notes: notes || '',
      commission: commissionCost,
      pnl,
      status,
      totalValue,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    sharedData.addTrade(newTrade);

    res.status(201).json({
      message: 'Trade created successfully',
      trade: newTrade
    });

  } catch (error) {
    console.error('Create trade error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to create trade'
    });
  }
});

// Update trade
router.put('/:id', auth, [
  body('symbol').optional().isLength({ min: 1 }).trim(),
  body('type').optional().isIn(['BUY', 'SELL']),
  body('quantity').optional().isNumeric({ min: 0 }),
  body('entryPrice').optional().isNumeric({ min: 0 }),
  body('entryDate').optional().isISO8601().toDate(),
  body('riskPercentage').optional().isNumeric({ min: 0.25, max: 10 }),
  body('strategy').optional().isLength({ min: 1 }).trim(),
  body('notes').optional().isLength({ max: 1000 }).trim()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const existingTrade = sharedData.getTradeById(req.params.id);
    
    if (!existingTrade || existingTrade.userId !== req.user.userId) {
      return res.status(404).json({
        error: 'Trade not found',
        message: 'Trade does not exist or access denied'
      });
    }
    const updatedTrade = { ...existingTrade, ...req.body };
    
    // Recalculate PnL if prices changed
    if (req.body.exitPrice || req.body.entryPrice || req.body.quantity) {
      const totalValue = updatedTrade.quantity * updatedTrade.entryPrice;
      updatedTrade.totalValue = totalValue;
      
      if (updatedTrade.exitPrice) {
        const exitValue = updatedTrade.quantity * updatedTrade.exitPrice;
        updatedTrade.pnl = updatedTrade.type === 'BUY' 
          ? (exitValue - totalValue - (updatedTrade.commission || 0))
          : (totalValue - exitValue - (updatedTrade.commission || 0));
        updatedTrade.status = 'CLOSED';
      }
    }

    updatedTrade.updatedAt = new Date().toISOString();
    const savedTrade = sharedData.updateTrade(req.params.id, updatedTrade);

    res.json({
      message: 'Trade updated successfully',
      trade: savedTrade
    });

  } catch (error) {
    console.error('Update trade error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update trade'
    });
  }
});

// Close trade
router.patch('/:id/close', auth, [
  body('exitPrice').isNumeric({ min: 0 }),
  body('exitDate').optional().isISO8601().toDate()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const trade = sharedData.getTradeById(req.params.id);
    
    if (!trade || trade.userId !== req.user.userId) {
      return res.status(404).json({
        error: 'Trade not found',
        message: 'Trade does not exist or access denied'
      });
    }
    const { exitPrice, exitDate } = req.body;

    // Calculate PnL
    const exitValue = trade.quantity * parseFloat(exitPrice);
    const pnl = trade.type === 'BUY' 
      ? (exitValue - trade.totalValue - (trade.commission || 0))
      : (trade.totalValue - exitValue - (trade.commission || 0));

    const updatedTrade = {
      ...trade,
      exitPrice: parseFloat(exitPrice),
      exitDate: exitDate ? new Date(exitDate).toISOString() : new Date().toISOString(),
      pnl,
      status: 'CLOSED',
      updatedAt: new Date().toISOString()
    };
    
    const savedTrade = sharedData.updateTrade(req.params.id, updatedTrade);

    res.json({
      message: 'Trade closed successfully',
      trade: savedTrade
    });

  } catch (error) {
    console.error('Close trade error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to close trade'
    });
  }
});

// Upload screenshot for trade
router.post('/:id/upload', auth, upload.single('screenshot'), async (req, res) => {
  try {
    const trade = sharedData.getTradeById(req.params.id);
    
    if (!trade || trade.userId !== req.user.userId) {
      return res.status(404).json({
        error: 'Trade not found',
        message: 'Trade does not exist or access denied'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded',
        message: 'Please select an image file to upload'
      });
    }

    // Create attachment record
    const attachment = {
      id: Date.now().toString(),
      tradeId: req.params.id,
      fileName: req.file.originalname,
      filePath: `/uploads/trades/${req.file.filename}`,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      attachmentType: req.body.type || 'SCREENSHOT',
      description: req.body.description || '',
      createdAt: new Date().toISOString()
    };

    // Store attachment in shared data (in real app, this would go to database)
    if (!sharedData.tradeAttachments) {
      sharedData.tradeAttachments = new Map();
    }
    
    if (!sharedData.tradeAttachments.has(req.params.id)) {
      sharedData.tradeAttachments.set(req.params.id, []);
    }
    
    sharedData.tradeAttachments.get(req.params.id).push(attachment);

    res.json({
      message: 'Screenshot uploaded successfully',
      attachment: attachment
    });

  } catch (error) {
    console.error('Upload screenshot error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to upload screenshot'
    });
  }
});

// Get trade attachments
router.get('/:id/attachments', auth, (req, res) => {
  try {
    const trade = sharedData.getTradeById(req.params.id);
    
    if (!trade || trade.userId !== req.user.userId) {
      return res.status(404).json({
        error: 'Trade not found',
        message: 'Trade does not exist or access denied'
      });
    }

    const attachments = sharedData.tradeAttachments?.get(req.params.id) || [];
    
    res.json({
      attachments: attachments
    });

  } catch (error) {
    console.error('Get attachments error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to retrieve attachments'
    });
  }
});

// Update trade comments
router.patch('/:id/comments', auth, [
  body('comments').isLength({ max: 5000 }).trim()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const trade = sharedData.getTradeById(req.params.id);
    
    if (!trade || trade.userId !== req.user.userId) {
      return res.status(404).json({
        error: 'Trade not found',
        message: 'Trade does not exist or access denied'
      });
    }

    const updatedTrade = {
      ...trade,
      comments: req.body.comments,
      updatedAt: new Date().toISOString()
    };
    
    const savedTrade = sharedData.updateTrade(req.params.id, updatedTrade);

    res.json({
      message: 'Comments updated successfully',
      trade: savedTrade
    });

  } catch (error) {
    console.error('Update comments error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update comments'
    });
  }
});

// Delete attachment
router.delete('/:id/attachments/:attachmentId', auth, async (req, res) => {
  try {
    const trade = sharedData.getTradeById(req.params.id);
    
    if (!trade || trade.userId !== req.user.userId) {
      return res.status(404).json({
        error: 'Trade not found',
        message: 'Trade does not exist or access denied'
      });
    }

    const attachments = sharedData.tradeAttachments?.get(req.params.id) || [];
    const attachmentIndex = attachments.findIndex(att => att.id === req.params.attachmentId);
    
    if (attachmentIndex === -1) {
      return res.status(404).json({
        error: 'Attachment not found',
        message: 'Attachment does not exist'
      });
    }

    const attachment = attachments[attachmentIndex];
    
    // Delete file from disk
    try {
      const filePath = path.join(__dirname, '../../', attachment.filePath);
      await fs.unlink(filePath);
    } catch (fileError) {
      console.error('Error deleting file:', fileError);
    }
    
    // Remove from attachments array
    attachments.splice(attachmentIndex, 1);
    
    res.json({
      message: 'Attachment deleted successfully'
    });

  } catch (error) {
    console.error('Delete attachment error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete attachment'
    });
  }
});

// Delete trade
router.delete('/:id', auth, (req, res) => {
  try {
    const trade = sharedData.getTradeById(req.params.id);
    
    if (!trade || trade.userId !== req.user.userId) {
      return res.status(404).json({
        error: 'Trade not found',
        message: 'Trade does not exist or access denied'
      });
    }

    sharedData.deleteTrade(req.params.id);

    res.json({
      message: 'Trade deleted successfully'
    });

  } catch (error) {
    console.error('Delete trade error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete trade'
    });
  }
});

module.exports = router;
