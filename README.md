# Course Compass 🧭

> A full-stack MERN application with microservices architecture for course discovery and management

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-green.svg)](https://nodejs.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15.x-black.svg)](https://nextjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green.svg)](https://www.mongodb.com/)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Documentation](#documentation)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Docker Deployment](#docker-deployment)
- [Development](#development)
- [Testing](#testing)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

Course Compass is a modern course discovery platform built with microservices architecture. It enables universities to manage course catalogs while providing students with powerful search capabilities and AI-powered course recommendations.

### Key Highlights

- **Microservices Architecture**: Three independent services (Auth, Courses, AI)
- **Advanced Search**: Elasticsearch-powered full-text search with Redis caching
- **AI Recommendations**: Google Gemini AI integration for personalized course suggestions
- **State Management**: Zustand + React Query for optimal performance
- **Production Ready**: Docker, CI/CD pipeline, comprehensive documentation

## ✨ Features

### Admin Features
- 🔐 **Secure Authentication** - JWT-based admin login with bcrypt password hashing
- 📤 **CSV Upload** - Bulk course data upload with automatic parsing and validation
- 🎛️ **Dashboard** - Manage courses and view analytics

### User Features
- 🔍 **Advanced Search** - Full-text search powered by Elasticsearch
- 🎯 **Smart Filters** - Filter by university, level, tuition, and more
- 🤖 **AI Course Match** - Get personalized course recommendations using AI
- ⚡ **Fast Performance** - Redis caching for instant results
- 📱 **Responsive Design** - Beautiful UI with shadcn/ui components

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js)                   │
│              Zustand + React Query + Axios                  │
└────────────┬────────────┬───────────────┬──────────────────┘
             │            │               │
             ▼            ▼               ▼
┌────────────────┐ ┌────────────┐ ┌─────────────────┐
│  Auth Service  │ │   Course   │ │   AI Service    │
│   (Port 5001)  │ │  Service   │ │   (Port 5003)   │
│                │ │ (Port 5002)│ │                 │
│  • JWT Auth    │ │  • CSV     │ │  • Gemini AI    │
│  • bcrypt      │ │  • Search  │ │  • Mock Fallback│
└───────┬────────┘ └─────┬──────┘ └─────────────────┘
        │                │
        ▼                ▼
  ┌─────────┐   ┌────────────────┐
  │ MongoDB │   │  Elasticsearch │
  │         │   │  +   Redis     │
  └─────────┘   └────────────────┘
```

### Microservices

1. **Auth Service** (Node.js + Express)
   - Admin authentication and authorization
   - JWT token generation and validation
   - Secure password hashing with bcrypt

2. **Course Service** (Node.js + Express)
   - Course CRUD operations
   - CSV file upload and parsing
   - Elasticsearch integration for search
   - Redis caching layer

3. **AI Service** (Node.js + Express)
   - Google Gemini AI integration
   - Course recommendation engine
   - Mock fallback for development

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15 (React 18)
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **HTTP Client**: Axios
- **UI Components**: shadcn/ui (Radix UI)
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form + Zod validation

### Backend
- **Runtime**: Node.js 18
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose ODM
- **Search**: Elasticsearch 8.11
- **Caching**: Redis 7
- **Authentication**: JWT + bcryptjs
- **File Upload**: Multer
- **CSV Parsing**: csv-parser
- **AI**: Google Generative AI (Gemini)

### DevOps
- **Containerization**: Docker + Docker Compose
- **CI/CD**: GitHub Actions (documented)
- **Process Manager**: PM2
- **Reverse Proxy**: Nginx
- **SSL**: Let's Encrypt (Certbot)

## 📦 Prerequisites

- **Node.js** 18.x or higher
- **MongoDB** 7.0 or higher
- **Redis** 7.x or higher
- **Elasticsearch** 8.11 or higher (optional, has fallback)
- **Docker** & Docker Compose (for containerized deployment)
- **Gemini API Key** (optional, has mock fallback)

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd course-compass

# Start all services with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Access the application
# Frontend: http://localhost:9002
# Auth API: http://localhost:5001
# Course API: http://localhost:5002
# AI API: http://localhost:5003
```

### Option 2: Manual Setup

#### 1. Install Dependencies

```bash
# Install MongoDB, Redis, and Elasticsearch
# (Instructions vary by OS)

# Frontend dependencies
npm install

# Backend services
cd backend/auth-service && npm install
cd ../course-service && npm install
cd ../ai-service && npm install
```

#### 2. Configure Environment Variables

```bash
# Auth Service
cd backend/auth-service
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Course Service
cd ../course-service
cp .env.example .env
# Edit .env with MongoDB, Redis, and Elasticsearch URLs

# AI Service
cd ../ai-service
cp .env.example .env
# Edit .env with your Gemini API key

# Frontend
cd ../../
# Create .env.local if needed
```

#### 3. Start Services

```bash
# Terminal 1: Auth Service
cd backend/auth-service
npm run dev

# Terminal 2: Course Service
cd backend/course-service
npm run dev

# Terminal 3: AI Service
cd backend/ai-service
npm run dev

# Terminal 4: Frontend
npm run dev
```

#### 4. Access Application

- **Frontend**: http://localhost:9002
- **Auth API**: http://localhost:5001
- **Course API**: http://localhost:5002
- **AI API**: http://localhost:5003

## 📁 Project Structure

```
course-compass/
├── backend/                    # Backend microservices
│   ├── auth-service/          # Authentication service
│   │   ├── src/
│   │   │   ├── config/        # Database configuration
│   │   │   ├── controllers/   # Route controllers
│   │   │   ├── middleware/    # Auth middleware
│   │   │   ├── models/        # Mongoose models
│   │   │   ├── routes/        # API routes
│   │   │   ├── utils/         # Utilities (JWT)
│   │   │   └── server.js      # Entry point
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   ├── course-service/        # Course management service
│   │   ├── src/
│   │   │   ├── config/        # DB, ES, Redis config
│   │   │   ├── controllers/   # Route controllers
│   │   │   ├── models/        # Course model
│   │   │   ├── routes/        # API routes
│   │   │   ├── services/      # Elasticsearch service
│   │   │   ├── utils/         # CSV parser
│   │   │   └── server.js      # Entry point
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   └── ai-service/            # AI recommendation service
│       ├── src/
│       │   ├── config/        # Gemini AI config
│       │   ├── controllers/   # Recommendation controller
│       │   ├── routes/        # API routes
│       │   ├── utils/         # Mock recommendations
│       │   └── server.js      # Entry point
│       ├── Dockerfile
│       └── package.json
│
├── src/                       # Frontend source
│   ├── app/                   # Next.js app directory
│   │   ├── admin/            # Admin pages
│   │   ├── course-match/     # AI matching page
│   │   ├── courses/          # Course pages
│   │   └── page.tsx          # Home page
│   │
│   ├── components/            # React components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── course-card.tsx
│   │   ├── header.tsx
│   │   └── providers.tsx
│   │
│   ├── lib/                   # Libraries and utilities
│   │   ├── api/              # API client functions
│   │   │   ├── auth.ts
│   │   │   ├── courses.ts
│   │   │   ├── recommendations.ts
│   │   │   └── config.ts
│   │   ├── data/             # Static data
│   │   ├── queryClient.ts    # React Query config
│   │   ├── types.ts          # TypeScript types
│   │   └── utils.ts
│   │
│   ├── store/                 # Zustand stores
│   │   ├── authStore.ts
│   │   ├── courseStore.ts
│   │   └── index.ts
│   │
│   └── hooks/                 # Custom React hooks
│       ├── use-debounce.ts
│       ├── use-mobile.tsx
│       └── use-toast.ts
│
├── docs/                      # Documentation
│   ├── API_DOCUMENTATION.md   # Complete API docs
│   ├── CICD_PIPELINE.md       # CI/CD guide
│   ├── DEPLOYMENT.md          # Deployment guide
│   ├── KAFKA_ARCHITECTURE.md  # Kafka integration
│   └── blueprint.md           # Original blueprint
│
├── docker-compose.yml         # Docker orchestration
├── ecosystem.config.js        # PM2 configuration
├── package.json               # Frontend dependencies
└── README.md                  # This file
```

## 📚 Documentation

Comprehensive documentation is available in the `docs/` directory:

- **[API Documentation](docs/API_DOCUMENTATION.md)** - Complete API reference
- **[CI/CD Pipeline](docs/CICD_PIPELINE.md)** - Continuous integration and deployment
- **[Deployment Guide](docs/DEPLOYMENT.md)** - Linux server hosting guide
- **[Kafka Architecture](docs/KAFKA_ARCHITECTURE.md)** - Event-driven architecture with Kafka
- **[Backend README](backend/README.md)** - Backend services overview

## 🔧 Environment Variables

### Auth Service
```env
PORT=5001
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/course_compass_auth
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:9002
```

### Course Service
```env
PORT=5002
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/course_compass_courses
ELASTICSEARCH_URL=http://localhost:9200
REDIS_URL=redis://localhost:6379
FRONTEND_URL=http://localhost:9002
```

### AI Service
```env
PORT=5003
NODE_ENV=production
GEMINI_API_KEY=your_gemini_api_key
FRONTEND_URL=http://localhost:9002
```

### Frontend
```env
NEXT_PUBLIC_AUTH_SERVICE_URL=http://localhost:5001
NEXT_PUBLIC_COURSE_SERVICE_URL=http://localhost:5002
NEXT_PUBLIC_AI_SERVICE_URL=http://localhost:5003
```

## 📡 API Documentation

Full API documentation with examples: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)

### Quick Reference

**Auth Service** (`http://localhost:5001/api/auth`)
- `POST /signup` - Register admin
- `POST /login` - Login admin
- `GET /verify` - Verify token
- `GET /me` - Get current admin

**Course Service** (`http://localhost:5002/api/courses`)
- `POST /upload` - Upload CSV
- `GET /search` - Search courses (Elasticsearch)
- `GET /` - Get all courses
- `GET /:id` - Get single course
- `DELETE /:id` - Delete course

**AI Service** (`http://localhost:5003/api/recommendations`)
- `POST /` - Get recommendations
- `GET /status` - Check AI status

## 🐳 Docker Deployment

### Build and Run

```bash
# Build all images
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Individual Service Management

```bash
# Restart a specific service
docker-compose restart auth-service

# View logs for specific service
docker-compose logs -f course-service

# Execute command in container
docker-compose exec course-service sh
```

## 💻 Development

### Frontend Development

```bash
# Start Next.js development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

### Backend Development

```bash
# Start with nodemon (auto-reload)
cd backend/auth-service
npm run dev

# Start production
npm start
```

### Code Quality

```bash
# TypeScript type checking
npm run typecheck

# Linting
npm run lint
```

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## 🎯 Key Features Explained

### 1. State Management (Zustand)

**Why Zustand?**
- Lightweight (< 1KB)
- No boilerplate like Redux
- Great TypeScript support
- Simple API

Example usage:
```typescript
import { useAuthStore } from '@/store';

function Component() {
  const { user, login, logout } = useAuthStore();
  // ...
}
```

### 2. Client-Side Caching (React Query)

**Benefits:**
- Automatic caching and background refetching
- Request deduplication
- Optimistic updates
- Automatic garbage collection
- Window focus refetching

Example usage:
```typescript
const { data, isLoading } = useQuery({
  queryKey: ['courses', filters],
  queryFn: () => searchCourses(filters),
  staleTime: 5 * 60 * 1000, // 5 minutes
});
```

### 3. Elasticsearch Integration

**Why Elasticsearch?**
- Fast full-text search
- Fuzzy matching
- Relevance scoring
- Faceted search

**Fallback:** Falls back to MongoDB text search if Elasticsearch is unavailable.

### 4. Redis Caching

**Cache Strategy:**
- Course listings: 10 minutes
- Single course: 1 hour
- Search results: 5 minutes

**Benefits:**
- Reduced database load
- Faster response times
- Better scalability

## 🔒 Security Features

- ✅ JWT authentication with secure tokens
- ✅ Password hashing with bcrypt (10 rounds)
- ✅ CORS configuration
- ✅ Input validation with express-validator
- ✅ SQL injection prevention (Mongoose)
- ✅ Rate limiting ready (documented)
- ✅ Helmet headers (ready to add)
- ✅ Environment variable protection

## 🚧 Future Enhancements

- [ ] Unit and integration tests
- [ ] Role-based access control (RBAC)
- [ ] Course reviews and ratings
- [ ] Advanced analytics dashboard
- [ ] Kafka integration for event streaming
- [ ] GraphQL API
- [ ] Mobile application
- [ ] Multi-language support

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

Built as part of a MERN stack microservices assessment demonstrating:
- Full-stack development expertise
- Microservices architecture
- DevOps best practices
- Modern frontend patterns
- Production-ready code

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for beautiful UI components
- [Next.js](https://nextjs.org/) team for the amazing framework
- [Vercel](https://vercel.com/) for hosting and deployment tools
- Google for Gemini AI API
- Open source community for excellent tools and libraries

## 📞 Support

For questions or support:
- 📧 Email: support@coursecompass.example.com
- 📝 Documentation: [docs/](docs/)
- 🐛 Issues: GitHub Issues
- 💬 Discussions: GitHub Discussions

---

**Built with ❤️ using MERN Stack + Microservices Architecture**
