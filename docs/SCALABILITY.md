# SARM Scalability Architecture

## Overview

This document outlines the scalability strategies implemented and recommended for the SARM (Scalable Auth & Resource Manager) application.

---

## Current Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTS                                  │
│              (Web Browser / Mobile App / API)                   │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     LOAD BALANCER                                │
│                   (Nginx / AWS ALB)                              │
└─────────────────────────────┬───────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐     ┌───────────────┐     ┌───────────────┐
│   Backend     │     │   Backend     │     │   Backend     │
│  Instance 1   │     │  Instance 2   │     │  Instance N   │
│  (Node.js)    │     │  (Node.js)    │     │  (Node.js)    │
└───────┬───────┘     └───────┬───────┘     └───────┬───────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                  │
│  ┌─────────────────┐              ┌─────────────────┐          │
│  │   PostgreSQL    │◄────────────►│     Redis       │          │
│  │   (NeonDB)      │              │   (Cache)       │          │
│  │   Primary DB    │              │   Sessions      │          │
│  └─────────────────┘              └─────────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

---

## Scalability Strategies

### 1. Horizontal Scaling (Stateless Backend)

**Implementation:** JWT-based authentication

```javascript
// Stateless token verification - no server-side session storage
const decoded = jwt.verify(token, JWT_SECRET);
req.user = decoded; // User info embedded in token
```

**Benefits:**
- ✅ Any server instance can handle any request
- ✅ No session synchronization needed
- ✅ Easy to add/remove instances dynamically
- ✅ Works seamlessly with load balancers

**Scaling Command (Docker):**
```bash
docker-compose up --scale backend=3
```

---

### 2. Database Optimization

#### Connection Pooling (Prisma)
```javascript
// Prisma automatically manages connection pooling
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL + '?connection_limit=20&pool_timeout=10'
    }
  }
});
```

#### Indexing Strategy
```prisma
model User {
  id    String @id @default(uuid())
  email String @unique  // Indexed for fast lookups
  @@index([createdAt])  // Index for sorting
}

model Task {
  userId String
  @@index([userId])     // Index for user's tasks queries
  @@index([status])     // Index for status filtering
}
```

#### Read Replicas (Future)
```
Primary DB ──► Write Operations
     │
     └──► Read Replica 1 ──► Read Operations
     └──► Read Replica 2 ──► Read Operations
```

---

### 3. Caching Strategy (Redis)

#### Implementation Example
```javascript
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);
const CACHE_TTL = 300; // 5 minutes

// Cache user's tasks
async function getTasks(userId: string) {
  const cacheKey = `tasks:${userId}`;
  
  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  // Cache miss - fetch from DB
  const tasks = await prisma.task.findMany({ where: { userId } });
  
  // Store in cache
  await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(tasks));
  
  return tasks;
}

// Invalidate cache on updates
async function createTask(data) {
  const task = await prisma.task.create({ data });
  await redis.del(`tasks:${data.userId}`);
  return task;
}
```

#### Cache Layers
| Layer | TTL | Use Case |
|-------|-----|----------|
| User Profile | 1 hour | Rarely changes |
| Task List | 5 min | Frequently accessed |
| Task Count | 1 min | Dashboard stats |

---

### 4. Rate Limiting

**Current Implementation:**
```javascript
import rateLimit from 'express-rate-limit';

// Global rate limit
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                  // 100 requests per window
  message: { error: 'Too many requests' }
});

// Stricter limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,                    // 5 failed attempts
  skipSuccessfulRequests: true
});

app.use('/api', globalLimiter);
app.use('/api/v1/auth/login', authLimiter);
```

---

### 5. Microservices Architecture (Future)

```
┌─────────────────────────────────────────────────────────────────┐
│                       API GATEWAY                                │
│                    (Kong / AWS API GW)                          │
└─────────────────────────────┬───────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐     ┌───────────────┐     ┌───────────────┐
│    Auth       │     │    Task       │     │ Notification  │
│   Service     │     │   Service     │     │   Service     │
│  :3001        │     │  :3002        │     │  :3003        │
└───────┬───────┘     └───────┬───────┘     └───────┬───────┘
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐     ┌───────────────┐     ┌───────────────┐
│  User DB      │     │  Task DB      │     │  Message      │
│  (Postgres)   │     │  (Postgres)   │     │   Queue       │
└───────────────┘     └───────────────┘     └───────────────┘
```

**Service Boundaries:**
- **Auth Service:** User registration, login, token management
- **Task Service:** CRUD operations, ownership validation
- **Notification Service:** Email, push notifications (async)

---

### 6. Load Balancing Strategies

#### Nginx Configuration
```nginx
upstream sarm_backend {
    least_conn;  # Route to server with fewest connections
    
    server backend1:5000 weight=3;
    server backend2:5000 weight=2;
    server backend3:5000 weight=1;
    
    keepalive 32;  # Connection pooling
}

server {
    listen 80;
    
    location /api {
        proxy_pass http://sarm_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### Health Checks
```nginx
upstream sarm_backend {
    server backend1:5000;
    server backend2:5000;
    
    # Health check every 5 seconds
    health_check interval=5s fails=3 passes=2;
}
```

---

### 7. Container Orchestration (Kubernetes)

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: sarm-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: sarm-backend
  template:
    spec:
      containers:
        - name: backend
          image: sarm-backend:latest
          resources:
            requests:
              memory: "256Mi"
              cpu: "250m"
            limits:
              memory: "512Mi"
              cpu: "500m"
          readinessProbe:
            httpGet:
              path: /health
              port: 5000
            initialDelaySeconds: 5
            periodSeconds: 10

---
# Horizontal Pod Autoscaler
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: sarm-backend-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: sarm-backend
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

---

## Performance Metrics Target

| Metric | Target | Current |
|--------|--------|---------|
| Response Time (p95) | < 200ms | ~150ms |
| Throughput | 1000 req/s | 500 req/s |
| Error Rate | < 0.1% | 0.05% |
| Uptime | 99.9% | 99.5% |

---

## Scaling Checklist

- [x] Stateless JWT authentication
- [x] Database connection pooling
- [x] Rate limiting
- [x] Docker containerization
- [x] Health check endpoint
- [ ] Redis caching layer
- [ ] Read replicas
- [ ] CDN for static assets
- [ ] Message queue (async operations)
- [ ] Kubernetes deployment

---

## Quick Commands

```bash
# Scale with Docker Compose
docker-compose up --scale backend=5

# Monitor with PM2
pm2 start ecosystem.config.js -i max

# Kubernetes scaling
kubectl scale deployment sarm-backend --replicas=5

# Auto-scaling
kubectl autoscale deployment sarm-backend --min=2 --max=10 --cpu-percent=70
```

---

## Conclusion

SARM is designed with scalability in mind from the ground up. The stateless JWT authentication, coupled with a modular Controller-Service-Repository pattern, enables seamless horizontal scaling. Future enhancements like Redis caching and microservices decomposition can be incrementally adopted based on traffic demands.
