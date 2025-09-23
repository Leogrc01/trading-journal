// Enhanced trade details functionality for the simple HTML frontend

// Global variables
let currentTradeId = null;
let tradeAttachments = [];

// Add modal HTML to the page
function initializeTradeDetailsModal() {
    const modalHTML = `
    <div class="modal-overlay" id="tradeDetailsModal" style="display: none;">
        <div class="modal-content" style="max-width: 800px; width: 90vw;">
            <div class="modal-header">
                <h3 id="tradeModalTitle">Trade Details</h3>
                <button class="modal-close" onclick="closeTradeDetails()">×</button>
            </div>
            <div class="modal-body">
                <!-- Trade Overview -->
                <div id="tradeOverview" class="trade-overview"></div>
                
                <!-- Tabs -->
                <div class="tab-container">
                    <div class="tab-buttons">
                        <button class="tab-btn active" onclick="showTab('comments')">💬 Comments</button>
                        <button class="tab-btn" onclick="showTab('screenshots')" id="screenshotTab">📷 Screenshots (0)</button>
                    </div>
                    
                    <!-- Comments Tab -->
                    <div id="commentsTab" class="tab-content active">
                        <textarea 
                            id="tradeComments" 
                            placeholder="Add your analysis, thoughts, and lessons learned from this trade..."
                            style="width: 100%; height: 200px; margin-bottom: 15px; padding: 10px; border-radius: 8px; border: 1px solid #ddd; font-family: inherit;"
                        ></textarea>
                        <button onclick="saveTradeComments()" class="btn btn-primary">💾 Save Comments</button>
                    </div>
                    
                    <!-- Screenshots Tab -->
                    <div id="screenshotsTab" class="tab-content">
                        <div style="margin-bottom: 20px;">
                            <input type="file" id="screenshotInput" accept="image/*" style="display: none;" onchange="uploadScreenshot()">
                            <button onclick="document.getElementById('screenshotInput').click()" class="btn btn-secondary">
                                📤 Upload Screenshot
                            </button>
                        </div>
                        <div id="screenshotsContainer"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add CSS styles
    const styles = `
        .trade-overview {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 20px;
        }
        .trade-info-card {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            border: 1px solid #e9ecef;
        }
        .trade-info-card h4 {
            margin: 0 0 10px 0;
            color: #6c757d;
            font-size: 14px;
        }
        .tab-container {
            margin-top: 20px;
        }
        .tab-buttons {
            display: flex;
            border-bottom: 2px solid #e9ecef;
            margin-bottom: 20px;
        }
        .tab-btn {
            background: none;
            border: none;
            padding: 12px 20px;
            cursor: pointer;
            border-bottom: 2px solid transparent;
            font-weight: 500;
        }
        .tab-btn.active {
            border-bottom-color: #007bff;
            color: #007bff;
        }
        .tab-content {
            display: none;
        }
        .tab-content.active {
            display: block;
        }
        .screenshot-item {
            display: inline-block;
            margin: 10px;
            position: relative;
            border: 1px solid #ddd;
            border-radius: 8px;
            overflow: hidden;
        }
        .screenshot-item img {
            width: 200px;
            height: 150px;
            object-fit: cover;
        }
        .screenshot-delete {
            position: absolute;
            top: 5px;
            right: 5px;
            background: #dc3545;
            color: white;
            border: none;
            border-radius: 50%;
            width: 25px;
            height: 25px;
            cursor: pointer;
            font-size: 12px;
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
}

// Show trade details modal
async function showTradeDetails(tradeId) {
    currentTradeId = tradeId;
    
    try {
        // Find trade data from API
        const trade = await findTradeById(tradeId);
        
        // Update modal content
        document.getElementById('tradeModalTitle').textContent = `${trade.symbol} - ${trade.type} Trade`;
        
        // Update trade overview
        const overview = document.getElementById('tradeOverview');
        overview.innerHTML = `
            <div class="trade-info-card">
                <h4>Entry Details</h4>
                <p><strong>Price:</strong> $${trade.entryPrice}</p>
                <p><strong>Quantity:</strong> ${trade.quantity}</p>
                <p><strong>Date:</strong> ${new Date(trade.entryDate).toLocaleDateString()}</p>
            </div>
            <div class="trade-info-card">
                <h4>Performance</h4>
                <p><strong>P&L:</strong> <span style="color: ${trade.pnl >= 0 ? 'green' : 'red'}">$${trade.pnl.toFixed(2)}</span></p>
                <p><strong>Status:</strong> ${trade.status}</p>
                <p><strong>Strategy:</strong> ${trade.strategy || 'Default'}</p>
            </div>
        `;
        
        // Load existing comments
        document.getElementById('tradeComments').value = trade.comments || '';
        
        // Load attachments
        loadTradeAttachments(tradeId);
        
        // Show modal
        document.getElementById('tradeDetailsModal').style.display = 'flex';
        
    } catch (error) {
        console.error('Error loading trade details:', error);
        showNotification('Failed to load trade details', 'error');
    }
}

// Close trade details modal
function closeTradeDetails() {
    document.getElementById('tradeDetailsModal').style.display = 'none';
    currentTradeId = null;
}

// Show/hide tabs
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    // Show selected tab
    document.getElementById(tabName + 'Tab').classList.add('active');
    event.target.classList.add('active');
}

// Save trade comments
async function saveTradeComments() {
    if (!currentTradeId) return;
    
    const comments = document.getElementById('tradeComments').value;
    
    try {
        const API_BASE = window.getAPIBase ? window.getAPIBase() : 'http://localhost:3001/api';
        const response = await fetch(`${API_BASE}/trades/${currentTradeId}/comments`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify({ comments })
        });
        
        if (response.ok) {
            showNotification('Comments saved successfully!', 'success');
        } else {
            showNotification('Failed to save comments', 'error');
        }
    } catch (error) {
        console.error('Error saving comments:', error);
        showNotification('Failed to save comments', 'error');
    }
}

// Upload screenshot
async function uploadScreenshot() {
    const fileInput = document.getElementById('screenshotInput');
    const file = fileInput.files[0];
    
    if (!file || !currentTradeId) return;
    
    // Validate file
    if (file.size > 5 * 1024 * 1024) {
        showNotification('File size must be less than 5MB', 'error');
        return;
    }
    
    if (!file.type.startsWith('image/')) {
        showNotification('Only image files are allowed', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('screenshot', file);
    formData.append('type', 'SCREENSHOT');
    formData.append('description', `Screenshot for trade ${currentTradeId}`);
    
    try {
        const API_BASE = window.getAPIBase ? window.getAPIBase() : 'http://localhost:3001/api';
        const response = await fetch(`${API_BASE}/trades/${currentTradeId}/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('Screenshot uploaded successfully!', 'success');
            loadTradeAttachments(currentTradeId);
        } else {
            const error = await response.json();
            showNotification('Failed to upload screenshot: ' + (error.message || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('Error uploading screenshot:', error);
        showNotification('Failed to upload screenshot', 'error');
    }
    
    // Reset file input
    fileInput.value = '';
}

// Load trade attachments
async function loadTradeAttachments(tradeId) {
    try {
        const API_BASE = window.getAPIBase ? window.getAPIBase() : 'http://localhost:3001/api';
        const response = await fetch(`${API_BASE}/trades/${tradeId}/attachments`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            tradeAttachments = data.attachments || [];
            displayAttachments();
            updateScreenshotTabTitle();
        }
    } catch (error) {
        console.error('Error loading attachments:', error);
        tradeAttachments = [];
        displayAttachments();
        updateScreenshotTabTitle();
    }
}

// Display attachments
function displayAttachments() {
    const container = document.getElementById('screenshotsContainer');
    
    if (tradeAttachments.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 40px;">No screenshots uploaded yet<br><small>Upload images to see them here!</small></p>';
        return;
    }
    
    container.innerHTML = tradeAttachments.map(attachment => `
        <div class="screenshot-item">
            <img src="${attachment.filePath}" alt="${attachment.fileName}">
            <button class="screenshot-delete" onclick="deleteAttachment('${attachment.id}')" title="Delete screenshot">×</button>
            <div style="padding: 8px; font-size: 12px; background: #f8f9fa; text-align: center;">
                ${attachment.fileName}
            </div>
        </div>
    `).join('');
}

// Update screenshot tab title with count
function updateScreenshotTabTitle() {
    document.getElementById('screenshotTab').textContent = `📷 Screenshots (${tradeAttachments.length})`;
}

// Delete attachment
async function deleteAttachment(attachmentId) {
    if (!currentTradeId || !confirm('Are you sure you want to delete this screenshot?')) return;
    
    try {
        const API_BASE = window.getAPIBase ? window.getAPIBase() : 'http://localhost:3001/api';
        const response = await fetch(`${API_BASE}/trades/${currentTradeId}/attachments/${attachmentId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        if (response.ok) {
            showNotification('Screenshot deleted successfully!', 'success');
            loadTradeAttachments(currentTradeId);
        } else {
            showNotification('Failed to delete screenshot', 'error');
        }
    } catch (error) {
        console.error('Error deleting attachment:', error);
        showNotification('Failed to delete screenshot', 'error');
    }
}

// Helper function to find trade by ID from the API
function findTradeById(tradeId) {
    const API_BASE = window.getAPIBase ? window.getAPIBase() : 'http://localhost:3001/api';
    return fetch(`${API_BASE}/trades/${tradeId}`, {
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        }
    })
    .then(response => {
        if (!response.ok) throw new Error('Trade not found');
        return response.json();
    })
    .catch(error => {
        console.error('Error fetching trade:', error);
        // Return mock data as fallback
        return {
            id: tradeId,
            symbol: 'EURUSD',
            type: 'BUY',
            entryPrice: 1.0950,
            quantity: 1.5,
            entryDate: new Date().toISOString(),
            pnl: 45.50,
            status: 'OPEN',
            strategy: 'Breakout',
            comments: ''
        };
    });
}

// Show notification
function showNotification(message, type = 'info') {
    // Create a simple notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        ${type === 'success' ? 'background: #28a745;' : type === 'error' ? 'background: #dc3545;' : 'background: #007bff;'}
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeTradeDetailsModal();
});

// Add CSS animation
const animationCSS = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
const animationStyle = document.createElement('style');
animationStyle.textContent = animationCSS;
document.head.appendChild(animationStyle);