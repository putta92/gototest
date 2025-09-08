// Debug Logger for Production Debugging
class DebugLogger {
  private static isProduction = __DEV__ === false;
  private static logs: string[] = [];

  static log(message: string, data?: any) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}`;
    
    if (data) {
      console.log(logMessage, data);
    } else {
      console.log(logMessage);
    }

    // Store logs for debugging in production
    if (this.isProduction) {
      this.logs.push(logMessage + (data ? ` - ${JSON.stringify(data)}` : ''));
      
      // Keep only last 100 logs to prevent memory issues
      if (this.logs.length > 100) {
        this.logs = this.logs.slice(-100);
      }
    }
  }

  static error(message: string, error?: any) {
    const timestamp = new Date().toISOString();
    const errorMessage = `[${timestamp}] ERROR: ${message}`;
    
    console.error(errorMessage, error);
    
    if (this.isProduction) {
      this.logs.push(errorMessage + (error ? ` - ${JSON.stringify(error)}` : ''));
    }
  }

  static getLogs(): string[] {
    return [...this.logs];
  }

  static clearLogs() {
    this.logs = [];
  }

  static exportLogs(): string {
    return this.logs.join('\n');
  }
}

export default DebugLogger;
