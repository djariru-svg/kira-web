const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

const logFile = path.join(logsDir, 'app.log');

const timestamp = () => new Date().toISOString();

const writeLog = (level, message, data = '') => {
  const logEntry = `[${timestamp()}] ${level}: ${message} ${data}\n`;
  fs.appendFileSync(logFile, logEntry);
};

const logger = {
  info: (message, data) => {
    console.log(`ℹ️  ${message}`, data || '');
    writeLog('INFO', message, data || '');
  },
  warn: (message, data) => {
    console.warn(`⚠️  ${message}`, data || '');
    writeLog('WARN', message, data || '');
  },
  error: (message, data) => {
    console.error(`❌ ${message}`, data || '');
    writeLog('ERROR', message, data || '');
  }
};

module.exports = logger;
