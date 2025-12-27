# Real-Time Collaborative Workspace Backend

A production-ready, scalable backend service for real-time collaborative workspaces. Built with Node.js, Express, WebSocket, and a microservices architecture.

## 🚀 Features

### Core Functionality
- **Authentication & Authorization**
  - JWT-based authentication with refresh tokens
  - Role-based access control (RBAC): Owner, Collaborator, Viewer
  - Secure password hashing with bcrypt
  - Token rotation and revocation

- **Project & Workspace Management**
  - RESTful APIs for CRUD operations
  - Multi-user collaboration
  - Invite system with role assignment
  - Granular permission control

- **Real-Time Collaboration**
  - WebSocket-based communication
  - Live cursor tracking
  - File change broadcasting
  - User presence indicators
  - Redis pub/sub for horizontal scaling

- **Asynchronous Job Processing**
  - RabbitMQ message queue
  - Background workers
  - Retry logic with exponential backoff
  - Idempotent job processing
  - Dead letter queue for failed jobs

### Architecture Highlights
- **Clean Architecture**: Domain-driven design with clear separation of concerns
- **Scalability**: Horizontal scaling with stateless services
- **Caching**: Redis for session management and data caching
- **Multi-Database**: PostgreSQL for relational data, MongoDB for documents
- **Observability**: Structured logging, Prometheus metrics, health checks
- **Security**: Input validation, rate limiting, SQL injection protection

## 📋 Prerequisites

- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 14+
- MongoDB 6+
- Redis 7+
- RabbitMQ 3.12+

## 🛠️ Installation

### Quick Start with Docker Compose

```bash
# Clone the repository
git clone <repository-url>
cd collab-workspace

# Copy environment variables
cp .env.example .env

# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f api
```

### Manual Installation

```bash
# Install dependencies
npm install

# Start infrastructure services
docker-compose up -d postgres mongodb redis rabbitmq

# Run database migrations
npm run migrate

# Start API server
npm run dev

# In another terminal, start worker
npm run worker
```

## 🔧 Configuration

Edit `.env` file with your configuration:

```env
# Application
NODE_ENV=development
PORT=3000

# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=collab_workspace
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres

MONGODB_URI=mongodb://localhost:27017/collab_workspace

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# RabbitMQ
RABBITMQ_URL=amqp://localhost:5672

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 📚 API Documentation

Once the server is running, access the interactive API documentation:

- **Swagger UI**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/health
- **Readiness Check**: http://localhost:3000/ready
- **Metrics**: http://localhost:3000/metrics

### API Endpoints

#### Authentication
```
POST   /api/v1/auth/register       - Register new user
POST   /api/v1/auth/login          - Login user
POST   /api/v1/auth/refresh        - Refresh access token
POST   /api/v1/auth/logout         - Logout user
POST   /api/v1/auth/change-password - Change password
```

#### Projects
```
GET    /api/v1/projects            - List user projects
POST   /api/v1/projects            - Create project
GET    /api/v1/projects/:id        - Get project details
PATCH  /api/v1/projects/:id        - Update project
DELETE /api/v1/projects/:id        - Delete project
POST   /api/v1/projects/:id/invite - Invite collaborator
GET    /api/v1/projects/:id/members - List members
PATCH  /api/v1/projects/:id/members/:userId - Update member role
DELETE /api/v1/projects/:id/members/:userId - Remove member
```

#### Workspaces
```
GET    /api/v1/workspaces          - List workspaces
POST   /api/v1/workspaces          - Create workspace
GET    /api/v1/workspaces/:id      - Get workspace
PATCH  /api/v1/workspaces/:id      - Update workspace
DELETE /api/v1/workspaces/:id      - Delete workspace
```

#### Jobs
```
GET    /api/v1/jobs                - List user jobs
POST   /api/v1/jobs                - Submit new job
GET    /api/v1/jobs/:id            - Get job status
DELETE /api/v1/jobs/:id            - Cancel job
```

### WebSocket Connection

Connect to WebSocket server:

```javascript
const ws = new WebSocket('ws://localhost:3000/ws?token=YOUR_JWT_TOKEN');

// Join a room
ws.send(JSON.stringify({
  type: 'join_room',
  payload: { roomId: 'project-123' }
}));

// Send file change event
ws.send(JSON.stringify({
  type: 'file_change',
  payload: {
    roomId: 'project-123',
    data: { file: 'index.js', changes: [...] }
  }
}));

// Update cursor position
ws.send(JSON.stringify({
  type: 'cursor_update',
  payload: {
    roomId: 'project-123',
    position: { line: 10, column: 5 }
  }
}));
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run unit tests only
npm run test:unit

# Run integration tests
npm run test:integration

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

### Coverage Requirements
- Target: 70% code coverage
- Branches: 70%
- Functions: 70%
- Lines: 70%

## 🚀 Deployment

### Docker

```bash
# Build images
docker build -t collab-api -f docker/Dockerfile .
docker build -t collab-worker -f docker/Dockerfile.worker .

# Run containers
docker run -d -p 3000:3000 --env-file .env collab-api
docker run -d --env-file .env collab-worker
```

### Kubernetes

```bash
# Apply configurations
kubectl apply -f k8s/

# Check deployment
kubectl get pods
kubectl get services

# View logs
kubectl logs -f deployment/collab-api
```

### CI/CD

The project includes a GitHub Actions workflow that:
1. Lints code with ESLint
2. Runs tests with coverage checking
3. Performs security scans
4. Builds Docker images
5. Deploys to staging/production

## 📊 Monitoring

### Prometheus Metrics

Access Prometheus UI: http://localhost:9090

Key metrics:
- `http_request_duration_seconds` - API request latency
- `http_requests_total` - Total HTTP requests
- `websocket_connections_active` - Active WebSocket connections
- `job_processing_duration_seconds` - Job processing time
- `database_query_duration_seconds` - Database query performance

### Grafana Dashboards

Access Grafana: http://localhost:3001 (admin/admin)

Pre-configured dashboards for:
- API performance
- WebSocket metrics
- Job processing
- Database performance

### Logging

Logs are stored in `logs/` directory:
- `application-YYYY-MM-DD.log` - All logs
- `error-YYYY-MM-DD.log` - Error logs only
- `exceptions-YYYY-MM-DD.log` - Uncaught exceptions
- `rejections-YYYY-MM-DD.log` - Unhandled rejections

## 🔒 Security

### Implemented Security Measures
- JWT authentication with short-lived tokens
- Refresh token rotation
- Password hashing with bcrypt (12 rounds)
- Rate limiting per IP and per user
- Input validation with Joi
- SQL injection prevention (parameterized queries)
- NoSQL injection prevention
- CORS configuration
- Helmet.js for HTTP security headers
- Environment variable management

### Security Best Practices
- Never commit `.env` file
- Rotate secrets regularly
- Use HTTPS in production
- Implement API versioning
- Monitor for suspicious activity
- Keep dependencies updated

## 🏗️ Architecture

### Directory Structure
```
src/
├── api/              # API layer (controllers, routes, middleware)
├── domain/           # Business logic (services, repositories, entities)
├── infrastructure/   # External services (database, cache, messaging)
├── workers/          # Background job processors
├── config/           # Configuration files
└── utils/            # Utility functions
```

### Design Patterns
- **Repository Pattern**: Data access abstraction
- **Service Layer**: Business logic encapsulation
- **Dependency Injection**: Loose coupling
- **Event-Driven**: Async communication
- **CQRS**: Read/write separation ready

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Follow ESLint configuration
- Write unit tests for new features
- Maintain 70%+ code coverage
- Update documentation

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

Built with:
- Express.js
- WebSocket (ws)
- PostgreSQL
- MongoDB
- Redis
- RabbitMQ
- Prometheus
- Winston
- Jest
