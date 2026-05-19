# StudyBuddy AI - Client

Frontend React application for StudyBuddy AI learning platform.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

3. Start development server:
```bash
npm run dev
```

## Build for Production

```bash
npm run build
```

## Deployment

### Vercel
1. Push code to GitHub
2. Import repository in Vercel
3. Set root directory to `client`
4. Add environment variable: `VITE_API_URL=your_backend_url/api`
5. Deploy

### Netlify
1. Push code to GitHub
2. Create new site from Git
3. Set base directory to `client`
4. Set build command: `npm run build`
5. Set publish directory: `dist`
6. Add environment variable: `VITE_API_URL`
7. Deploy

## Features

- 🎨 Modern UI with Tailwind CSS
- ✨ Smooth animations with Framer Motion
- 📱 Fully responsive design
- 🔐 Secure authentication
- 📊 Interactive charts and analytics
- 🤖 AI-powered features
- 🎯 Quiz system with timer
- 📝 Note management
- 📈 Progress tracking

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- Framer Motion
- React Router DOM
- Axios
- Recharts
- React Hot Toast
- Lucide React Icons
