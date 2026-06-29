# Legal AI Frontend

A modern, production-quality React frontend for a Legal AI assistant powered by a Retrieval-Augmented Generation (RAG) pipeline.

## Features

- 🔐 **Firebase Authentication** - Google Sign-in + Email/Password
- 💬 **ChatGPT-style Interface** - Modern chat UI with message history
- 🔍 **RAG Visualization** - Animated retrieval process display
- 📚 **Source Panel** - View retrieved legal documents and citations
- 🎨 **Modern Design** - Dark theme with smooth animations
- 📱 **Responsive** - Works on desktop and mobile devices

## Tech Stack

- **React 19** - Latest React with modern features
- **TailwindCSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations and transitions
- **Firebase** - Authentication and user management
- **React Router** - Client-side routing
- **React Markdown** - Markdown rendering for AI responses
- **Axios** - HTTP client for API calls

## Setup Instructions

### 1. Install Dependencies

```bash
cd legal_ai_frontend
npm install
```

### 2. Firebase Configuration

**Important**: The Firebase project may not be fully configured. You have two options:

#### Option A: Use Demo Mode (Recommended)
- No setup required
- Click "Try Demo Mode" on the login page
- Full functionality without Firebase

#### Option B: Set up Firebase
- See `FIREBASE_SETUP.md` for detailed instructions
- Create your own Firebase project
- Enable Email/Password and Google authentication

The Firebase configuration is in `src/firebase/config.js` but may need authentication methods enabled.

### 3. Start Development Server

```bash
npm start
```

The application will open at `http://localhost:3000`

### 4. Backend Connection

The frontend includes **Mock Mode** for testing without a backend:

- 🟡 **Mock Mode** - Works immediately with sample legal responses
- 🟢 **Real Backend** - Connect your Python backend on `http://localhost:8000`

See `BACKEND_SETUP.md` for backend connection instructions.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ChatInput.js     # Message input component
│   ├── ChatMessage.js   # Individual message display
│   ├── RetrievalLoader.js # RAG process visualization
│   ├── Sidebar.js       # Chat history sidebar
│   ├── SourcePanel.js   # Retrieved sources panel
│   └── TypingIndicator.js # AI typing animation
├── context/             # React Context providers
│   ├── AuthContext.js   # Authentication state
│   └── ChatContext.js   # Chat state management
├── firebase/            # Firebase configuration
│   └── config.js        # Firebase setup
├── pages/               # Main application pages
│   ├── Landing.js       # Landing page
│   ├── Login.js         # Login page
│   ├── Signup.js        # Registration page
│   └── ChatPage.js      # Main chat interface
├── services/            # API services
│   └── api.js           # Backend API calls
└── App.js               # Main app component with routing
```

## Key Features

### Authentication
- Email/password registration and login
- Google Sign-in integration
- Protected routes for authenticated users
- User profile management

### Chat Interface
- ChatGPT-style message layout
- Real-time message updates
- Message history persistence
- Markdown support for AI responses
- Code syntax highlighting

### RAG Visualization
- Animated retrieval stages:
  1. Searching legal database
  2. Retrieving relevant cases
  3. Ranking sources
  4. Generating legal reasoning
- Progress indicators and completion states

### Source Management
- Side panel showing retrieved documents
- Expandable source details
- Relevance scoring
- Citation information

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

## Environment Variables

Create a `.env` file in the root directory if you need to customize:

```
REACT_APP_API_URL=http://localhost:8000
```

## Deployment

1. Build the production version:
```bash
npm run build
```

2. Deploy the `build` folder to your hosting service (Netlify, Vercel, etc.)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request