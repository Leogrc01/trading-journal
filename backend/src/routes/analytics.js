const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Shared trades data store
const sharedData = require('../utils/sharedData');

// Helper function to get user trades
const getUserTrades = (userId) => {
  const trades = sharedData.getAllTrades();
  return trades.filter(trade => trade.userId === userId && trade.status === 'CLOSED');
};

// Helper function to get all user trades (including open)
const getAllUserTrades = (userId) => {
  const trades = sharedData.getAllTrades();
  return trades.filter(trade => trade.userId === userId);
};

// Calculate basic performance metrics
const calculateBasicMetrics = (userTrades) => {
  if (userTrades.length === 0) {
    return {
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      winRate: 0,
      totalPnL: 0,
      averageWin: 0,
      averageLoss: 0,
      largestWin: 0,
      largestLoss: 0,
      profitFactor: 0
    };
  }

  const totalTrades = userTrades.length;
  const winningTrades = userTrades.filter(trade => trade.pnl > 0);
  const losingTrades = userTrades.filter(trade => trade.pnl < 0);
  
  const totalPnL = userTrades.reduce((sum, trade) => sum + trade.pnl, 0);
  const totalWins = winningTrades.reduce((sum, trade) => sum + trade.pnl, 0);
  const totalLosses = Math.abs(losingTrades.reduce((sum, trade) => sum + trade.pnl, 0));
  
  const averageWin = winningTrades.length > 0 ? totalWins / winningTrades.length : 0;
  const averageLoss = losingTrades.length > 0 ? totalLosses / losingTrades.length : 0;
  
  const largestWin = winningTrades.length > 0 ? Math.max(...winningTrades.map(t => t.pnl)) : 0;
  const largestLoss = losingTrades.length > 0 ? Math.min(...losingTrades.map(t => t.pnl)) : 0;
  
  const profitFactor = totalLosses > 0 ? totalWins / totalLosses : totalWins > 0 ? Infinity : 0;

  return {
    totalTrades,
    winningTrades: winningTrades.length,
    losingTrades: losingTrades.length,
    winRate: totalTrades > 0 ? (winningTrades.length / totalTrades) * 100 : 0,
    totalPnL,
    averageWin,
    averageLoss,
    largestWin,
    largestLoss,
    profitFactor
  };
};

// Calculate risk metrics
const calculateRiskMetrics = (userTrades) => {
  if (userTrades.length === 0) {
    return {
      maxDrawdown: 0,
      maxDrawdownPercent: 0,
      sharpeRatio: 0,
      averageRiskReward: 0,
      consecutiveWins: 0,
      consecutiveLosses: 0
    };
  }

  // Calculate drawdown
  let runningPnL = 0;
  let peak = 0;
  let maxDrawdown = 0;
  let maxDrawdownPercent = 0;
  
  const sortedTrades = [...userTrades].sort((a, b) => new Date(a.exitDate) - new Date(b.exitDate));
  
  sortedTrades.forEach(trade => {
    runningPnL += trade.pnl;
    if (runningPnL > peak) {
      peak = runningPnL;
    }
    const currentDrawdown = peak - runningPnL;
    if (currentDrawdown > maxDrawdown) {
      maxDrawdown = currentDrawdown;
      maxDrawdownPercent = peak > 0 ? (currentDrawdown / peak) * 100 : 0;
    }
  });

  // Calculate consecutive streaks
  let currentWinStreak = 0;
  let currentLossStreak = 0;
  let maxWinStreak = 0;
  let maxLossStreak = 0;
  
  sortedTrades.forEach(trade => {
    if (trade.pnl > 0) {
      currentWinStreak++;
      currentLossStreak = 0;
      maxWinStreak = Math.max(maxWinStreak, currentWinStreak);
    } else {
      currentLossStreak++;
      currentWinStreak = 0;
      maxLossStreak = Math.max(maxLossStreak, currentLossStreak);
    }
  });

  // Calculate average risk-reward ratio
  const riskRewardRatios = userTrades
    .filter(trade => trade.stopLoss && trade.takeProfit)
    .map(trade => {
      const risk = Math.abs(trade.entryPrice - trade.stopLoss);
      const reward = Math.abs(trade.takeProfit - trade.entryPrice);
      return reward / risk;
    });
  
  const averageRiskReward = riskRewardRatios.length > 0 
    ? riskRewardRatios.reduce((sum, ratio) => sum + ratio, 0) / riskRewardRatios.length 
    : 0;

  return {
    maxDrawdown,
    maxDrawdownPercent,
    sharpeRatio: 0, // Would need risk-free rate and time period data
    averageRiskReward,
    consecutiveWins: maxWinStreak,
    consecutiveLosses: maxLossStreak
  };
};

// Get dashboard overview
router.get('/dashboard', auth, (req, res) => {
  try {
    const userTrades = getUserTrades(req.user.userId);
    const basicMetrics = calculateBasicMetrics(userTrades);
    const riskMetrics = calculateRiskMetrics(userTrades);

    // Recent trades (last 10)
    const recentTrades = [...userTrades]
      .sort((a, b) => new Date(b.exitDate) - new Date(a.exitDate))
      .slice(0, 10);

    res.json({
      overview: {
        ...basicMetrics,
        ...riskMetrics
      },
      recentTrades,
      lastUpdated: new Date().toISOString()
    });

  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to calculate dashboard analytics'
    });
  }
});

// Get performance by time period
router.get('/performance', auth, (req, res) => {
  try {
    const { period = 'monthly', year = new Date().getFullYear() } = req.query;
    const userTrades = getUserTrades(req.user.userId);

    let performanceData = [];
    
    if (period === 'monthly') {
      // Group trades by month
      const monthlyData = {};
      
      userTrades.forEach(trade => {
        const date = new Date(trade.exitDate);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = {
            period: monthKey,
            trades: [],
            pnl: 0,
            winCount: 0,
            lossCount: 0
          };
        }
        
        monthlyData[monthKey].trades.push(trade);
        monthlyData[monthKey].pnl += trade.pnl;
        
        if (trade.pnl > 0) {
          monthlyData[monthKey].winCount++;
        } else {
          monthlyData[monthKey].lossCount++;
        }
      });

      performanceData = Object.values(monthlyData).map(month => ({
        ...month,
        winRate: month.trades.length > 0 ? (month.winCount / month.trades.length) * 100 : 0,
        tradeCount: month.trades.length
      }));
    }

    res.json({
      period,
      year: parseInt(year),
      data: performanceData,
      totalTrades: userTrades.length,
      totalPnL: userTrades.reduce((sum, trade) => sum + trade.pnl, 0)
    });

  } catch (error) {
    console.error('Performance analytics error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to calculate performance analytics'
    });
  }
});

// Get strategy analysis
router.get('/strategies', auth, (req, res) => {
  try {
    const userTrades = getUserTrades(req.user.userId);
    
    // Group trades by strategy
    const strategyData = {};
    
    userTrades.forEach(trade => {
      const strategy = trade.strategy || 'Default';
      
      if (!strategyData[strategy]) {
        strategyData[strategy] = {
          name: strategy,
          trades: [],
          totalPnL: 0,
          winCount: 0,
          lossCount: 0
        };
      }
      
      strategyData[strategy].trades.push(trade);
      strategyData[strategy].totalPnL += trade.pnl;
      
      if (trade.pnl > 0) {
        strategyData[strategy].winCount++;
      } else {
        strategyData[strategy].lossCount++;
      }
    });

    const strategies = Object.values(strategyData).map(strategy => {
      const metrics = calculateBasicMetrics(strategy.trades);
      return {
        name: strategy.name,
        ...metrics
      };
    });

    res.json({
      strategies,
      totalStrategies: strategies.length
    });

  } catch (error) {
    console.error('Strategy analytics error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to calculate strategy analytics'
    });
  }
});

// Get symbol/asset analysis
router.get('/symbols', auth, (req, res) => {
  try {
    const userTrades = getUserTrades(req.user.userId);
    
    // Group trades by symbol
    const symbolData = {};
    
    userTrades.forEach(trade => {
      const symbol = trade.symbol;
      
      if (!symbolData[symbol]) {
        symbolData[symbol] = {
          symbol,
          trades: [],
          totalPnL: 0,
          totalVolume: 0
        };
      }
      
      symbolData[symbol].trades.push(trade);
      symbolData[symbol].totalPnL += trade.pnl;
      symbolData[symbol].totalVolume += trade.totalValue;
    });

    const symbols = Object.values(symbolData).map(symbolInfo => {
      const metrics = calculateBasicMetrics(symbolInfo.trades);
      return {
        symbol: symbolInfo.symbol,
        totalVolume: symbolInfo.totalVolume,
        ...metrics
      };
    }).sort((a, b) => b.totalPnL - a.totalPnL);

    res.json({
      symbols,
      totalSymbols: symbols.length
    });

  } catch (error) {
    console.error('Symbol analytics error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to calculate symbol analytics'
    });
  }
});

// Get equity curve data
router.get('/equity-curve', auth, (req, res) => {
  try {
    const userTrades = getUserTrades(req.user.userId);
    
    if (userTrades.length === 0) {
      return res.json({
        equityCurve: [],
        totalReturn: 0,
        startingBalance: 10000 // Default starting balance
      });
    }

    const startingBalance = 10000; // This should come from user settings
    const sortedTrades = [...userTrades].sort((a, b) => new Date(a.exitDate) - new Date(b.exitDate));
    
    let runningBalance = startingBalance;
    const equityCurve = [{
      date: sortedTrades[0].exitDate,
      balance: startingBalance,
      pnl: 0
    }];

    sortedTrades.forEach(trade => {
      runningBalance += trade.pnl;
      equityCurve.push({
        date: trade.exitDate,
        balance: runningBalance,
        pnl: trade.pnl,
        symbol: trade.symbol,
        tradeId: trade.id
      });
    });

    const totalReturn = ((runningBalance - startingBalance) / startingBalance) * 100;

    res.json({
      equityCurve,
      totalReturn,
      startingBalance,
      currentBalance: runningBalance,
      totalTrades: userTrades.length
    });

  } catch (error) {
    console.error('Equity curve error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to calculate equity curve'
    });
  }
});

module.exports = router;