# Legal AI Assistant

A modern, production-quality Legal AI assistant powered by Retrieval-Augmented Generation (RAG) with a ChatGPT-style interface.

## 🚀 Features

- **🔐 Firebase Authentication** - Google Sign-in + Email/Password + Demo Mode
- **💬 Modern Chat Interface** - ChatGPT-style UI with smooth animations
- **🔍 RAG Pipeline** - Retrieval-Augmented Generation with FAISS vectorstore
- **📚 Legal Document Search** - Search through legal corpus with semantic similarity
- **🎨 Professional UI** - Dark theme with legal-tech aesthetic
- **📱 Responsive Design** - Works on desktop and mobile devices
- **⚡ Real-time Responses** - Structured, human-readable legal analysis

## 🏗️ Architecture

### Backend (Python FastAPI)
- **FastAPI** server with CORS support
- **FAISS** vectorstore for document retrieval
- **HuggingFace Embeddings** for semantic search
- **Smart Content Analysis** - Context-aware response generation
- **No External API Dependencies** - Completely self-contained

### Frontend (React)
- **React 19** with modern hooks
- **TailwindCSS** for styling
- **Framer Motion** for animations
- **Firebase Authentication**
- **React Router** for navigation
- **Markdown Support** with syntax highlighting

## 📦 Installation

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. **Clone the repository**
```bash
git clone https://github.com/Kathirvel200508/Legal_Assistant.git
cd Legal_Assistant
```

2. **Install Python dependencies**
```bash
pip install fastapi uvicorn langchain-huggingface langchain-community langchain-openai faiss-cpu
```

3. **Start the backend server**
```bash
python -m uvicorn app:app --reload
```

The backend will run on `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd legal_ai_frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## 🎯 Usage

### Quick Start with Demo Mode
1. Visit `http://localhost:3000`
2. Click **"Try Demo Mode"** for instant access
3. Ask legal questions and get structured responses
4. View retrieved sources in the side panel

### Firebase Authentication Setup
1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Email/Password and Google authentication
3. Update the Firebase config in `legal_ai_frontend/src/firebase/config.js`
4. See `legal_ai_frontend/FIREBASE_SETUP.md` for detailed instructions

### Example Questions
- "What is IPC?"
- "What is Section 295A of Indian Penal Code?"
- "Explain the doctrine of precedent"
- "What are the elements of a valid contract?"

## 📁 Project Structure

```
Legal_Assistant/
├── app.py                          # FastAPI backend server
├── faiss_index_supreme_court/      # FAISS vectorstore (not in repo)
├── legal_ai_frontend/              # React frontend
│   ├── src/
│   │   ├── components/             # Reusable UI components
│   │   ├── pages/                  # Main application pages
│   │   ├── context/                # React Context providers
│   │   ├── firebase/               # Firebase configuration
│   │   └── services/               # API services
│   ├── public/                     # Static assets
│   └── package.json                # Frontend dependencies
├── Legal_Corpus.txt                # Legal documents (not in repo)
├── RAG.ipynb                       # Jupyter notebook for RAG setup
└── README.md                       # This file
```

## 🔧 Configuration

### Environment Variables

Create `.env` files for configuration:

**Backend (.env)**
```
# Optional: Add any API keys if needed
OPENROUTER_API_KEY=your_key_here
```

**Frontend (legal_ai_frontend/.env)**
```
REACT_APP_API_URL=http://localhost:8000
GENERATE_SOURCEMAP=false
```

### Firebase Configuration

Update `legal_ai_frontend/src/firebase/config.js` with your Firebase project credentials:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  // ... other config
};
```

## 🚀 Deployment

### Backend Deployment
- Deploy to services like Heroku, Railway, or DigitalOcean
- Ensure FAISS index files are included in deployment
- Set environment variables for production

### Frontend Deployment
- Build for production: `npm run build`
- Deploy to Netlify, Vercel, or similar services
- Update API URL in environment variables

## 🛠️ Development

### Backend Development
- The backend uses FastAPI with automatic API documentation
- Visit `http://localhost:8000/docs` for interactive API docs
- FAISS vectorstore loads legal documents for semantic search

### Frontend Development
- Hot reload enabled for development
- Component-based architecture with reusable UI elements
- TailwindCSS for rapid styling

### Adding New Features
1. **Backend**: Add new endpoints in `app.py`
2. **Frontend**: Create components in `src/components/`
3. **Styling**: Use TailwindCSS classes
4. **State Management**: Use React Context providers

## 📚 Documentation

- `BACKEND_API_FIX.md` - Backend troubleshooting guide
- `FIREBASE_SETUP.md` - Firebase authentication setup
- `SYSTEM_STATUS.md` - Current system status and features
- `legal_ai_frontend/README.md` - Frontend-specific documentation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Commit your changes: `git commit -m 'Add feature'`
5. Push to the branch: `git push origin feature-name`
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **LangChain** for RAG pipeline components
- **FAISS** for efficient similarity search
- **Firebase** for authentication services
- **TailwindCSS** for styling framework
- **Framer Motion** for smooth animations

## 📞 Support

For support and questions:
- Create an issue in the GitHub repository
- Check the documentation files for troubleshooting
- Use Demo Mode for immediate testing without setup

---

**Built with ❤️ for legal research and AI assistance**
