# Deployment Guide - Linux Server Hosting

## Overview

This guide covers deploying the Course Compass microservices on a Linux server (Ubuntu 20.04/22.04 LTS).

## Prerequisites

- Linux server (Ubuntu 20.04+ recommended)
- Root or sudo access
- Domain name (optional but recommended)
- Minimum 4GB RAM, 2 CPU cores, 40GB storage

## Architecture Deployment Options

### Option 1: Single Server Deployment
All services run on one server (suitable for development/staging)

```
┌─────────────────────────────────────────────┐
│           Linux Server (Single)             │
│  ┌──────────────────────────────────────┐  │
│  │         Nginx (Reverse Proxy)        │  │
│  │      Port 80/443 → Load Balance      │  │
│  └────────────┬─────────────────────────┘  │
│               │                             │
│   ┌───────────┼────────────┬──────────┐    │
│   │           │            │          │    │
│   ▼           ▼            ▼          ▼    │
│ Auth(5001) Course(5002) AI(5003) Frontend  │
│                                             │
│ MongoDB    Elasticsearch    Redis          │
└─────────────────────────────────────────────┘
```

### Option 2: Multi-Server Deployment
Services distributed across multiple servers (production)

```
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│   Load       │   │  App Server  │   │   Database   │
│  Balancer    │───┤  Microservices   │   Server     │
│  (Nginx)     │   │  + Frontend  │   │ MongoDB/Redis│
└──────────────┘   └──────────────┘   └──────────────┘
```

## Installation Steps

### 1. Initial Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl git wget vim build-essential

# Create app user (security best practice)
sudo adduser --disabled-password --gecos "" appuser
sudo usermod -aG sudo appuser
```

### 2. Install Node.js

```bash
# Install Node.js 18.x (LTS)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

### 3. Install MongoDB

```bash
# Import MongoDB public key
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
   sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | \
   sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify
sudo systemctl status mongod
```

### 4. Install Redis

```bash
# Install Redis
sudo apt install -y redis-server

# Configure Redis for production
sudo sed -i 's/supervised no/supervised systemd/' /etc/redis/redis.conf

# Restart Redis
sudo systemctl restart redis-server
sudo systemctl enable redis-server

# Verify
redis-cli ping
```

### 5. Install Elasticsearch

```bash
# Install Java (required for Elasticsearch)
sudo apt install -y openjdk-11-jdk

# Import Elasticsearch GPG key
wget -qO - https://artifacts.elastic.co/GPG-KEY-elasticsearch | sudo gpg --dearmor -o /usr/share/keyrings/elasticsearch-keyring.gpg

# Add Elasticsearch repository
echo "deb [signed-by=/usr/share/keyrings/elasticsearch-keyring.gpg] https://artifacts.elastic.co/packages/8.x/apt stable main" | sudo tee /etc/apt/sources.list.d/elastic-8.x.list

# Install Elasticsearch
sudo apt-get update
sudo apt-get install -y elasticsearch

# Configure Elasticsearch for single node
sudo sed -i 's/#cluster.name: my-application/cluster.name: course-compass/' /etc/elasticsearch/elasticsearch.yml
sudo sed -i 's/#node.name: node-1/node.name: node-1/' /etc/elasticsearch/elasticsearch.yml
sudo sed -i 's/#network.host: 192.168.0.1/network.host: localhost/' /etc/elasticsearch/elasticsearch.yml

# Disable security (development only)
echo "xpack.security.enabled: false" | sudo tee -a /etc/elasticsearch/elasticsearch.yml

# Start Elasticsearch
sudo systemctl start elasticsearch
sudo systemctl enable elasticsearch

# Verify (may take 30 seconds)
sleep 30
curl http://localhost:9200
```

### 6. Install PM2 (Process Manager)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Setup PM2 startup script
pm2 startup
sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u appuser --hp /home/appuser
```

### 7. Install Nginx

```bash
# Install Nginx
sudo apt install -y nginx

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Verify
sudo systemctl status nginx
```

## Application Deployment

### 1. Clone Repository

```bash
# Switch to app user
su - appuser

# Clone repository
cd ~
git clone https://github.com/yourusername/course-compass.git
cd course-compass
```

### 2. Setup Environment Variables

```bash
# Auth Service
cd ~/course-compass/backend/auth-service
cp .env.example .env
nano .env
```

```env
PORT=5001
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/course_compass_auth
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
FRONTEND_URL=https://yourdomain.com
```

```bash
# Course Service
cd ~/course-compass/backend/course-service
cp .env.example .env
nano .env
```

```env
PORT=5002
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/course_compass_courses
ELASTICSEARCH_URL=http://localhost:9200
REDIS_URL=redis://localhost:6379
FRONTEND_URL=https://yourdomain.com
```

```bash
# AI Service
cd ~/course-compass/backend/ai-service
cp .env.example .env
nano .env
```

```env
PORT=5003
NODE_ENV=production
GEMINI_API_KEY=your_gemini_api_key_here
FRONTEND_URL=https://yourdomain.com
```

### 3. Install Dependencies

```bash
# Auth Service
cd ~/course-compass/backend/auth-service
npm ci --production

# Course Service
cd ~/course-compass/backend/course-service
npm ci --production
mkdir -p uploads

# AI Service
cd ~/course-compass/backend/ai-service
npm ci --production

# Frontend
cd ~/course-compass
npm ci
```

### 4. Build Frontend

```bash
cd ~/course-compass
npm run build
```

### 5. Start Services with PM2

```bash
# Create PM2 ecosystem file
cat > ~/course-compass/ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'auth-service',
      cwd: '/home/appuser/course-compass/backend/auth-service',
      script: 'src/server.js',
      instances: 2,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
      },
    },
    {
      name: 'course-service',
      cwd: '/home/appuser/course-compass/backend/course-service',
      script: 'src/server.js',
      instances: 2,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
      },
    },
    {
      name: 'ai-service',
      cwd: '/home/appuser/course-compass/backend/ai-service',
      script: 'src/server.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
EOF

# Start all services
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# View logs
pm2 logs

# Monitor services
pm2 monit
```

## Nginx Configuration

### Configure Reverse Proxy

```bash
# Create Nginx configuration
sudo nano /etc/nginx/sites-available/course-compass
```

```nginx
# Upstream servers
upstream auth_backend {
    least_conn;
    server localhost:5001;
}

upstream course_backend {
    least_conn;
    server localhost:5002;
}

upstream ai_backend {
    least_conn;
    server localhost:5003;
}

# HTTP Server (redirect to HTTPS)
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS Server
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration (use Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Logging
    access_log /var/log/nginx/course-compass-access.log;
    error_log /var/log/nginx/course-compass-error.log;

    # Frontend (Next.js)
    location / {
        proxy_pass http://localhost:9002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Auth Service API
    location /api/auth {
        proxy_pass http://auth_backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Rate limiting
        limit_req zone=api burst=10 nodelay;
    }

    # Course Service API
    location /api/courses {
        proxy_pass http://course_backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Increase timeout for file uploads
        client_max_body_size 10M;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    # AI Service API
    location /api/recommendations {
        proxy_pass http://ai_backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Increase timeout for AI processing
        proxy_read_timeout 120s;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
}

# Rate limiting zone
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/course-compass /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

## SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

## Managing Services

### PM2 Commands

```bash
# List all services
pm2 list

# Restart a service
pm2 restart auth-service

# Stop a service
pm2 stop course-service

# View logs
pm2 logs ai-service

# Monitor resources
pm2 monit

# Reload (zero-downtime)
pm2 reload all
```

### System Service Commands

```bash
# MongoDB
sudo systemctl status mongod
sudo systemctl restart mongod

# Redis
sudo systemctl status redis-server
sudo systemctl restart redis-server

# Elasticsearch
sudo systemctl status elasticsearch
sudo systemctl restart elasticsearch

# Nginx
sudo systemctl status nginx
sudo systemctl reload nginx
```

## Monitoring & Logging

### Setup Log Rotation

```bash
# Create logrotate config
sudo nano /etc/logrotate.d/course-compass
```

```
/home/appuser/.pm2/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 appuser appuser
    sharedscripts
}
```

### Setup Monitoring

```bash
# Install monitoring tools
sudo apt install -y htop iotop nethogs

# Monitor system
htop

# Monitor network
sudo nethogs

# Check disk usage
df -h
```

## Backup Strategy

```bash
# Backup script
cat > ~/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/home/appuser/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup MongoDB
mongodump --out=$BACKUP_DIR/mongodb_$DATE

# Backup environment files
tar -czf $BACKUP_DIR/env_$DATE.tar.gz \
    ~/course-compass/backend/*/. env

# Remove backups older than 7 days
find $BACKUP_DIR -type f -mtime +7 -delete

echo "Backup completed: $DATE"
EOF

chmod +x ~/backup.sh

# Add to crontab (daily backup at 2 AM)
crontab -e
# Add: 0 2 * * * /home/appuser/backup.sh
```

## Security Best Practices

1. **Firewall Configuration**
```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

2. **Fail2Ban** (protect against brute force)
```bash
sudo apt install -y fail2ban
```

3. **MongoDB Security**
```bash
# Create admin user
mongosh
use admin
db.createUser({
  user: "admin",
  pwd: "strongpassword",
  roles: ["root"]
})
```

4. **Regular Updates**
```bash
sudo apt update && sudo apt upgrade -y
```

## Troubleshooting

### Service not starting
```bash
# Check logs
pm2 logs service-name

# Check system resources
free -h
df -h
```

### Port already in use
```bash
# Find process using port
sudo lsof -i :5001
sudo netstat -tlnp | grep 5001

# Kill process
sudo kill -9 <PID>
```

### MongoDB connection issues
```bash
# Check MongoDB status
sudo systemctl status mongod

# View logs
sudo tail -f /var/log/mongodb/mongod.log
```

## Conclusion

This deployment guide provides a production-ready setup for hosting the Course Compass microservices on a Linux server with proper process management, reverse proxy, SSL, and monitoring.

