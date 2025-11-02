# Course Compass - Backend Microservices

This directory contains three microservices that power the Course Compass application:

1. **Auth Service** (Port 5001) - Admin authentication with JWT
2. **Course Service** (Port 5002) - Course management with Elasticsearch & Redis
3. **AI Service** (Port 5003) - AI-powered course recommendations using Google Gemini

## 🏗️ Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Auth      │     │   Course    │     │    AI       │
│  Service    │     │  Service    │     │  Service    │
│  (5001)     │     │  (5002)     │     │  (5003)     │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                    │
       ├───────────────────┼────────────────────┤
       │                   │                    │
   ┌───▼────┐      ┌───────▼────────┐     ┌────▼────┐
   │MongoDB │      │  Elasticsearch  │     │ Gemini  │
   │        │      │     & Redis     │     │   API   │
   └────────┘      └─────────────────┘     └─────────┘
```

## 🚀 Quick Start

### Using Docker Compose (Recommended)

```bash
# From project root
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Manual Setup

Each service can be run independently:

```bash
# 1. Start MongoDB, Redis, and Elasticsearch
# (Install locally or use Docker)

# 2. Auth Service
cd backend/auth-service
npm install
cp .env.example .env
npm run dev

# 3. Course Service
cd backend/course-service
npm install
cp .env.example .env
npm run dev

# 4. AI Service
cd backend/ai-service
npm install
cp .env.example .env
npm run dev
```

## 📋 Environment Variables

### Auth Service (.env)
```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/course_compass_auth
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:9002
```

### Course Service (.env)
```env
PORT=5002
MONGODB_URI=mongodb://localhost:27017/course_compass_courses
ELASTICSEARCH_URL=http://localhost:9200
REDIS_URL=redis://localhost:6379
FRONTEND_URL=http://localhost:9002
```

### AI Service (.env)
```env
PORT=5003
GEMINI_API_KEY=your_gemini_api_key
FRONTEND_URL=http://localhost:9002
```

## 🐳 Docker Instructions

### Build Individual Services

```bash
# Auth Service
docker build -t course-compass-auth ./backend/auth-service

# Course Service
docker build -t course-compass-course ./backend/course-service

# AI Service
docker build -t course-compass-ai ./backend/ai-service
```

### Run Individual Services

```bash
# Auth Service
docker run -p 5001:5001 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/course_compass_auth \
  -e JWT_SECRET=secret \
  course-compass-auth

# Course Service
docker run -p 5002:5002 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/course_compass_courses \
  -e REDIS_URL=redis://host.docker.internal:6379 \
  -e ELASTICSEARCH_URL=http://host.docker.internal:9200 \
  course-compass-course

# AI Service
docker run -p 5003:5003 \
  -e GEMINI_API_KEY=your_key \
  course-compass-ai
```

## 📡 API Endpoints

### Auth Service (5001)
- `POST /api/auth/signup` - Register admin
- `POST /api/auth/login` - Login admin
- `GET /api/auth/verify` - Verify token
- `GET /api/auth/me` - Get current admin
- `GET /api/auth/admin-only` - Protected route demo

### Course Service (5002)
- `POST /api/courses/upload` - Upload CSV with courses
- `GET /api/courses/search` - Search courses (Elasticsearch)
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get single course
- `DELETE /api/courses/:id` - Delete course

### AI Service (5003)
- `POST /api/recommendations` - Generate course recommendations
- `GET /api/recommendations/status` - Check AI service status

## 🔧 Technologies Used

- **Node.js & Express** - Server framework
- **MongoDB & Mongoose** - Database
- **Elasticsearch** - Full-text search
- **Redis** - Caching layer
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Google Gemini AI** - Course recommendations
- **Multer & csv-parser** - File upload and parsing

## 📊 Health Checks

All services expose a `/health` endpoint:

```bash
curl http://localhost:5001/health  # Auth Service
curl http://localhost:5002/health  # Course Service
curl http://localhost:5003/health  # AI Service
```

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test
```

## 🔒 Security Considerations

1. **JWT Secrets**: Change `JWT_SECRET` in production
2. **MongoDB**: Use authentication in production
3. **CORS**: Configure `FRONTEND_URL` properly
4. **API Keys**: Store `GEMINI_API_KEY` securely
5. **Rate Limiting**: Add rate limiting for production
6. **Input Validation**: All endpoints validate input

## 📝 Notes

- Auth Service uses bcrypt for password hashing (10 rounds)
- Course Service uses Redis for caching with appropriate TTLs
- Elasticsearch fallback to MongoDB if unavailable
- AI Service falls back to mock recommendations if Gemini not configured
- All services include error handling and logging

