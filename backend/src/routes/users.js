const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const router = express.Router();

// Mock user storage (replace with database)
let users = [];

// Get current user profile
router.get('/profile', auth, (req, res) => {
  try {
    const user = users.find(u => u.id === req.user.userId && u.isActive);
    
    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        message: 'User profile does not exist'
      });
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
        settings: user.settings || {
          startingBalance: 10000,
          defaultStrategy: 'Default',
          riskPerTrade: 2,
          currency: 'USD',
          timezone: 'UTC'
        }
      }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to retrieve user profile'
    });
  }
});

// Update user profile
router.put('/profile', auth, [
  body('firstName').optional().isLength({ min: 1 }).trim(),
  body('lastName').optional().isLength({ min: 1 }).trim(),
  body('email').optional().isEmail().normalizeEmail()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const userIndex = users.findIndex(u => u.id === req.user.userId && u.isActive);
    
    if (userIndex === -1) {
      return res.status(404).json({
        error: 'User not found',
        message: 'User profile does not exist'
      });
    }

    // Check if email is already taken by another user
    if (req.body.email) {
      const existingUser = users.find(u => 
        u.email === req.body.email && u.id !== req.user.userId && u.isActive
      );
      
      if (existingUser) {
        return res.status(409).json({
          error: 'Email already taken',
          message: 'Another user is already using this email address'
        });
      }
    }

    // Update user data
    const updatedUser = {
      ...users[userIndex],
      ...req.body,
      updatedAt: new Date().toISOString()
    };

    users[userIndex] = updatedUser;

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update user profile'
    });
  }
});

// Update user settings
router.put('/settings', auth, [
  body('startingBalance').optional().isNumeric({ min: 0 }),
  body('defaultStrategy').optional().isLength({ min: 1 }).trim(),
  body('riskPerTrade').optional().isNumeric({ min: 0, max: 100 }),
  body('currency').optional().isIn(['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY']),
  body('timezone').optional().isLength({ min: 1 }).trim()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const userIndex = users.findIndex(u => u.id === req.user.userId && u.isActive);
    
    if (userIndex === -1) {
      return res.status(404).json({
        error: 'User not found',
        message: 'User profile does not exist'
      });
    }

    const currentSettings = users[userIndex].settings || {};
    const newSettings = {
      ...currentSettings,
      ...req.body
    };

    users[userIndex] = {
      ...users[userIndex],
      settings: newSettings,
      updatedAt: new Date().toISOString()
    };

    res.json({
      message: 'Settings updated successfully',
      settings: newSettings
    });

  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update user settings'
    });
  }
});

// Change password
router.put('/password', auth, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 6 }),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.newPassword) {
      throw new Error('Password confirmation does not match');
    }
    return true;
  })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const userIndex = users.findIndex(u => u.id === req.user.userId && u.isActive);
    
    if (userIndex === -1) {
      return res.status(404).json({
        error: 'User not found',
        message: 'User profile does not exist'
      });
    }

    const user = users[userIndex];
    const { currentPassword, newPassword } = req.body;

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Invalid password',
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const saltRounds = 12;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    users[userIndex] = {
      ...user,
      password: hashedNewPassword,
      updatedAt: new Date().toISOString()
    };

    res.json({
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to change password'
    });
  }
});

// Delete user account
router.delete('/account', auth, [
  body('password').notEmpty(),
  body('confirmation').equals('DELETE_ACCOUNT')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const userIndex = users.findIndex(u => u.id === req.user.userId && u.isActive);
    
    if (userIndex === -1) {
      return res.status(404).json({
        error: 'User not found',
        message: 'User profile does not exist'
      });
    }

    const user = users[userIndex];
    const { password } = req.body;

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Invalid password',
        message: 'Password is incorrect'
      });
    }

    // Soft delete - mark as inactive
    users[userIndex] = {
      ...user,
      isActive: false,
      deletedAt: new Date().toISOString()
    };

    res.json({
      message: 'Account deleted successfully',
      note: 'All your data has been marked for deletion'
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete account'
    });
  }
});

module.exports = router;