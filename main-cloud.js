const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

// Configuration for cloud backend
const BACKEND_URL = 'https://trading-journal-api.onrender.com'; // Remplacer par votre URL

// Keep a global reference of the window objects
let mainWindow;

function createWindow() {
    // Create the browser window
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 700,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false,
            webSecurity: true
        },
        icon: path.join(__dirname, 'assets/icon.png'),
        titleBarStyle: 'default',
        show: false // Don't show until ready
    });

    // Load frontend directly (no local backend needed)
    loadFrontendWithCloudBackend();

    // Show window when ready to prevent visual flash
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        
        // Focus on window (brings it to front on macOS)
        if (process.platform === 'darwin') {
            mainWindow.focus();
        }
    });

    // Handle window closed
    mainWindow.on('closed', () => {
        mainWindow = null;
    });

    // Handle external links
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });
}

function loadFrontendWithCloudBackend() {
    const htmlPath = path.join(__dirname, 'src/index.html');
    
    console.log('📄 Loading frontend with cloud backend');
    console.log('Frontend path:', htmlPath);
    console.log('Backend URL:', BACKEND_URL);
    
    if (fs.existsSync(htmlPath)) {
        mainWindow.loadFile(htmlPath);
        
        // Inject backend URL after page loads
        mainWindow.webContents.on('did-finish-load', () => {
            mainWindow.webContents.executeJavaScript(`
                // Set global backend URL
                window.API_BASE_URL = '${BACKEND_URL}';
                console.log('🌐 Using cloud backend:', window.API_BASE_URL);
                
                // Update all API calls to use cloud backend
                if (typeof updateAPIBaseURL === 'function') {
                    updateAPIBaseURL('${BACKEND_URL}');
                }
            `);
        });
    } else {
        mainWindow.loadURL('data:text/html,<h1>Frontend not found</h1>');
    }
}

function createMenu() {
    const template = [
        {
            label: 'Trading Journal',
            submenu: [
                { role: 'about' },
                { type: 'separator' },
                { 
                    label: 'Refresh',
                    accelerator: 'CmdOrCtrl+R',
                    click: () => {
                        if (mainWindow) {
                            mainWindow.reload();
                        }
                    }
                },
                {
                    label: 'Check Backend Status',
                    click: async () => {
                        try {
                            const response = await fetch(`${BACKEND_URL}/api/health`);
                            const data = await response.json();
                            dialog.showMessageBox(mainWindow, {
                                type: 'info',
                                title: 'Backend Status',
                                message: `✅ Backend is online!\n\nStatus: ${data.status}\nMessage: ${data.message}`
                            });
                        } catch (error) {
                            dialog.showMessageBox(mainWindow, {
                                type: 'error', 
                                title: 'Backend Status',
                                message: `❌ Backend is offline or unreachable.\n\nError: ${error.message}`
                            });
                        }
                    }
                },
                { type: 'separator' },
                { role: 'hide' },
                { role: 'hideothers' },
                { role: 'unhide' },
                { type: 'separator' },
                { role: 'quit' }
            ]
        },
        {
            label: 'Edit',
            submenu: [
                { role: 'undo' },
                { role: 'redo' },
                { type: 'separator' },
                { role: 'cut' },
                { role: 'copy' },
                { role: 'paste' },
                { role: 'selectall' }
            ]
        },
        {
            label: 'View',
            submenu: [
                { role: 'reload' },
                { role: 'forceReload' },
                { role: 'toggledevtools' },
                { type: 'separator' },
                { role: 'resetzoom' },
                { role: 'zoomin' },
                { role: 'zoomout' },
                { type: 'separator' },
                { role: 'togglefullscreen' }
            ]
        },
        {
            label: 'Window',
            submenu: [
                { role: 'minimize' },
                { role: 'close' }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// This method will be called when Electron has finished initialization
app.whenReady().then(() => {
    createWindow();
    createMenu();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

// Quit when all windows are closed
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// Security: Prevent new window creation
app.on('web-contents-created', (event, contents) => {
    contents.on('new-window', (event, navigationUrl) => {
        event.preventDefault();
        shell.openExternal(navigationUrl);
    });
});

module.exports = { createWindow };