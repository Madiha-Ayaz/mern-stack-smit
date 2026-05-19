# StudyBuddy AI - Server

Backend API for StudyBuddy AI learning platform.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file with required variables (see `.env.example`)

3. Start development server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/forgot-password` - Request password reset
- `PUT /api/auth/reset-password/:token` - Reset password

### Notes
- `POST /api/notes/upload` - Upload note
- `GET /api/notes` - Get all user notes
- `GET /api/notes/:id` - Get single note
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note

### Summaries
- `POST /api/summary/generate` - Generate AI summary
- `GET /api/summary` - Get all summaries
- `GET /api/summary/note/:noteId` - Get note summaries
- `GET /api/summary/:id` - Get single summary
- `DELETE /api/summary/:id` - Delete summary

### Quizzes
- `POST /api/quiz/generate` - Generate AI quiz
- `GET /api/quiz` - Get all quizzes
- `GET /api/quiz/:id` - Get single quiz
- `POST /api/quiz/:id/submit` - Submit quiz attempt
- `GET /api/quiz/:id/attempts` - Get quiz attempts
- `DELETE /api/quiz/:id` - Delete quiz

### History
- `GET /api/history` - Get activity history
- `GET /api/history/stats` - Get history statistics
- `GET /api/history/:id` - Get history item
- `DELETE /api/history/:id` - Delete history item
- `DELETE /api/history` - Clear all history

### Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update profile
- `POST /api/profile/avatar` - Upload avatar
- `PUT /api/profile/preferences` - Update preferences
- `GET /api/profile/stats` - Get user statistics
- `GET /api/profile/motivation` - Get motivational message
- `POST /api/profile/achievement` - Add achievement

## Environment Variables

See `.env.example` for required environment variables.

## Deployment

### Railway
1. Connect GitHub repository
2. Set root directory to `server`
3. Add environment variables
4. Deploy

### Render
1. Create new Web Service
2. Connect repository
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add environment variables
6. Deploy
