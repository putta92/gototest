import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import DebugLogger from '@/utils/debugLogger';
import CrashReportingService from '@/services/crashReportingService';
import GlobalErrorHandler from '@/utils/globalErrorHandler';

export default function DebugScreen() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<string[]>([]);
  const [crashReports, setCrashReports] = useState<any[]>([]);

  const loadLogs = () => {
    const debugLogs = DebugLogger.getLogs();
    setLogs(debugLogs);
  };

  const loadCrashReports = () => {
    const reports = CrashReportingService.getReports();
    setCrashReports(reports);
  };

  const exportAllData = () => {
    const debugLogs = DebugLogger.exportLogs();
    const crashData = CrashReportingService.exportReports();
    const crashSummary = GlobalErrorHandler.getCrashSummary();
    
    const allData = {
      timestamp: new Date().toISOString(),
      user: user ? { id: user.id, email: user.email, role: user.role } : null,
      debugLogs,
      crashReports: crashData,
      crashSummary
    };

    console.log('=== DEBUG DATA EXPORT ===');
    console.log(JSON.stringify(allData, null, 2));
    console.log('=== END DEBUG DATA ===');

    Alert.alert(
      'Debug Data Exported',
      'All debug data has been logged to console. Check your development console or device logs.',
      [{ text: 'OK' }]
    );
  };

  const clearAllData = () => {
    Alert.alert(
      'Clear Debug Data',
      'This will clear all debug logs and crash reports. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            DebugLogger.clearLogs();
            CrashReportingService.clearReports();
            setLogs([]);
            setCrashReports([]);
            Alert.alert('Success', 'All debug data cleared');
          }
        }
      ]
    );
  };

  const testError = () => {
    Alert.alert(
      'Test Error',
      'This will trigger a test error to verify error handling is working.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Trigger Error',
          style: 'destructive',
          onPress: () => {
            try {
              throw new Error('Test error triggered from debug screen');
            } catch (error) {
              GlobalErrorHandler.reportError(error as Error, 'debug-screen-test');
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Debug Information</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>User Information</Text>
        <Text style={styles.infoText}>ID: {user?.id || 'Not logged in'}</Text>
        <Text style={styles.infoText}>Email: {user?.email || 'N/A'}</Text>
        <Text style={styles.infoText}>Role: {user?.role || 'N/A'}</Text>
        <Text style={styles.infoText}>Active: {user?.isActive ? 'Yes' : 'No'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Crash Summary</Text>
        {(() => {
          const summary = GlobalErrorHandler.getCrashSummary();
          return (
            <>
              <Text style={styles.infoText}>Total Crashes: {summary.total}</Text>
              <Text style={styles.infoText}>Recent Crashes (1h): {summary.recent}</Text>
              {Object.keys(summary.byError).length > 0 && (
                <Text style={styles.infoText}>
                  Most Common: {Object.entries(summary.byError).sort(([,a], [,b]) => b - a)[0]?.[0] || 'None'}
                </Text>
              )}
            </>
          );
        })()}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>
        
        <TouchableOpacity style={styles.button} onPress={loadLogs}>
          <Text style={styles.buttonText}>Load Debug Logs ({logs.length})</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={loadCrashReports}>
          <Text style={styles.buttonText}>Load Crash Reports ({crashReports.length})</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={exportAllData}>
          <Text style={styles.buttonText}>Export All Data</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={testError}>
          <Text style={styles.buttonText}>Test Error Handling</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.dangerButton]} onPress={clearAllData}>
          <Text style={styles.buttonText}>Clear All Data</Text>
        </TouchableOpacity>
      </View>

      {logs.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Debug Logs (Last 10)</Text>
          {logs.slice(-10).map((log, index) => (
            <Text key={index} style={styles.logText}>{log}</Text>
          ))}
        </View>
      )}

      {crashReports.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Crash Reports</Text>
          {crashReports.slice(-5).map((report, index) => (
            <View key={index} style={styles.crashReport}>
              <Text style={styles.crashText}>{report.error}</Text>
              <Text style={styles.crashTime}>{new Date(report.timestamp).toLocaleString()}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#1F2937',
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  button: {
    backgroundColor: '#3B82F6',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  dangerButton: {
    backgroundColor: '#EF4444',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  logText: {
    fontSize: 12,
    color: '#374151',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  crashReport: {
    backgroundColor: '#FEF2F2',
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#EF4444',
  },
  crashText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '500',
  },
  crashTime: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 2,
  },
});
