# StudyBuddy AI 🚀

> Your AI-Powered Learning Companion

StudyBuddy AI is a modern, full-stack MERN application that leverages Google's Gemini AI to transform your study materials into interactive learning experiences. Upload your notes, generate AI summaries, create quizzes, and track your learning progress—all in one beautiful, futuristic interface.

![StudyBuddy AI](https://img.shields.io/badge/AI-Powered-blue)
![MERN Stack](https://img.shields.io/badge/Stack-MERN-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

## ✨ Features

### 🤖 AI-Powered Learning
- **Smart Summaries**: Generate multiple types of summaries (short, detailed, bullet points, key topics)
- **Auto Quiz Generation**: Create custom quizzes with adjustable difficulty levels
- **Keyword Extraction**: Automatically identify key concepts from your notes
- **AI Chatbot**: Get instant help with your study questions

### 📚 Note Management
- **Multi-Format Support**: Upload PDF, DOC, DOCX, TXT, and image files
- **Drag & Drop**: Easy file upload with progress tracking
- **Smart Organization**: Categorize and tag your notes
- **Full-Text Search**: Quickly find what you need

### 🎯 Interactive Quizzes
- **Multiple Question Types**: MCQ, True/False, Short Answer
- **Timed Challenges**: Test yourself under time pressure
- **Instant Feedback**: Get explanations for correct answers
- **Progress Tracking**: Monitor your quiz performance

### 📊 Progress Analytics
- **Study Streaks**: Track your daily learning consistency
- **Performance Metrics**: View detailed statistics and charts
- **Achievement System**: Unlock badges as you learn
- **Activity History**: Review your learning journey

### 🎨 Premium UI/UX
- **Futuristic Design**: Glassmorphism, neon glows, animated gradients
- **Smooth Animations**: Framer Motion powered transitions
- **Fully Responsive**: Perfect on mobile, tablet, and desktop
- **Dark Mode**: Easy on the eyes for long study sessions

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI library
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Recharts** - Data visualization
- **React Hot Toast** - Beautiful notifications

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File uploads
- **Cloudinary** - Cloud storage

### AI & Security
- **Google Gemini AI** - AI-powered features
- **Helmet** - Security headers
- **Express Rate Limit** - API protection
- **Mongo Sanitize** - NoSQL injection prevention

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** (v16 or higher)
- **MongoDB Atlas** account (or local MongoDB)
- **Cloudinary** account
- **Google Gemini API** key

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd studybuddy-ai
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create `.env` file in the `server` directory:

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173

MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

GEMINI_API_KEY=your_gemini_api_key
```

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd client
npm install
```

Create `.env` file in the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### 4. Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000

## 🔑 Getting API Keys

### MongoDB Atlas
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get your connection string
4. Replace `<password>` with your database password

### Cloudinary
1. Sign up at [Cloudinary](https://cloudinary.com/)
2. Go to Dashboard
3. Copy your Cloud Name, API Key, and API Secret

### Google Gemini API
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the key to your `.env` file

## 📁 Project Structure

```
studybuddy-ai/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── layouts/       # Layout components
│   │   ├── context/       # React context
│   │   ├── services/      # API services
│   │   ├── routes/        # Route configuration
│   │   └── assets/        # Static assets
│   └── package.json
│
├── server/                # Backend Node.js application
│   ├── controllers/       # Route controllers
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── services/         # Business logic
│   ├── config/           # Configuration files
│   ├── utils/            # Utility functions
│   └── package.json
│
└── README.md
```

## 🌐 Deployment

### Frontend (Vercel)

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Set root directory to `client`
5. Add environment variable: `VITE_API_URL`
6. Deploy!

### Backend (Railway/Render)

1. Push your code to GitHub
2. Go to [Railway](https://railway.app) or [Render](https://render.com)
3. Create a new project
4. Connect your repository
5. Set root directory to `server`
6. Add all environment variables
7. Deploy!

## 🎯 Usage Guide

### 1. Create an Account
- Sign up with your email and password
- Your account is created instantly

### 2. Upload Study Notes
- Click "Upload Notes" from the dashboard
- Drag and drop your files or click to browse
- Add title, description, category, and tags
- Upload and let AI process your content

### 3. Generate AI Summaries
- Go to "My Notes" and select a note
- Choose summary type (short, detailed, bullet points, key topics)
- Click "Generate Summary"
- Copy, download, or regenerate as needed

### 4. Create Quizzes
- Navigate to "Quizzes"
- Click "Generate Quiz"
- Select a note, difficulty, and number of questions
- Start the quiz and test your knowledge

### 5. Track Progress
- View your dashboard for analytics
- Check your study streak
- Review activity history
- Unlock achievements

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Google Gemini AI for powering the AI features
- MongoDB for the database
- Cloudinary for file storage
- All open-source libraries used in this project

## 📧 Support

For support, email support@studybuddy.ai or open an issue on GitHub.

---

**Built with ❤️ for students everywhere**
