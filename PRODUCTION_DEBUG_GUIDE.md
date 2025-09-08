# Production Debug Guide - App Crash After Registration

## 🚨 **Issue Summary**
The app crashes after successful user registration in production builds. This guide provides comprehensive debugging tools and solutions.

## 🔧 **Debugging Tools Added**

### **1. Debug Logger (`utils/debugLogger.ts`)**
- Captures all debug information in production
- Stores logs in memory for analysis
- Exports logs for debugging

### **2. Crash Reporting Service (`services/crashReportingService.ts`)**
- Automatically captures crash information
- Tracks error patterns and frequency
- Provides crash summaries

### **3. Global Error Handler (`utils/globalErrorHandler.ts`)**
- Catches unhandled promise rejections
- Handles React Native global errors
- Reports all errors to crash service

### **4. Enhanced Error Boundary (`components/ErrorBoundary.tsx`)**
- Catches React component errors
- Provides user-friendly error screens
- Includes debug log export functionality

### **5. Debug Screen (`app/debug.tsx`)**
- Accessible at `/debug` route
- Shows user information, crash summaries
- Allows export of all debug data
- Provides error testing capabilities

## 🚀 **How to Debug the Crash**

### **Step 1: Build and Install the App**
```bash
# Build the app with debug logging enabled
npx expo build:android
# or
npx expo build:ios
```

### **Step 2: Reproduce the Crash**
1. Install the APK/IPA on your device
2. Register a new user
3. Note the exact moment when the crash occurs

### **Step 3: Access Debug Information**

#### **Option A: Debug Screen (Recommended)**
1. After the crash, restart the app
2. Navigate to `/debug` in your browser or app
3. Tap "Export All Data" to get comprehensive logs
4. Check your console/device logs for the exported data

#### **Option B: Device Logs**
```bash
# Android
adb logcat | grep -E "(GotoTest|ReactNative|Firebase)"

# iOS
# Use Xcode Console or device logs
```

### **Step 4: Analyze the Logs**
Look for these key indicators:

1. **Firebase Authentication Issues**
   - `AuthService: signUp called with:`
   - `AuthService: Firebase user created:`
   - `AuthService: Creating Firestore document with data:`

2. **Navigation Issues**
   - `IndexScreen: Navigation check`
   - `IndexScreen: User authenticated, redirecting to tabs`

3. **Error Patterns**
   - `ErrorBoundary caught an error:`
   - `Unhandled promise rejection:`
   - `Global error:`

## 🔍 **Common Crash Causes & Solutions**

### **1. Firebase Configuration Issues**
**Symptoms:** App crashes immediately after registration
**Solution:** Verify Firebase config in `config/firebase.ts`

### **2. Firestore Permission Issues**
**Symptoms:** User created in Auth but not in Firestore
**Solution:** Check Firestore security rules

### **3. Navigation Timing Issues**
**Symptoms:** App crashes during navigation after registration
**Solution:** Added delay and error handling in navigation

### **4. Missing User Document**
**Symptoms:** User authenticated but no Firestore document
**Solution:** Enhanced `getCurrentUser()` with fallback creation

### **5. Memory Issues**
**Symptoms:** App crashes on low-memory devices
**Solution:** Added error boundaries and memory management

## 📱 **Testing the Fix**

### **1. Test Registration Flow**
```bash
# Clear app data first
adb shell pm clear com.example.gototest

# Install and test
adb install app-release.apk
```

### **2. Monitor Debug Output**
- Check console logs during registration
- Verify all steps complete successfully
- Look for any error messages

### **3. Test Error Recovery**
- Use the debug screen to test error handling
- Verify error boundaries work correctly
- Check crash reporting functionality

## 🛠 **Additional Debugging Commands**

### **Check Firebase Connection**
```javascript
// Add to any component for testing
import { auth, db } from '@/config/firebase';
console.log('Firebase Auth:', auth);
console.log('Firebase DB:', db);
```

### **Test User Creation**
```javascript
// Test in debug screen
import { AuthService } from '@/services/authService';
// This will show detailed logs of the signup process
```

### **Monitor Network Requests**
- Use browser dev tools (for web builds)
- Check Firebase console for failed requests
- Monitor Firestore for document creation

## 📊 **Crash Analysis**

### **Crash Summary Format**
```json
{
  "total": 5,
  "recent": 2,
  "byError": {
    "Firebase: Permission denied": 3,
    "Navigation error": 2
  }
}
```

### **Debug Log Format**
```
[2024-01-15T10:30:00.000Z] AuthService: signUp called with: {...}
[2024-01-15T10:30:01.000Z] AuthService: Firebase user created: abc123
[2024-01-15T10:30:02.000Z] AuthService: Creating Firestore document with data: {...}
```

## 🚨 **Emergency Recovery**

If the app continues to crash:

1. **Check Firebase Console**
   - Verify project is active
   - Check billing status
   - Review security rules

2. **Test with Different User**
   - Try registration with different email
   - Test on different device
   - Check network connectivity

3. **Rollback Strategy**
   - Keep previous working version
   - Test incrementally
   - Use feature flags for new code

## 📞 **Support Information**

When reporting issues, include:
- Device information (Android/iOS version)
- App version and build number
- Complete debug logs from `/debug` screen
- Crash summary from debug screen
- Steps to reproduce the issue

## 🔄 **Next Steps**

1. Build and test the updated app
2. Monitor debug logs during registration
3. Use the debug screen to analyze any issues
4. Report findings for further optimization

The enhanced error handling and debugging tools should help identify and resolve the registration crash issue.
