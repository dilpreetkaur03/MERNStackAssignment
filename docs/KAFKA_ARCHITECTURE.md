# Apache Kafka Usage in Microservices Architecture

## Overview

This document outlines how Apache Kafka can be integrated into the Course Compass microservices architecture for event-driven communication, asynchronous processing, and data streaming.

## What is Kafka?

Apache Kafka is a distributed event streaming platform capable of handling trillions of events per day. It provides:
- **High throughput**: Handles millions of messages per second
- **Scalability**: Horizontally scalable
- **Durability**: Persistent storage of event streams
- **Fault tolerance**: Replication and recovery mechanisms

## Why Use Kafka in This Architecture?

### 1. **Decoupled Microservices**
Services communicate through events without direct dependencies

### 2. **Asynchronous Processing**
Long-running tasks don't block API responses

### 3. **Event Sourcing**
Capture all changes as immutable events

### 4. **Audit Trail**
Complete history of all system events

### 5. **Real-time Analytics**
Stream processing for insights

## Kafka Integration Architecture

```
┌─────────────────────────────────────────────────────┐
│              Kafka Cluster (Brokers)                │
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
│  │  Topic:  │  │  Topic:  │  │  Topic:  │         │
│  │  courses │  │   auth   │  │analytics │         │
│  └──────────┘  └──────────┘  └──────────┘         │
└──────┬──────────────┬───────────────┬──────────────┘
       │              │               │
   Producer        Producer       Producer
       │              │               │
┌──────▼──────┐  ┌───▼────┐  ┌───────▼─────┐
│   Course    │  │  Auth  │  │     AI      │
│   Service   │  │ Service│  │   Service   │
└──────┬──────┘  └───┬────┘  └───────┬─────┘
       │              │               │
   Consumer        Consumer       Consumer
       │              │               │
┌──────▼──────────────▼───────────────▼──────┐
│        Analytics / Logging Service         │
└────────────────────────────────────────────┘
```

## Use Cases in Course Compass

### Use Case 1: Course Upload Events

**Scenario**: When courses are uploaded via CSV, notify other services

**Flow:**
```
1. Course Service receives CSV upload
2. Parses and validates courses
3. Stores in MongoDB
4. Publishes "course.created" events to Kafka
5. Elasticsearch Consumer indexes courses
6. Analytics Consumer tracks upload statistics
7. Email Service sends confirmation
```

**Benefits:**
- CSV processing doesn't wait for Elasticsearch indexing
- Fast API response
- Reliable indexing even if Elasticsearch is temporarily down

**Implementation:**

```javascript
// Course Service - Producer
const { Kafka } = require('kafkajs');

const kafka = new Kafka({
  clientId: 'course-service',
  brokers: ['localhost:9092'],
});

const producer = kafka.producer();

// After saving course to MongoDB
async function publishCourseCreated(course) {
  await producer.connect();
  
  await producer.send({
    topic: 'course.created',
    messages: [
      {
        key: course.uniqueId,
        value: JSON.stringify({
          eventType: 'course.created',
          timestamp: new Date().toISOString(),
          data: {
            courseId: course.uniqueId,
            courseName: course.courseName,
            universityCode: course.universityCode,
            courseLevel: course.courseLevel,
          },
        }),
      },
    ],
  });
  
  console.log(`Published course.created event: ${course.uniqueId}`);
}

// Elasticsearch Consumer
const consumer = kafka.consumer({ groupId: 'elasticsearch-indexer' });

async function runConsumer() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'course.created', fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const event = JSON.parse(message.value.toString());
      const courseId = event.data.courseId;
      
      // Fetch full course data from MongoDB
      const course = await Course.findOne({ uniqueId: courseId });
      
      // Index in Elasticsearch
      await indexCourse(course);
      
      console.log(`Indexed course in Elasticsearch: ${courseId}`);
    },
  });
}
```

### Use Case 2: Authentication Events & Logging

**Scenario**: Track all authentication attempts for security and auditing

**Flow:**
```
1. User attempts login
2. Auth Service validates credentials
3. Publishes "auth.login.success" or "auth.login.failed" event
4. Logging Service consumes events
5. Security Monitoring Service detects anomalies
6. Audit Service stores for compliance
```

**Event Types:**
- `auth.login.success`
- `auth.login.failed`
- `auth.logout`
- `auth.token.expired`
- `auth.password.changed`

**Implementation:**

```javascript
// Auth Service - Producer
async function publishAuthEvent(eventType, data) {
  await producer.send({
    topic: 'auth.events',
    messages: [
      {
        key: data.adminId || 'anonymous',
        value: JSON.stringify({
          eventType,
          timestamp: new Date().toISOString(),
          ip: data.ip,
          userAgent: data.userAgent,
          data,
        }),
      },
    ],
  });
}

// After successful login
await publishAuthEvent('auth.login.success', {
  adminId: admin._id,
  email: admin.email,
  ip: req.ip,
  userAgent: req.headers['user-agent'],
});

// Logging Consumer
await consumer.subscribe({ topic: 'auth.events' });

await consumer.run({
  eachMessage: async ({ message }) => {
    const event = JSON.parse(message.value.toString());
    
    // Store in logging database
    await LogEntry.create({
      eventType: event.eventType,
      timestamp: event.timestamp,
      data: event.data,
    });
    
    // Detect suspicious activity
    if (event.eventType === 'auth.login.failed') {
      await checkForBruteForce(event.data.ip);
    }
  },
});
```

### Use Case 3: AI Recommendation Analytics

**Scenario**: Track AI recommendation requests for improvement

**Flow:**
```
1. User requests course recommendations
2. AI Service generates recommendations
3. Publishes "recommendation.generated" event
4. Analytics Service tracks:
   - Popular search terms
   - Recommendation accuracy
   - User preferences
5. ML Service retrains models based on feedback
```

**Implementation:**

```javascript
// AI Service - Producer
async function publishRecommendationEvent(request, recommendations) {
  await producer.send({
    topic: 'recommendations.generated',
    messages: [
      {
        value: JSON.stringify({
          eventType: 'recommendation.generated',
          timestamp: new Date().toISOString(),
          request: {
            description: request.description,
            preferences: request.preferences,
          },
          recommendations: recommendations.suggestions.map(r => ({
            courseName: r.courseName,
            matchScore: r.matchScore,
          })),
          metadata: {
            model: 'gemini-pro',
            responseTime: 1234, // ms
          },
        }),
      },
    ],
  });
}

// Analytics Consumer
await consumer.subscribe({ topic: 'recommendations.generated' });

await consumer.run({
  eachMessage: async ({ message }) => {
    const event = JSON.parse(message.value.toString());
    
    // Extract keywords from description
    const keywords = extractKeywords(event.request.description);
    
    // Store analytics
    await RecommendationAnalytics.create({
      timestamp: event.timestamp,
      keywords,
      avgMatchScore: calculateAverage(event.recommendations),
      responseTime: event.metadata.responseTime,
    });
  },
});
```

### Use Case 4: Data Synchronization

**Scenario**: Keep multiple databases in sync

**Flow:**
```
1. Course updated in MongoDB
2. Publish "course.updated" event
3. Elasticsearch Consumer reindexes
4. Redis Consumer invalidates cache
5. Analytics Consumer updates statistics
```

**Benefits:**
- Eventual consistency
- No need for distributed transactions
- Services can process updates at their own pace

### Use Case 5: Email Notifications (Async)

**Scenario**: Send emails without blocking API responses

**Flow:**
```
1. Admin uploads 1000 courses
2. Course Service quickly responds "Upload successful"
3. Publishes "bulk.upload.completed" event
4. Email Service consumes event
5. Sends confirmation email with statistics
6. If email fails, retries automatically
```

## Kafka Topics Design

### Topic Naming Convention
```
<service>.<entity>.<action>
```

### Recommended Topics

| Topic Name | Purpose | Producers | Consumers |
|-----------|---------|-----------|-----------|
| `course.created` | New course added | Course Service | Elasticsearch, Analytics |
| `course.updated` | Course modified | Course Service | Elasticsearch, Redis, Analytics |
| `course.deleted` | Course removed | Course Service | Elasticsearch, Redis |
| `auth.events` | Authentication activity | Auth Service | Logging, Security, Audit |
| `recommendations.generated` | AI recommendations | AI Service | Analytics, ML Training |
| `bulk.upload.completed` | Bulk operations | Course Service | Email Service, Analytics |
| `search.performed` | Search queries | Course Service | Analytics, Recommendations |
| `system.errors` | Error tracking | All Services | Monitoring, Alerting |

## Event Schema Design

### Standard Event Format

```json
{
  "eventId": "uuid-v4",
  "eventType": "course.created",
  "eventVersion": "1.0",
  "timestamp": "2024-11-02T10:30:00Z",
  "source": "course-service",
  "data": {
    "courseId": "CS101",
    "courseName": "Computer Science",
    "action": "created"
  },
  "metadata": {
    "correlationId": "request-123",
    "userId": "admin-456",
    "traceId": "trace-789"
  }
}
```

## Kafka Setup for Development

### Docker Compose Configuration

```yaml
# Add to docker-compose.yml
services:
  zookeeper:
    image: confluentinc/cp-zookeeper:7.5.0
    hostname: zookeeper
    container_name: zookeeper
    ports:
      - "2181:2181"
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181
      ZOOKEEPER_TICK_TIME: 2000
    networks:
      - course-compass-network

  kafka:
    image: confluentinc/cp-kafka:7.5.0
    hostname: kafka
    container_name: kafka
    depends_on:
      - zookeeper
    ports:
      - "9092:9092"
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: 'zookeeper:2181'
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: PLAINTEXT:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:29092,PLAINTEXT_HOST://localhost:9092
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: 0
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: 'true'
    networks:
      - course-compass-network

  kafka-ui:
    image: provectuslabs/kafka-ui:latest
    container_name: kafka-ui
    depends_on:
      - kafka
    ports:
      - "8080:8080"
    environment:
      KAFKA_CLUSTERS_0_NAME: local
      KAFKA_CLUSTERS_0_BOOTSTRAPSERVERS: kafka:29092
      KAFKA_CLUSTERS_0_ZOOKEEPER: zookeeper:2181
    networks:
      - course-compass-network
```

### Installing KafkaJS

```bash
npm install kafkajs
```

## Benefits of Using Kafka

### 1. **Scalability**
- Add consumers to process events faster
- Partition topics for parallel processing
- Scale independently from producers

### 2. **Reliability**
- Messages persisted to disk
- Replication prevents data loss
- Consumer groups ensure at-least-once delivery

### 3. **Decoupling**
- Services don't need to know about each other
- Add new consumers without changing producers
- Services can be offline and catch up later

### 4. **Performance**
- Asynchronous = faster API responses
- Batch processing for efficiency
- High throughput (millions of messages/sec)

### 5. **Observability**
- Complete audit trail
- Replay events for debugging
- Monitor consumer lag

## Monitoring Kafka

### Key Metrics

- **Producer metrics**: Message send rate, error rate
- **Consumer metrics**: Lag, processing rate
- **Broker metrics**: CPU, memory, disk usage
- **Topic metrics**: Message count, partition distribution

### Tools

- **Kafka UI**: Web interface (http://localhost:8080)
- **Confluent Control Center**: Enterprise monitoring
- **Prometheus + Grafana**: Metrics visualization
- **Datadog**: Application performance monitoring

## Best Practices

1. **Use appropriate partition keys** for ordered processing
2. **Set retention policies** to manage disk usage
3. **Handle idempotency** - consumers should handle duplicate messages
4. **Monitor consumer lag** - indicates processing issues
5. **Use schema registry** for event schema evolution
6. **Implement dead letter queues** for failed messages
7. **Set proper timeouts** to avoid blocking
8. **Batch small messages** for efficiency
9. **Compress messages** to save bandwidth
10. **Use consumer groups** for load balancing

## Error Handling

### Retry Strategy

```javascript
await consumer.run({
  eachMessage: async ({ topic, partition, message }) => {
    let retries = 3;
    
    while (retries > 0) {
      try {
        await processMessage(message);
        break;
      } catch (error) {
        retries--;
        if (retries === 0) {
          // Send to dead letter queue
          await sendToDeadLetterQueue(message, error);
        } else {
          await sleep(1000 * (4 - retries)); // Exponential backoff
        }
      }
    }
  },
});
```

## Conclusion

Apache Kafka provides a robust foundation for building scalable, event-driven microservices. While not implemented in the current version, this document outlines how Kafka would significantly enhance the Course Compass architecture by:

- ✅ Decoupling services for better maintainability
- ✅ Enabling asynchronous processing for better performance
- ✅ Providing complete audit trail for compliance
- ✅ Supporting real-time analytics and monitoring
- ✅ Facilitating system scalability and resilience

For production deployment, consider starting with the use cases outlined above and gradually expanding Kafka integration as the system grows.

