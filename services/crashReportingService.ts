import DebugLogger from '@/utils/debugLogger';

interface CrashReport {
  timestamp: string;
  error: string;
  stack?: string;
  userAgent?: string;
  platform: string;
  version: string;
  userId?: string;
  userRole?: string;
  additionalData?: any;
}

class CrashReportingService {
  private static reports: CrashReport[] = [];
  private static maxReports = 50;

  static reportCrash(error: Error, additionalData?: any, userId?: string, userRole?: string) {
    const report: CrashReport = {
      timestamp: new Date().toISOString(),
      error: error.message,
      stack: error.stack,
      platform: 'react-native',
      version: '1.0.0',
      userId,
      userRole,
      additionalData
    };

    this.reports.push(report);
    
    // Keep only the most recent reports
    if (this.reports.length > this.maxReports) {
      this.reports = this.reports.slice(-this.maxReports);
    }

    DebugLogger.error('Crash reported:', report);
    
    // In a real app, you would send this to a crash reporting service like:
    // - Sentry
    // - Bugsnag
    // - Crashlytics
    // - Custom API endpoint
    
    console.error('=== CRASH REPORT ===');
    console.error(JSON.stringify(report, null, 2));
    console.error('=== END CRASH REPORT ===');
  }

  static getReports(): CrashReport[] {
    return [...this.reports];
  }

  static clearReports() {
    this.reports = [];
  }

  static exportReports(): string {
    return JSON.stringify(this.reports, null, 2);
  }

  static getCrashSummary(): { total: number; recent: number; byError: Record<string, number> } {
    const total = this.reports.length;
    const recent = this.reports.filter(report => {
      const reportTime = new Date(report.timestamp);
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      return reportTime > oneHourAgo;
    }).length;

    const byError = this.reports.reduce((acc, report) => {
      acc[report.error] = (acc[report.error] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { total, recent, byError };
  }
}

export default CrashReportingService;
