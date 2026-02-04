# SARM - Scalable Auth & Resource Manager

A full-stack application featuring a robust Node.js/Express backend and React frontend, demonstrating secure user authentication, Role-Based Access Control (RBAC), and scalable API design.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Security](#security)
- [Scalability](#scalability)
- [Deployment](#deployment)

## ✨ Features

### Authentication & Security
- **JWT Authentication** - Secure token-based authentication with HTTP-only cookies
- **Password Hashing** - Bcrypt.js with salt rounds for secure password storage
- **Role-Based Access Control** - Admin and User roles with middleware protection
- **Input Validation** - Zod schema validation for all inputs

### Task Management (CRUD)
- Create, Read, Update, Delete tasks
- User ownership verification
- Admin can view/manage all tasks
- Status tracking (Pending, In Progress, Completed)

### Frontend
- Modern React with TypeScript
- Responsive Tailwind CSS design
- Axios interceptors for automatic token handling
- Context-based state management
- Protected routes with authentication

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| **Backend** | Node.js, Express.js, TypeScript |
| **Database** | PostgreSQL with Prisma ORM |
| **Frontend** | React 18, Vite, TypeScript |
| **Styling** | Tailwind CSS |
| **Auth** | JWT, Bcrypt.js |
| **Validation** | Zod |
| **Documentation** | Swagger/OpenAPI |

## 🏗 Architecture

The application follows the **Controller-Service-Repository** pattern:

```
├── backend/
│   ├── src/
│   │   ├── controllers/    # HTTP request handlers
│   │   ├── services/       # Business logic
│   │   ├── repositories/   # Database queries
│   │   ├── middleware/     # Auth, validation, errors
│   │   ├── routes/         # API route definitions
│   │   ├── validations/    # Zod schemas
│   │   ├── utils/          # Helpers (JWT, password)
│   │   ├── types/          # TypeScript interfaces
│   │   └── config/         # Database, Swagger config
│   └── prisma/             # Database schema
│
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React Context (Auth)
│   │   ├── services/       # API service layer
│   │   └── types/          # TypeScript interfaces
```

### Database Schema

```
┌─────────────────┐       ┌─────────────────┐
│     User        │       │     Task        │
├─────────────────┤       ├─────────────────┤
│ id (UUID)       │──┐    │ id (UUID)       │
│ email           │  │    │ title           │
│ password        │  │    │ description     │
│ role (ENUM)     │  └───▶│ userId (FK)     │
│ createdAt       │       │ status (ENUM)   │
│ updatedAt       │       │ createdAt       │
└─────────────────┘       │ updatedAt       │
                          └─────────────────┘
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Run database migrations:**
   ```bash
   npx prisma migrate dev
   ```

5. **Start development server:**
   ```bash
   npm run dev
   ```

The API will be running at `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

The app will be running at `http://localhost:5173`

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## 📚 API Documentation

API documentation is available at `http://localhost:5000/api-docs` (Swagger UI)

### API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/v1/auth/register` | Public | Create new account |
| POST | `/api/v1/auth/login` | Public | Authenticate & get token |
| POST | `/api/v1/auth/logout` | Public | Clear authentication |
| GET | `/api/v1/auth/profile` | Private | Get user profile |
| GET | `/api/v1/tasks` | Private | List tasks (User: own, Admin: all) |
| POST | `/api/v1/tasks` | Private | Create a new task |
| GET | `/api/v1/tasks/:id` | Private | Get task by ID |
| PUT | `/api/v1/tasks/:id` | Private | Update task |
| DELETE | `/api/v1/tasks/:id` | Private/Admin | Delete task |

### Example Requests

**Register:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "Password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "Password123"}'
```

**Create Task:**
```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"title": "My Task", "description": "Task description"}'
```

## 🔒 Security

### Implemented Security Measures

1. **Helmet.js** - Sets various HTTP headers for security
   - Content Security Policy
   - X-Frame-Options
   - X-Content-Type-Options
   - And more...

2. **Rate Limiting** - Prevents brute force attacks
   - 100 requests per 15 minutes per IP

3. **Input Sanitization** - Zod validation prevents injection attacks

4. **Password Security**
   - Bcrypt with 12 salt rounds
   - Minimum 8 characters
   - Must contain uppercase, lowercase, and number

5. **JWT Security**
   - HTTP-only cookies (optional)
   - Token expiration (7 days default)
   - Secure flag in production

## 📈 Scalability

### Horizontal Scaling

The stateless nature of JWT authentication allows the backend to run on multiple instances behind a load balancer without session synchronization.

```
                    ┌─────────────────┐
                    │  Load Balancer  │
                    └────────┬────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
    ┌─────▼─────┐      ┌─────▼─────┐      ┌─────▼─────┐
    │ Instance 1│      │ Instance 2│      │ Instance 3│
    └─────┬─────┘      └─────┬─────┘      └─────┬─────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
                    ┌────────▼────────┐
                    │   PostgreSQL    │
                    └─────────────────┘
```

### Performance Optimizations

1. **Database Indexing** - Primary keys and foreign keys are indexed
2. **Connection Pooling** - Prisma manages database connections
3. **Redis Integration** (Future) - Can be added for caching frequently accessed data

## 🚢 Deployment

### Render/Vercel Deployment

**Backend (Render):**
1. Connect your GitHub repository
2. Set environment variables
3. Build command: `npm install && npx prisma generate && npm run build`
4. Start command: `npm start`

**Frontend (Vercel):**
1. Import your GitHub repository
2. Set root directory to `frontend`
3. Add environment variable: `VITE_API_URL`

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d --build
```

## 📝 Environment Variables

### Backend (.env)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/sarm_db"
JWT_SECRET="your-super-secret-key"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV="development"
FRONTEND_URL="http://localhost:5173"
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api/v1
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

---

Built with ❤️ for demonstrating modern full-stack development practices.
