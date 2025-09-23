const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

// Keep a global reference of the window objects
let mainWindow;
let backendProcess;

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
        icon: path.join(__dirname, 'assets/icon.png'), // We'll add this later
        titleBarStyle: 'default',
        show: false // Don't show until ready
    });

    // Start the backend server
    startBackendServer();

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

async function startBackendServer() {
    try {
        console.log('🚀 Starting embedded server...');
        
        // Determine the correct path for embedded server
        let serverPath;
        if (app.isPackaged) {
            // In packaged app, look in the resources folder
            serverPath = path.join(process.resourcesPath, 'app', 'embedded-server.js');
            if (!fs.existsSync(serverPath)) {
                // Alternative path for ASAR packaging
                serverPath = path.join(__dirname, 'embedded-server.js');
            }
        } else {
            // In development
            serverPath = path.join(__dirname, 'embedded-server.js');
        }
        
        console.log('Looking for embedded server at:', serverPath);
        console.log('Server file exists:', fs.existsSync(serverPath));
        
        if (!fs.existsSync(serverPath)) {
            throw new Error(`Embedded server not found at ${serverPath}`);
        }
        
        // Import and start the embedded server
        const { startEmbeddedServer } = require(serverPath);
        const server = await startEmbeddedServer(3001);
        
        console.log('✅ Embedded server started successfully');
        
        // Wait a moment for server to be ready, then load frontend
        setTimeout(() => {
            loadFrontendDirectly();
        }, 1000);
        
    } catch (error) {
        console.error('❌ Failed to start embedded server:', error);
        console.error('Error details:', error.message);
        
        // Always load the frontend, even if backend fails
        // The frontend will handle backend configuration
        console.log('📄 Loading frontend without local backend...');
        loadFrontendDirectly();
        
        // Show error message but don't block the app
        setTimeout(() => {
            showBackendError(error.message);
        }, 2000);
    }
}

function showBackendError(details = '') {
    const message = details ? 
        `🚀 Trading Journal v1.4.0 - Backend Configuration\n\nLocal backend failed to start: ${details}\n\n🌐 SOLUTION: Use the new Cloud Backend feature!\n\n1. The app will load normally\n2. Go to Account Settings (⚙️ menu)\n3. Find "Backend Configuration" section\n4. Select "Cloud Backend" or use "Auto-Detect"\n\n☁️ Your data will be safely stored in the cloud and synced across devices.\n\n💡 This is exactly why we built the flexible backend system in v1.4.0!` :
        '🚀 Trading Journal v1.4.0\n\nLocal backend unavailable. Please use the Cloud Backend option in Account Settings.';
    
    dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: 'Backend Configuration - v1.4.0',
        message: message,
        buttons: ['OK', 'Open Account Settings'],
        defaultId: 0
    }).then((result) => {
        if (result.response === 1 && mainWindow) {
            // User clicked "Open Account Settings" - inject JavaScript to show account page
            mainWindow.webContents.executeJavaScript(`
                if (typeof showPage === 'function') {
                    showPage('account');
                }
            `);
        }
    });
}

function loadFrontendDirectly() {
    const fallbackHtmlPath = path.join(__dirname, 'src/index.html');
    
    console.log('📄 Loading HTML frontend from:', fallbackHtmlPath);
    console.log('File exists:', fs.existsSync(fallbackHtmlPath));
    
    if (fs.existsSync(fallbackHtmlPath)) {
        console.log('✅ Loading HTML frontend');
        mainWindow.loadFile(fallbackHtmlPath);
    } else {
        console.log('❌ HTML frontend not found');
        mainWindow.loadURL('data:text/html,<h1>Frontend not found</h1>');
    }
}

function loadReactFrontend() {
    const reactBuildPath = path.join(__dirname, 'react-build/index.html');
    const fallbackHtmlPath = path.join(__dirname, 'src/index.html');
    
    console.log('Looking for React build at:', reactBuildPath);
    console.log('React build exists:', fs.existsSync(reactBuildPath));
    
    // Try to load the React build first
    if (fs.existsSync(reactBuildPath)) {
        console.log('✅ Loading React frontend from:', reactBuildPath);
        mainWindow.loadFile(reactBuildPath);
    } else {
        console.log('❌ React build not found, falling back to simple HTML frontend');
        console.log('Fallback path:', fallbackHtmlPath);
        mainWindow.loadFile(fallbackHtmlPath);
    }
}

function checkBackendAndLoad(attempt = 1, maxAttempts = 10) {
    const http = require('http');
    
    console.log(`Checking backend readiness (attempt ${attempt}/${maxAttempts})`);
    
    // Check if backend is responding on port 3001
    const req = http.get('http://localhost:3001/', (res) => {
        console.log('Backend is ready, loading React frontend');
        loadReactFrontend();
    });
    
    req.on('error', (err) => {
        if (attempt < maxAttempts) {
            console.log(`Backend not ready yet, retrying in 1 second... (${err.code})`);
            setTimeout(() => {
                checkBackendAndLoad(attempt + 1, maxAttempts);
            }, 1000);
        } else {
            console.log('Backend failed to start after maximum attempts, loading React frontend');
            // Try to load the React frontend build first
            loadReactFrontend();
        }
    });
    
    // Set a timeout for the request
    req.setTimeout(2000, () => {
        req.destroy();
    });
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
        },
        {
            label: 'Help',
            submenu: [
                {
                    label: 'About Trading Journal',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'About Trading Journal',
                            message: 'Trading Journal v1.0.0',
                            detail: 'A comprehensive trading journal application to track, analyze, and improve your trading performance.',
                            buttons: ['OK']
                        });
                    }
                }
            ]
        }
    ];

    // macOS specific menu adjustments
    if (process.platform === 'darwin') {
        template[0].label = app.getName();
        template[4].submenu = [
            { role: 'close' },
            { role: 'minimize' },
            { role: 'zoom' },
            { type: 'separator' },
            { role: 'front' }
        ];
    }

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// App event handlers
app.whenReady().then(() => {
    createWindow();
    createMenu();

    app.on('activate', () => {
        // On macOS, re-create window when dock icon is clicked
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    // Kill backend process
    if (backendProcess) {
        backendProcess.kill();
    }
    
    // On macOS, keep app running even when all windows are closed
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('before-quit', () => {
    // Kill backend process when quitting
    if (backendProcess) {
        backendProcess.kill();
    }
});

// Security: Prevent new window creation
app.on('web-contents-created', (event, contents) => {
    contents.on('new-window', (event, navigationUrl) => {
        event.preventDefault();
        shell.openExternal(navigationUrl);
    });
});