// Configuration Manager for Trading Journal App
// Handles backend mode switching and persistent settings

class ConfigManager {
    constructor() {
        this.config = null;
        this.storageKey = 'trading-journal-config';
        this.defaultConfig = {
            backend: {
                mode: 'local',
                local: {
                    url: 'http://localhost:3001'
                },
                cloud: {
                    url: 'https://trading-journal-api-9vt9.onrender.com',
                    enabled: true
                }
            }
        };
        this.loadConfig();
    }

    // Load configuration from localStorage or defaults
    loadConfig() {
        try {
            const savedConfig = localStorage.getItem(this.storageKey);
            if (savedConfig) {
                this.config = JSON.parse(savedConfig);
                // Merge with defaults to handle new config options
                this.config = { ...this.defaultConfig, ...this.config };
            } else {
                this.config = { ...this.defaultConfig };
            }
        } catch (error) {
            console.error('Failed to load config:', error);
            this.config = { ...this.defaultConfig };
        }
    }

    // Save configuration to localStorage
    saveConfig() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.config));
            console.log('Configuration saved:', this.config);
            return true;
        } catch (error) {
            console.error('Failed to save config:', error);
            return false;
        }
    }

    // Get current backend mode
    getBackendMode() {
        return this.config.backend.mode;
    }

    // Set backend mode
    setBackendMode(mode) {
        if (mode === 'local' || mode === 'cloud') {
            this.config.backend.mode = mode;
            this.saveConfig();
            return true;
        }
        return false;
    }

    // Get current backend URL
    getBackendUrl() {
        const mode = this.config.backend.mode;
        return this.config.backend[mode].url;
    }

    // Update cloud backend URL
    setCloudUrl(url) {
        this.config.backend.cloud.url = url;
        this.saveConfig();
    }

    // Test backend connectivity
    async testBackendConnection(mode = null) {
        const testMode = mode || this.config.backend.mode;
        const url = this.config.backend[testMode].url;
        
        try {
            console.log(`Testing ${testMode} backend at ${url}`);
            const response = await fetch(`${url}/api/health`, {
                method: 'GET',
                timeout: 5000
            });
            
            if (response.ok) {
                return { success: true, mode: testMode, url };
            } else {
                return { success: false, mode: testMode, url, error: `HTTP ${response.status}` };
            }
        } catch (error) {
            return { success: false, mode: testMode, url, error: error.message };
        }
    }

    // Auto-detect best backend
    async autoDetectBackend() {
        const modes = ['local', 'cloud'];
        
        for (const mode of modes) {
            const result = await this.testBackendConnection(mode);
            if (result.success) {
                console.log(`Auto-detected working backend: ${mode}`);
                this.setBackendMode(mode);
                return result;
            }
        }
        
        // No backend working, default to local
        console.warn('No backend responding, defaulting to local');
        this.setBackendMode('local');
        return { success: false, error: 'No backend available' };
    }

    // Get full configuration
    getConfig() {
        return { ...this.config };
    }

    // Reset to defaults
    resetToDefaults() {
        this.config = { ...this.defaultConfig };
        this.saveConfig();
    }
}

// Global instance
const configManager = new ConfigManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ConfigManager;
} else {
    window.ConfigManager = ConfigManager;
    window.configManager = configManager;
}