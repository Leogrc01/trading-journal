// Shared data store for the trading journal application
// This allows different modules to access the same data in memory

let trades = [];

const sharedData = {
  // Trades management
  getAllTrades: () => {
    return [...trades]; // Return a copy to prevent direct mutation
  },
  
  addTrade: (trade) => {
    trades.push(trade);
    return trade;
  },
  
  updateTrade: (tradeId, updatedTrade) => {
    const index = trades.findIndex(t => t.id === tradeId);
    if (index !== -1) {
      trades[index] = { ...trades[index], ...updatedTrade };
      return trades[index];
    }
    return null;
  },
  
  deleteTrade: (tradeId) => {
    const index = trades.findIndex(t => t.id === tradeId);
    if (index !== -1) {
      return trades.splice(index, 1)[0];
    }
    return null;
  },
  
  getTradeById: (tradeId) => {
    return trades.find(t => t.id === tradeId) || null;
  },
  
  getUserTrades: (userId) => {
    return trades.filter(t => t.userId === userId);
  },
  
  // Clear all data (useful for testing)
  clearAllData: () => {
    trades = [];
  },
  
  // Get statistics
  getTradesCount: () => trades.length,
  
  // Initialize with sample data (for testing)
  initializeSampleData: () => {
    trades = [
      {
        id: "sample-trade-1",
        userId: "sample-user",
        symbol: "AAPL",
        type: "BUY",
        quantity: 100,
        entryPrice: 150.00,
        exitPrice: 155.50,
        entryDate: "2025-09-20T10:00:00.000Z",
        exitDate: "2025-09-20T15:30:00.000Z",
        pnl: 550,
        status: "CLOSED",
        totalValue: 15000,
        strategy: "Default",
        notes: "",
        commission: 0,
        stopLoss: null,
        takeProfit: null,
        createdAt: "2025-09-20T10:00:00.000Z",
        updatedAt: "2025-09-20T15:30:00.000Z"
      }
    ];
  }
};

module.exports = sharedData;