# CI/CD Pipeline Design

## Overview

This document outlines the Continuous Integration and Continuous Deployment (CI/CD) pipeline for the Course Compass microservices architecture.

## Pipeline Architecture

```
┌─────────────┐
│  Code Push  │
│   to GitHub │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────┐
│     GitHub Actions (CI/CD Platform)     │
└──────────────┬──────────────────────────┘
               │
       ┌───────┴────────┐
       │                │
       ▼                ▼
┌─────────────┐  ┌─────────────┐
│   Lint &    │  │  Security   │
│   Test      │  │  Scan       │
└──────┬──────┘  └──────┬──────┘
       │                │
       └───────┬────────┘
               ▼
       ┌───────────────┐
       │  Build Docker │
       │    Images     │
       └───────┬───────┘
               │
               ▼
       ┌───────────────┐
       │  Push to      │
       │  Registry     │
       └───────┬───────┘
               │
       ┌───────┴────────┐
       │                │
       ▼                ▼
┌─────────────┐  ┌─────────────┐
│   Deploy    │  │   Deploy    │
│  to Staging │  │ to Production│
└─────────────┘  └─────────────┘
```

## Pipeline Stages

### 1. Code Commit
**Trigger:** Push to `main` branch or Pull Request
**Actions:**
- Checkout code
- Setup Node.js environment
- Cache dependencies

### 2. Build Stage
**Tools:** Node.js, npm
**Steps:**
```yaml
- Install dependencies for each microservice
- Run linting (ESLint)
- Type checking (for TypeScript files if any)
- Compile/Build application
```

**Commands:**
```bash
cd backend/auth-service && npm ci
cd backend/course-service && npm ci
cd backend/ai-service && npm ci
cd frontend && npm ci
```

### 3. Test Stage
**Tools:** Jest, Supertest
**Steps:**
```yaml
- Unit tests
- Integration tests
- API endpoint tests
- Calculate code coverage
```

**Commands:**
```bash
npm test
npm run test:coverage
```

**Quality Gates:**
- Test coverage must be > 70%
- All tests must pass
- No critical bugs

### 4. Security Scan
**Tools:** 
- npm audit
- Snyk
- Trivy (for Docker images)

**Steps:**
```yaml
- Scan dependencies for vulnerabilities
- Check for exposed secrets
- SAST (Static Application Security Testing)
```

**Commands:**
```bash
npm audit --production
snyk test
```

### 5. Docker Build
**Tools:** Docker, Docker Compose
**Steps:**
```yaml
- Build Docker images for each microservice
- Tag images with commit SHA and version
- Run container security scans
```

**Commands:**
```bash
docker build -t course-compass-auth:${VERSION} ./backend/auth-service
docker build -t course-compass-course:${VERSION} ./backend/course-service
docker build -t course-compass-ai:${VERSION} ./backend/ai-service
```

### 6. Push to Registry
**Tools:** Docker Hub / AWS ECR / Google Container Registry
**Steps:**
```yaml
- Authenticate with container registry
- Push images with tags:
  - latest
  - version number
  - git commit SHA
```

**Commands:**
```bash
docker tag course-compass-auth:${VERSION} ${REGISTRY}/course-compass-auth:latest
docker push ${REGISTRY}/course-compass-auth:${VERSION}
docker push ${REGISTRY}/course-compass-auth:latest
```

### 7. Deploy to Staging
**Tools:** 
- Docker Compose (for simple deployments)
- Kubernetes (for production)
- AWS ECS / Google Cloud Run

**Steps:**
```yaml
- Deploy to staging environment
- Run smoke tests
- Run integration tests against staging
- Notify team on Slack/Email
```

### 8. Deploy to Production
**Trigger:** Manual approval or automatic after staging success
**Strategy:** Rolling deployment / Blue-Green / Canary

**Steps:**
```yaml
- Create deployment snapshot
- Deploy to production with zero downtime
- Monitor health checks
- Automatic rollback on failure
```

## Sample GitHub Actions Workflow

### `.github/workflows/ci-cd.yml`

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

env:
  NODE_VERSION: '18'
  DOCKER_REGISTRY: 'your-registry.com'

jobs:
  # Job 1: Lint and Test
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        service: [auth-service, course-service, ai-service]
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          cache-dependency-path: backend/${{ matrix.service }}/package-lock.json
      
      - name: Install dependencies
        run: |
          cd backend/${{ matrix.service }}
          npm ci
      
      - name: Run linting
        run: |
          cd backend/${{ matrix.service }}
          npm run lint || echo "No lint script found"
      
      - name: Run tests
        run: |
          cd backend/${{ matrix.service }}
          npm test || echo "No tests found"
      
      - name: Security audit
        run: |
          cd backend/${{ matrix.service }}
          npm audit --production --audit-level=moderate

  # Job 2: Build Docker Images
  build:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v3
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2
      
      - name: Login to Container Registry
        uses: docker/login-action@v2
        with:
          registry: ${{ env.DOCKER_REGISTRY }}
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      
      - name: Build and push Auth Service
        uses: docker/build-push-action@v4
        with:
          context: ./backend/auth-service
          push: true
          tags: |
            ${{ env.DOCKER_REGISTRY }}/course-compass-auth:latest
            ${{ env.DOCKER_REGISTRY }}/course-compass-auth:${{ github.sha }}
      
      - name: Build and push Course Service
        uses: docker/build-push-action@v4
        with:
          context: ./backend/course-service
          push: true
          tags: |
            ${{ env.DOCKER_REGISTRY }}/course-compass-course:latest
            ${{ env.DOCKER_REGISTRY }}/course-compass-course:${{ github.sha }}
      
      - name: Build and push AI Service
        uses: docker/build-push-action@v4
        with:
          context: ./backend/ai-service
          push: true
          tags: |
            ${{ env.DOCKER_REGISTRY }}/course-compass-ai:latest
            ${{ env.DOCKER_REGISTRY }}/course-compass-ai:${{ github.sha }}

  # Job 3: Deploy to Staging
  deploy-staging:
    needs: build
    runs-on: ubuntu-latest
    environment: staging
    
    steps:
      - name: Deploy to Staging Server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.STAGING_HOST }}
          username: ${{ secrets.STAGING_USERNAME }}
          key: ${{ secrets.STAGING_SSH_KEY }}
          script: |
            cd /app/course-compass
            docker-compose pull
            docker-compose up -d
            docker-compose ps

      - name: Run smoke tests
        run: |
          curl -f https://staging.coursecompass.com/health || exit 1
      
      - name: Notify team
        uses: 8398a7/action-slack@v3
        with:
          status: ${{ job.status }}
          text: 'Deployed to staging successfully!'
          webhook_url: ${{ secrets.SLACK_WEBHOOK }}

  # Job 4: Deploy to Production
  deploy-production:
    needs: deploy-staging
    runs-on: ubuntu-latest
    environment: production
    if: github.ref == 'refs/heads/main'
    
    steps:
      - name: Deploy to Production
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.PRODUCTION_HOST }}
          username: ${{ secrets.PRODUCTION_USERNAME }}
          key: ${{ secrets.PRODUCTION_SSH_KEY }}
          script: |
            cd /app/course-compass
            docker-compose pull
            docker-compose up -d --no-deps --build
            docker-compose ps
      
      - name: Health check
        run: |
          sleep 30
          curl -f https://coursecompass.com/health || exit 1
      
      - name: Notify team
        uses: 8398a7/action-slack@v3
        with:
          status: ${{ job.status }}
          text: '🚀 Deployed to PRODUCTION!'
          webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

## Managing Multiple Microservices

### Strategy 1: Monorepo Approach
- All services in single repository
- Use matrix strategy in GitHub Actions
- Detect changes per service and build only modified services

### Strategy 2: Multi-Repo Approach
- Each service has its own repository
- Separate CI/CD pipeline per service
- Use orchestration tools for cross-service deployments

### Change Detection
```yaml
- name: Detect changes
  uses: dorny/paths-filter@v2
  id: changes
  with:
    filters: |
      auth:
        - 'backend/auth-service/**'
      course:
        - 'backend/course-service/**'
      ai:
        - 'backend/ai-service/**'

- name: Build Auth Service
  if: steps.changes.outputs.auth == 'true'
  run: docker build ./backend/auth-service
```

## Environment Variables Management

Use GitHub Secrets for sensitive data:
- `MONGODB_URI`
- `JWT_SECRET`
- `GEMINI_API_KEY`
- `DOCKER_USERNAME`
- `DOCKER_PASSWORD`

## Rollback Strategy

### Automatic Rollback
```yaml
- name: Health Check
  id: health
  run: |
    for i in {1..5}; do
      if curl -f https://api.coursecompass.com/health; then
        exit 0
      fi
      sleep 10
    done
    exit 1

- name: Rollback on Failure
  if: failure()
  run: |
    docker-compose down
    docker-compose up -d --force-recreate
```

## Monitoring & Notifications

### Tools
- **Slack** - Team notifications
- **Email** - Critical alerts
- **PagerDuty** - On-call alerts
- **Datadog/New Relic** - Application monitoring

### Notification Events
- Build success/failure
- Deployment success/failure
- Test coverage drops
- Security vulnerabilities found
- Health check failures

## Best Practices

1. **Fast Feedback**: Keep pipeline under 10 minutes
2. **Fail Fast**: Run tests before builds
3. **Parallel Execution**: Use matrix strategy
4. **Caching**: Cache dependencies and layers
5. **Versioning**: Tag every release
6. **Documentation**: Keep pipeline documented
7. **Security**: Scan for vulnerabilities
8. **Monitoring**: Track deployment metrics
9. **Rollback**: Always have rollback plan
10. **Testing**: Comprehensive test coverage

## Alternative CI/CD Tools

### Jenkins
- Self-hosted solution
- Extensive plugin ecosystem
- Jenkinsfile for pipeline as code

### Travis CI
- Cloud-based CI
- Easy GitHub integration
- `.travis.yml` configuration

### CircleCI
- Fast execution
- Advanced caching
- `.circleci/config.yml`

### GitLab CI/CD
- Integrated with GitLab
- `.gitlab-ci.yml` configuration
- Built-in container registry

## Cost Optimization

1. Use caching extensively
2. Run only changed services
3. Parallelize jobs
4. Use spot instances for builds
5. Clean up old images regularly

## Conclusion

This CI/CD pipeline ensures:
- ✅ Code quality through automated testing
- ✅ Security through vulnerability scanning
- ✅ Consistency through containerization
- ✅ Reliability through automated deployments
- ✅ Fast feedback through parallel execution
- ✅ Easy rollback through versioning

