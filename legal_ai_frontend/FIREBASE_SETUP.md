# Firebase Setup Guide

This guide will help you set up Firebase Authentication for the Legal AI application.

## Current Status

The application is configured with Firebase project `legalai-ws187`, but you may need to enable authentication methods or create your own Firebase project.

## Option 1: Use Demo Mode (Recommended for Testing)

The application includes a demo mode that works without Firebase setup:

1. Go to the login page
2. Click "Try Demo Mode" 
3. This will create a local demo user and let you test the application

## Option 2: Set Up Your Own Firebase Project

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name (e.g., "legal-ai-app")
4. Follow the setup wizard

### Step 2: Enable Authentication

1. In your Firebase project, go to "Authentication" in the left sidebar
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable the following providers:
   - **Email/Password**: Click and toggle "Enable"
   - **Google**: Click, toggle "Enable", and add your project's authorized domains

### Step 3: Add Web App

1. In Project Overview, click the web icon (`</>`)
2. Register your app with a nickname
3. Copy the Firebase configuration object

### Step 4: Update Configuration

Replace the config in `src/firebase/config.js`:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

### Step 5: Configure Authorized Domains

1. In Firebase Console, go to Authentication > Settings
2. In "Authorized domains" section, add:
   - `localhost` (for development)
   - Your production domain (when deploying)

## Option 3: Fix Current Firebase Project

If you have access to the `legalai-ws187` project:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select the `legalai-ws187` project
3. Enable Authentication methods as described in Option 2, Step 2

## Troubleshooting

### Error: "Failed to load resource: 400"

This usually means:
- Authentication methods are not enabled in Firebase Console
- The API key is invalid or restricted
- The project doesn't exist or you don't have access

**Solution**: Use Demo Mode or create your own Firebase project

### Google Sign-in Not Working

1. Ensure Google provider is enabled in Firebase Console
2. Add your domain to authorized domains
3. Check that the OAuth consent screen is configured

### Development vs Production

- **Development**: Use `localhost:3000` as authorized domain
- **Production**: Add your actual domain to Firebase authorized domains

## Demo Mode Features

Demo mode provides:
- Local authentication simulation
- Full chat functionality
- No Firebase dependency
- Perfect for testing and development

The demo user is stored in localStorage and persists across browser sessions until manually logged out.