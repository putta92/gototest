import DebugLogger from '@/utils/debugLogger';
import CrashReportingService from '@/services/crashReportingService';

class GlobalErrorHandler {
  private static isInitialized = false;

  static initialize() {
    if (this.isInitialized) {
      return;
    }

    DebugLogger.log('GlobalErrorHandler: Initializing global error handlers');

    // Handle unhandled promise rejections
    if (typeof window !== 'undefined') {
      window.addEventListener('unhandledrejection', (event) => {
        DebugLogger.error('Unhandled promise rejection:', event.reason);
        CrashReportingService.reportCrash(
          new Error(`Unhandled Promise Rejection: ${event.reason}`),
          { type: 'unhandledrejection', reason: event.reason }
        );
      });

      // Handle general errors
      window.addEventListener('error', (event) => {
        DebugLogger.error('Global error:', event.error);
        CrashReportingService.reportCrash(
          event.error || new Error(event.message),
          { type: 'globalerror', filename: event.filename, lineno: event.lineno, colno: event.colno }
        );
      });
    }

    // Handle React Native errors
    if (typeof global !== 'undefined') {
      const originalHandler = global.ErrorUtils?.getGlobalHandler();
      
      global.ErrorUtils?.setGlobalHandler((error: Error, isFatal: boolean) => {
        DebugLogger.error('React Native global error:', { error: error.message, isFatal });
        CrashReportingService.reportCrash(error, { type: 'reactnative', isFatal });
        
        // Call the original handler if it exists
        if (originalHandler) {
          originalHandler(error, isFatal);
        }
      });
    }

    this.isInitialized = true;
    DebugLogger.log('GlobalErrorHandler: Global error handlers initialized');
  }

  static reportError(error: Error, context?: string, additionalData?: any) {
    DebugLogger.error(`Error reported from ${context || 'unknown context'}:`, error);
    CrashReportingService.reportCrash(error, { context, ...additionalData });
  }

  static getCrashSummary() {
    return CrashReportingService.getCrashSummary();
  }

  static exportCrashReports() {
    return CrashReportingService.exportReports();
  }
}

export default GlobalErrorHandler;
