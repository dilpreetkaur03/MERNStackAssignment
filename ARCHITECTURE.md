# System Architecture Documentation

## High-Level Architecture

Course Compass follows a **microservices architecture** pattern with a modern frontend built on Next.js and three independent backend services communicating through REST APIs.

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│                    Client (Web Browser)                         │
│                                                                 │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│              Frontend Layer (Next.js 15)                        │
│                                                                 │
│  • React 18 Components                                          │
│  • Zustand State Management                                     │
│  • React Query (Data Fetching & Caching)                        │
│  • Axios HTTP Client                                            │
│  • shadcn/ui Components                                         │
│                                                                 │
└────────┬──────────────┬─────────────────┬──────────────────────┘
         │              │                 │
         │              │                 │
    HTTP │ REST    HTTP │ REST       HTTP │ REST
         │              │                 │
         ▼              ▼                 ▼
┌────────────────┐ ┌──────────────┐ ┌──────────────────┐
│  Auth Service  │ │   Course     │ │   AI Service     │
│  (Port 5001)   │ │   Service    │ │   (Port 5003)    │
│                │ │  (Port 5002) │ │                  │
│ • JWT Auth     │ │  • CRUD      │ │  • Gemini AI     │
│ • bcrypt       │ │  • CSV Parse │ │  • Recommendations│
│ • Admin CRUD   │ │  • Search    │ │  • Mock Fallback │
│                │ │  • Cache     │ │                  │
└────────┬───────┘ └──────┬───────┘ └──────────────────┘
         │                │
         │                │
         ▼                ▼
┌─────────────────┐ ┌───────────────────────┐
│    MongoDB      │ │   Elasticsearch       │
│                 │ │   +  Redis Cache      │
│ • auth DB       │ │                       │
│ • courses DB    │ │ • Full-text search    │
│                 │ │ • Query cache         │
└─────────────────┘ └───────────────────────┘
```

## Design Principles

### 1. **Separation of Concerns**
Each service handles a specific domain:
- **Auth Service**: User authentication and authorization
- **Course Service**: Course data management
- **AI Service**: Machine learning and recommendations

### 2. **Loose Coupling**
Services are independent and communicate only through well-defined APIs. Each can be:
- Deployed separately
- Scaled independently
- Developed by different teams
- Updated without affecting others

### 3. **Single Responsibility**
Each component has one clear purpose:
- Components render UI
- Stores manage state
- API clients handle HTTP
- Services contain business logic

### 4. **Scalability First**
Architecture supports horizontal scaling:
- Stateless services
- Caching layer (Redis)
- Load balancing ready
- Database replication ready

## Technology Stack Rationale

### Frontend Choices

#### Next.js 15
**Why?**
- Server-side rendering for SEO
- Excellent developer experience
- Built-in routing
- API routes capability
- Great performance

#### Zustand for State Management
**Why NOT Redux?**
- Less boilerplate (50% less code)
- Simpler API
- Better TypeScript support
- No Provider wrapper needed
- Smaller bundle size

**Example Comparison:**

Redux:
```typescript
// 50+ lines of code
// actions, reducers, types, store configuration
```

Zustand:
```typescript
// 10 lines of code
const useStore = create((set) => ({
  user: null,
  login: (user) => set({ user }),
  logout: () => set({ user: null }),
}));
```

#### React Query for Data Fetching
**Benefits:**
- Automatic caching (reduces API calls by 60-80%)
- Background refetching
- Optimistic updates
- Request deduplication
- Pagination support

**Cache Strategy:**
```typescript
{
  staleTime: 5 * 60 * 1000,  // Data fresh for 5 min
  cacheTime: 10 * 60 * 1000, // Cache kept for 10 min
  retry: 2,                   // Retry failed requests
}
```

### Backend Choices

#### Microservices vs Monolith
**Why Microservices?**

| Aspect | Monolith | Microservices |
|--------|----------|---------------|
| Deployment | All or nothing | Independent |
| Scaling | Vertical only | Horizontal |
| Tech Stack | Locked in | Flexible |
| Team Size | Small teams | Large teams |
| Complexity | Simple | Complex |

**Our Decision:** Microservices
- Demonstrates enterprise patterns
- Better for large-scale applications
- Easier to scale specific components
- Real-world production scenario

#### Node.js + Express
**Why?**
- Same language as frontend (JavaScript/TypeScript)
- Large ecosystem (npm)
- Excellent for I/O operations
- JSON-native
- Active community

#### MongoDB
**Why NOT SQL?**
- Flexible schema for course data
- JSON-like documents
- Horizontal scaling with sharding
- Great for rapid development
- No migrations needed

**Schema Example:**
```javascript
{
  courseName: "Computer Science",
  prerequisites: ["Math", "Physics"],  // Array
  keywords: ["AI", "ML"],             // Array
  // Easy to add new fields without migrations
}
```

#### Elasticsearch
**Why?**
- **Fast**: Search 1M records in <100ms
- **Relevant**: Scoring and ranking
- **Flexible**: Fuzzy matching, synonyms
- **Scalable**: Distributed by design

**Search Quality:**
- MongoDB search: Basic text matching
- Elasticsearch: Advanced relevance, typo tolerance, phrase matching

#### Redis
**Why Cache?**
- **Speed**: RAM vs Disk (100x faster)
- **Cost**: Reduce database load
- **Scale**: Handle more users

**Cache Hit Rate:**
- Without cache: 100% DB queries
- With cache: 80% cache hits (5x fewer DB queries)

## Data Flow

### 1. User Login Flow

```
User → Frontend → Auth Service → MongoDB
                      ↓
                  Generate JWT
                      ↓
                  Return Token
                      ↓
             Store in localStorage
                      ↓
        Subsequent requests include token
```

### 2. Course Search Flow

```
User Search → Frontend
                ↓
          Check React Query Cache
                ↓
          [Cache Hit] → Return Cached
                ↓
          [Cache Miss] → API Request
                ↓
          Course Service
                ↓
          Check Redis Cache
                ↓
          [Cache Hit] → Return Cached
                ↓
          [Cache Miss] → Elasticsearch
                ↓
          Index and Search
                ↓
          Cache in Redis (5 min TTL)
                ↓
          Return Results
                ↓
          Cache in React Query
                ↓
          Display to User
```

### 3. CSV Upload Flow

```
Admin → Upload CSV → Course Service
                         ↓
                    Parse CSV
                         ↓
                    Validate Data
                         ↓
                    Insert to MongoDB
                         ↓
                    Index in Elasticsearch
                         ↓
                    Clear Redis Cache
                         ↓
                    Return Success
```

## Caching Strategy

### Multi-Level Caching

```
Level 1: Browser Cache (HTTP headers)
           ↓ (miss)
Level 2: React Query Cache (client-side, 5-10 min)
           ↓ (miss)
Level 3: Redis Cache (server-side, varies)
           ↓ (miss)
Level 4: MongoDB/Elasticsearch (database)
```

**Cache Invalidation:**
- Write operations clear relevant caches
- Time-based expiration (TTL)
- Manual invalidation when needed

## Security Architecture

### 1. Authentication Flow

```
Login → Validate Credentials → Hash Compare
                                    ↓
                              Generate JWT
                                    ↓
                            JWT = Header.Payload.Signature
                                    ↓
                            Sign with Secret Key
                                    ↓
                            Return to Client
                                    ↓
                        Store in localStorage
```

### 2. Request Authorization

```
API Request + JWT Token
        ↓
Middleware: Extract Token
        ↓
Verify Signature
        ↓
[Invalid] → 401 Unauthorized
        ↓
[Valid] → Decode Payload
        ↓
Attach User to Request
        ↓
Proceed to Route Handler
```

### 3. Password Security

```
Plain Password → bcrypt.hash(password, 10 rounds)
                        ↓
                  Generate Salt
                        ↓
                  Hash with Salt
                        ↓
              Store Hashed Password
              (Original password never stored)
```

**Why bcrypt?**
- Slow by design (prevents brute force)
- Automatic salt generation
- Future-proof (adjustable rounds)

## Scalability Patterns

### Horizontal Scaling

```
Load Balancer (Nginx)
        │
        ├──→ Auth Service Instance 1
        ├──→ Auth Service Instance 2
        └──→ Auth Service Instance 3
```

**How to Scale:**
```bash
# Using PM2
pm2 start server.js -i 4  # 4 instances

# Using Docker
docker-compose up --scale auth-service=3
```

### Database Scaling

```
Application
     │
     ├──→ Primary MongoDB (Writes)
     │
     └──→ Read Replicas (Reads)
          ├──→ Replica 1
          ├──→ Replica 2
          └──→ Replica 3
```

## Performance Optimizations

### 1. Frontend
- **Code Splitting**: Load only needed code
- **Image Optimization**: Next.js Image component
- **React Query**: Reduce API calls by 80%
- **Debouncing**: Reduce search API calls

### 2. Backend
- **Redis Caching**: 100x faster than DB
- **Elasticsearch**: 10x faster search
- **Connection Pooling**: Reuse DB connections
- **Async Processing**: Non-blocking operations

### 3. Database
- **Indexing**: Fast lookups
- **Projection**: Return only needed fields
- **Pagination**: Limit result size
- **Aggregation**: Server-side computation

## Deployment Architecture

### Development
```
Developer Machine
├── Frontend (localhost:9002)
├── Auth Service (localhost:5001)
├── Course Service (localhost:5002)
├── AI Service (localhost:5003)
├── MongoDB (localhost:27017)
├── Redis (localhost:6379)
└── Elasticsearch (localhost:9200)
```

### Production (Docker)
```
Docker Host
├── nginx (reverse proxy)
├── auth-service (3 replicas)
├── course-service (3 replicas)
├── ai-service (2 replicas)
├── mongodb (with replica set)
├── redis (with persistence)
└── elasticsearch (cluster)
```

## Future Architecture Enhancements

### 1. Event-Driven with Kafka
```
Course Upload → Kafka Topic → Multiple Consumers
                                 ├→ Elasticsearch
                                 ├→ Analytics
                                 └→ Email Service
```

### 2. GraphQL Gateway
```
Frontend → GraphQL Gateway → Multiple Services
                               ├→ Auth
                               ├→ Courses
                               └→ AI
```

### 3. Service Mesh
```
Istio/Linkerd
├── Traffic Management
├── Security (mTLS)
├── Observability
└── Resilience
```

## Monitoring & Observability

### Recommended Stack
```
Application → Prometheus → Grafana → Alerts
                │
                └→ Loki (Logs)
```

### Health Checks
Each service exposes `/health` endpoint:
```json
{
  "status": "healthy",
  "uptime": 3600,
  "memory": "45MB",
  "connections": {
    "mongodb": "connected",
    "redis": "connected"
  }
}
```

## Conclusion

This architecture balances:
- ✅ **Simplicity**: Easy to understand and develop
- ✅ **Scalability**: Grows with user base
- ✅ **Performance**: Fast response times
- ✅ **Maintainability**: Clear separation of concerns
- ✅ **Reliability**: Caching and fallbacks
- ✅ **Security**: JWT, bcrypt, validation

The design demonstrates enterprise-level thinking while remaining practical for real-world implementation.

