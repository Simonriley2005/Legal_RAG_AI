# Enable Firebase Authentication

Your Firebase project `legalai-ae187` is configured, but you need to enable authentication methods.

## Quick Setup Steps

### 1. Go to Firebase Console
Visit: https://console.firebase.google.com/project/legalai-ae187

### 2. Enable Authentication
1. Click "Authentication" in the left sidebar
2. Click "Get started" if you haven't set it up yet
3. Go to "Sign-in method" tab

### 3. Enable Sign-in Methods

#### Enable Email/Password:
1. Click on "Email/Password"
2. Toggle "Enable" to ON
3. Click "Save"

#### Enable Google Sign-in:
1. Click on "Google"
2. Toggle "Enable" to ON
3. Add your project support email
4. Click "Save"

### 4. Add Authorized Domains
1. In the "Sign-in method" tab, scroll down to "Authorized domains"
2. Add these domains:
   - `localhost` (for development)
   - Your production domain (when you deploy)

## Test Authentication

After enabling these methods:

1. **Email/Password**: Users can register and login with email
2. **Google Sign-in**: Users can sign in with their Google account
3. **Demo Mode**: Still available as a fallback option

## Current Status

✅ Firebase project configured: `legalai-ae187`
✅ Frontend code ready
⏳ **Need to enable**: Authentication methods in Firebase Console

Once you complete the steps above, all authentication features will work perfectly!

## Troubleshooting

If you get permission errors:
- Make sure you're logged into the correct Google account
- Ensure you have admin access to the Firebase project
- Try refreshing the Firebase Console page