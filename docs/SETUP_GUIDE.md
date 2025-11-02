# Setup Guide

## Quick Setup Instructions

Follow these steps to get Course Compass running on your local machine.

## Prerequisites

Make sure you have the following installed:

- **Node.js 18+**: [Download](https://nodejs.org/)
- **MongoDB 7+**: [Download](https://www.mongodb.com/try/download/community)
- **Redis 7+**: [Download](https://redis.io/download)
- **Elasticsearch 8+** (Optional): [Download](https://www.elastic.co/downloads/elasticsearch)

## Setup Steps

### 1. Install Prerequisites

#### macOS (using Homebrew)
```bash
# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0

# Install Redis
brew install redis
brew services start redis

# Install Elasticsearch (optional)
brew tap elastic/tap
brew install elastic/tap/elasticsearch-full
brew services start elasticsearch-full
```

#### Ubuntu/Debian
```bash
# Install MongoDB
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod

# Install Redis
sudo apt install -y redis-server
sudo systemctl start redis-server

# Install Elasticsearch (optional)
wget -qO - https://artifacts.elastic.co/GPG-KEY-elasticsearch | sudo gpg --dearmor -o /usr/share/keyrings/elasticsearch-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/elasticsearch-keyring.gpg] https://artifacts.elastic.co/packages/8.x/apt stable main" | sudo tee /etc/apt/sources.list.d/elastic-8.x.list
sudo apt-get update
sudo apt-get install -y elasticsearch
sudo systemctl start elasticsearch
```

#### Windows
- Download and install MongoDB from [official website](https://www.mongodb.com/try/download/community)
- Download and install Redis from [GitHub](https://github.com/microsoftarchive/redis/releases)
- Download and install Elasticsearch from [official website](https://www.elastic.co/downloads/elasticsearch)

### 2. Clone Repository

```bash
git clone <your-repository-url>
cd course-compass
```

### 3. Setup Environment Variables

```bash
# Frontend
cp .env.example .env.local

# Auth Service
cd backend/auth-service
cp .env.example .env
# Edit .env and set JWT_SECRET to a secure random string

# Course Service
cd ../course-service
cp .env.example .env
# Edit .env if needed

# AI Service
cd ../ai-service
cp .env.example .env
# Edit .env and add your Gemini API key (optional)
# Get key from: https://makersuite.google.com/app/apikey

cd ../..
```

### 4. Install Dependencies

```bash
# Frontend dependencies
npm install

# Backend services
cd backend/auth-service
npm install

cd ../course-service
npm install

cd ../ai-service
npm install

cd ../..
```

### 5. Start Services

#### Option A: Manual Start (Recommended for Development)

Open 4 terminal windows:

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

#### Option B: Docker Compose (Easiest)

```bash
# Start all services with Docker
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### 6. Verify Installation

Open your browser and visit:

- **Frontend**: http://localhost:9002
- **Auth Service Health**: http://localhost:5001/health
- **Course Service Health**: http://localhost:5002/health
- **AI Service Health**: http://localhost:5003/health

All health endpoints should return:
```json
{
  "success": true,
  "service": "Service Name",
  "status": "healthy",
  "timestamp": "..."
}
```

## Initial Admin Setup

### 1. Create Admin Account

**Using cURL:**
```bash
curl -X POST http://localhost:5001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "Admin@123"
  }'
```

**Using Postman or Thunder Client:**
- Method: POST
- URL: http://localhost:5001/api/auth/signup
- Body (JSON):
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "Admin@123"
}
```

### 2. Login to Dashboard

1. Go to http://localhost:9002/admin/login
2. Login with your credentials:
   - Email: admin@example.com
   - Password: Admin@123

### 3. Upload Sample Courses

1. Navigate to http://localhost:9002/admin/dashboard
2. Download the course template CSV
3. Fill in course data or use sample data
4. Upload the CSV file

Sample CSV format:
```csv
Unique ID,Course Name,Course Code,University Code,University Name,Course Level,First Year Tuition Fee
CS101,Computer Science,BSc-CS,IU001,Innovate University,Undergraduate,35000
BA202,Business Analytics,MSc-BA,IU001,Innovate University,Postgraduate,45000
```

## Testing the Features

### 1. Search Courses
- Go to http://localhost:9002
- Use the search bar to find courses
- Apply filters (university, level, tuition)

### 2. AI Course Match
- Go to http://localhost:9002/course-match
- Enter your interests and preferences
- Click "Find My Courses"
- View AI-generated recommendations

### 3. View Course Details
- Click on any course card
- View detailed information

## Troubleshooting

### Port Already in Use
```bash
# Find process using port
lsof -i :5001  # macOS/Linux
netstat -ano | findstr :5001  # Windows

# Kill process
kill -9 <PID>  # macOS/Linux
taskkill /PID <PID> /F  # Windows
```

### MongoDB Connection Error
```bash
# Check if MongoDB is running
mongosh  # Should connect successfully

# Start MongoDB
brew services start mongodb-community@7.0  # macOS
sudo systemctl start mongod  # Linux
```

### Redis Connection Error
```bash
# Check if Redis is running
redis-cli ping  # Should return PONG

# Start Redis
brew services start redis  # macOS
sudo systemctl start redis-server  # Linux
```

### Elasticsearch Not Working
The application will work without Elasticsearch! It will automatically fall back to MongoDB search. To use Elasticsearch:

```bash
# Check if Elasticsearch is running
curl http://localhost:9200  # Should return JSON response

# Start Elasticsearch
brew services start elasticsearch-full  # macOS
sudo systemctl start elasticsearch  # Linux
```

### Dependencies Installation Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

After setup, you can:

1. **Explore the Application**
   - Browse courses
   - Try the AI recommendations
   - Use the admin dashboard

2. **Read Documentation**
   - [API Documentation](./API_DOCUMENTATION.md)
   - [Architecture Guide](../README.md#architecture)
   - [DevOps Guide](./DEPLOYMENT.md)

3. **Development**
   - Add more features
   - Customize the UI
   - Implement tests

4. **Deployment**
   - Follow [Deployment Guide](./DEPLOYMENT.md)
   - Use Docker for production
   - Setup CI/CD pipeline

## Support

If you encounter any issues:

1. Check the [Troubleshooting](#troubleshooting) section
2. Review service logs for error messages
3. Ensure all prerequisites are properly installed
4. Check environment variables are correctly set

## Success Indicators

You'll know setup is successful when:

- ✅ All 4 services are running without errors
- ✅ Health check endpoints return success
- ✅ You can login to admin dashboard
- ✅ You can search for courses
- ✅ AI recommendations work
- ✅ No errors in browser console

Congratulations! You're all set! 🎉

