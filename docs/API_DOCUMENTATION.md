# API Documentation

## Overview

Complete API documentation for Course Compass microservices.

**Base URLs:**
- Auth Service: `http://localhost:5001/api/auth`
- Course Service: `http://localhost:5002/api/courses`
- AI Service: `http://localhost:5003/api/recommendations`

---

## Authentication Service API

### 1. Admin Signup

Create a new admin account.

**Endpoint:** `POST /api/auth/signup`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "admin@example.com",
  "password": "securePassword123",
  "role": "admin"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

**Error Responses:**
```json
// 400 Bad Request - Validation Error
{
  "success": false,
  "errors": [
    {
      "msg": "Password must be at least 6 characters",
      "param": "password"
    }
  ]
}

// 400 Bad Request - Email Already Exists
{
  "success": false,
  "message": "Admin with this email already exists"
}
```

---

### 2. Admin Login

Authenticate and receive JWT token.

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "securePassword123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

**Error Responses:**
```json
// 401 Unauthorized - Invalid Credentials
{
  "success": false,
  "message": "Invalid credentials"
}

// 401 Unauthorized - Account Deactivated
{
  "success": false,
  "message": "Account is deactivated. Please contact support."
}
```

---

### 3. Verify Token

Verify JWT token validity.

**Endpoint:** `GET /api/auth/verify`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Token is valid",
  "admin": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Not authorized, token failed"
}
```

---

### 4. Get Current Admin

Get logged-in admin details.

**Endpoint:** `GET /api/auth/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "admin@example.com",
    "role": "admin",
    "isActive": true,
    "lastLogin": "2024-11-02T10:30:00.000Z",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 5. Protected Route Demo

Example of protected admin-only route.

**Endpoint:** `GET /api/auth/admin-only`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "🎉 You have access to this protected admin route!",
  "admin": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

---

## Course Service API

### 1. Upload Courses (CSV)

Upload and process CSV file with course data.

**Endpoint:** `POST /api/courses/upload`

**Headers:**
```
Content-Type: multipart/form-data
```

**Request Body:**
```
file: <CSV file>
```

**CSV Format:**
```csv
Unique ID,Course Name,Course Code,University Code,University Name,...
CS101,Computer Science,BSc-CS,IU001,Innovate University,...
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Courses uploaded successfully",
  "count": 150,
  "data": [
    {
      "uniqueId": "CS101",
      "courseName": "Bachelor of Science in Computer Science",
      "universityCode": "IU001",
      "firstYearTuitionFee": 35000,
      "_id": "507f1f77bcf86cd799439011"
    }
  ]
}
```

**Error Responses:**
```json
// 400 Bad Request - No File
{
  "success": false,
  "message": "Please upload a CSV file"
}

// 400 Bad Request - Duplicate Courses
{
  "success": false,
  "message": "Some courses already exist in the database",
  "error": "Duplicate course IDs found"
}
```

---

### 2. Search Courses (Elasticsearch)

Full-text search with filters.

**Endpoint:** `GET /api/courses/search`

**Query Parameters:**
- `query` (string) - Search term
- `category` (string) - Course category/discipline
- `instructor` (string) - Professor name
- `courseLevel` (string) - Undergraduate, Postgraduate, etc.
- `page` (number) - Page number (default: 1)
- `limit` (number) - Results per page (default: 20)

**Example Request:**
```
GET /api/courses/search?query=computer science&courseLevel=Undergraduate&page=1&limit=10
```

**Response (200 OK):**
```json
{
  "success": true,
  "cached": false,
  "courses": [
    {
      "uniqueId": "CS101",
      "courseName": "Bachelor of Science in Computer Science",
      "universityName": "Innovate University",
      "courseLevel": "Undergraduate",
      "firstYearTuitionFee": 35000,
      "overviewDescription": "Comprehensive program focusing on AI...",
      "_score": 8.5
    }
  ],
  "total": 45,
  "page": 1,
  "totalPages": 5
}
```

**Fallback Response (When Elasticsearch unavailable):**
```json
{
  "success": true,
  "fallback": true,
  "message": "Using MongoDB fallback search",
  "courses": [...],
  "total": 45,
  "page": 1,
  "totalPages": 5
}
```

---

### 3. Get All Courses

Get paginated list of all courses.

**Endpoint:** `GET /api/courses`

**Query Parameters:**
- `page` (number) - Page number (default: 1)
- `limit` (number) - Results per page (default: 20)
- `courseLevel` (string) - Filter by level
- `universityCode` (string) - Filter by university

**Example Request:**
```
GET /api/courses?page=1&limit=20&courseLevel=Postgraduate
```

**Response (200 OK):**
```json
{
  "success": true,
  "cached": false,
  "courses": [
    {
      "uniqueId": "BA202",
      "courseName": "Master of Business Analytics",
      "universityCode": "IU001",
      "universityName": "Innovate University",
      "courseLevel": "Postgraduate",
      "firstYearTuitionFee": 45000,
      "durationMonths": 24
    }
  ],
  "total": 120,
  "page": 1,
  "totalPages": 6
}
```

**Cached Response:**
```json
{
  "success": true,
  "cached": true,
  "courses": [...],
  "total": 120,
  "page": 1,
  "totalPages": 6
}
```

---

### 4. Get Single Course

Get detailed information about a specific course.

**Endpoint:** `GET /api/courses/:id`

**Example Request:**
```
GET /api/courses/CS101
```

**Response (200 OK):**
```json
{
  "success": true,
  "cached": false,
  "data": {
    "uniqueId": "CS101",
    "courseName": "Bachelor of Science in Computer Science",
    "courseCode": "BSc-CS",
    "universityCode": "IU001",
    "universityName": "Innovate University",
    "departmentSchool": "School of Engineering",
    "disciplineMajor": "Computer Science",
    "specialization": "Artificial Intelligence",
    "courseLevel": "Undergraduate",
    "overviewDescription": "A comprehensive program...",
    "summary": "Core CS program with an AI focus.",
    "prerequisites": ["High School Math", "Physics"],
    "learningOutcomes": ["Develop complex software", "Design AI models"],
    "credits": 120,
    "durationMonths": 48,
    "firstYearTuitionFee": 35000,
    "totalTuitionFee": 140000,
    "tuitionFeeCurrency": "USD",
    "minimumIELTSScore": 6.5,
    "satRequired": true,
    "satScore": "1400",
    "partnerCourse": true,
    "acceptanceRate": 25,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Course not found"
}
```

---

### 5. Delete Course

Remove a course from the system.

**Endpoint:** `DELETE /api/courses/:id`

**Example Request:**
```
DELETE /api/courses/CS101
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Course deleted successfully"
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Course not found"
}
```

---

## AI Service API

### 1. Generate Course Recommendations

Get AI-powered course recommendations based on user preferences.

**Endpoint:** `POST /api/recommendations`

**Request Body:**
```json
{
  "description": "I'm interested in artificial intelligence and machine learning. I have a background in mathematics and want to pursue a Master's degree at a top university.",
  "preferences": {
    "topics": ["AI", "Machine Learning", "Data Science"],
    "skillLevel": "intermediate",
    "duration": "2 years",
    "budget": 50000
  },
  "skillLevel": "intermediate"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "mock": false,
  "suggestions": [
    {
      "courseName": "Master of Science in Artificial Intelligence",
      "universityName": "Stanford University",
      "matchScore": 95,
      "rationale": "Perfect match for your AI and ML interests. This program offers cutting-edge research opportunities and is taught by leading experts in the field. Your mathematics background aligns well with the program requirements."
    },
    {
      "courseName": "Master of Data Science",
      "universityName": "MIT",
      "matchScore": 92,
      "rationale": "Excellent program combining machine learning with practical data science skills. Your intermediate level is ideal for this program's curriculum."
    },
    {
      "courseName": "MSc in Machine Learning",
      "universityName": "Carnegie Mellon University",
      "matchScore": 90,
      "rationale": "World-renowned ML program with strong emphasis on practical applications. Perfect for someone with your mathematical background."
    },
    {
      "courseName": "Master of Artificial Intelligence",
      "universityName": "Georgia Tech",
      "matchScore": 88,
      "rationale": "Affordable online program without compromising quality. Fits well within your budget while offering comprehensive AI education."
    }
  ]
}
```

**Mock Response (When Gemini API not configured):**
```json
{
  "success": true,
  "mock": true,
  "message": "Recommendations generated using mock data (Gemini API not configured)",
  "suggestions": [...]
}
```

**Error Response (400):**
```json
{
  "success": false,
  "errors": [
    {
      "msg": "Description is required",
      "param": "description"
    },
    {
      "msg": "Description must be at least 10 characters long",
      "param": "description"
    }
  ]
}
```

---

### 2. Check AI Service Status

Check if Gemini AI is configured and ready.

**Endpoint:** `GET /api/recommendations/status`

**Response (200 OK) - Configured:**
```json
{
  "success": true,
  "geminiConfigured": true,
  "message": "Gemini AI is configured and ready"
}
```

**Response (200 OK) - Not Configured:**
```json
{
  "success": true,
  "geminiConfigured": false,
  "message": "Using mock recommendations (Gemini API not configured)"
}
```

---

## Health Checks

All services expose a health check endpoint.

**Endpoints:**
- `GET /health` (Auth Service - Port 5001)
- `GET /health` (Course Service - Port 5002)
- `GET /health` (AI Service - Port 5003)

**Response (200 OK):**
```json
{
  "success": true,
  "service": "Auth Service",
  "status": "healthy",
  "timestamp": "2024-11-02T10:30:00.000Z"
}
```

---

## Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Validation Error |
| 401 | Unauthorized - Authentication Required |
| 403 | Forbidden - Insufficient Permissions |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## Rate Limiting

API requests are rate-limited to prevent abuse:
- **Default**: 100 requests per minute per IP
- **Auth endpoints**: 5 login attempts per minute per IP

---

## CORS Configuration

All services allow requests from:
- `http://localhost:9002` (Development)
- Configure `FRONTEND_URL` environment variable for production

---

## Authentication

Protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

Token expires after 7 days (configurable via `JWT_EXPIRE` env var).

---

## Caching

Course Service implements Redis caching:
- **Course listings**: Cached for 10 minutes
- **Single course**: Cached for 1 hour
- **Search results**: Cached for 5 minutes

Cached responses include `"cached": true` in the response.

---

## Testing with cURL

### Login Example
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'
```

### Search Courses Example
```bash
curl "http://localhost:5002/api/courses/search?query=computer%20science&limit=5"
```

### Get Recommendations Example
```bash
curl -X POST http://localhost:5003/api/recommendations \
  -H "Content-Type: application/json" \
  -d '{"description":"I want to study AI and machine learning"}'
```

---

## Postman Collection

Import this collection to test all endpoints: [Download Postman Collection](./postman_collection.json)

---

## Support

For API support, contact: api-support@coursecompass.com

