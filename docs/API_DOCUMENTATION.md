# SARM API Documentation

## Base URL
```
http://localhost:5000/api/v1
```

## Interactive Documentation
Swagger UI is available at: **http://localhost:5000/api-docs**

---

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Endpoints

### Authentication

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123"
}
```

**Password Requirements:**
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "role": "USER",
      "createdAt": "2026-02-04T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "role": "USER",
      "createdAt": "2026-02-04T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

#### Get Profile
```http
GET /auth/profile
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "role": "USER",
    "createdAt": "2026-02-04T10:00:00.000Z"
  }
}
```

---

#### Logout
```http
POST /auth/logout
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### Tasks

#### Get All Tasks
```http
GET /tasks
Authorization: Bearer <token>
```

**Access Control:**
- `USER`: Returns only their own tasks
- `ADMIN`: Returns all tasks from all users

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "title": "Complete documentation",
      "description": "Write API docs",
      "status": "IN_PROGRESS",
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "email": "user@example.com"
      },
      "createdAt": "2026-02-04T10:00:00.000Z",
      "updatedAt": "2026-02-04T12:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

#### Create Task
```http
POST /tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "New Task",
  "description": "Optional description",
  "status": "PENDING"
}
```

**Status Values:** `PENDING` | `IN_PROGRESS` | `COMPLETED`

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "title": "New Task",
    "description": "Optional description",
    "status": "PENDING",
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "createdAt": "2026-02-04T10:00:00.000Z",
    "updatedAt": "2026-02-04T10:00:00.000Z"
  }
}
```

---

#### Get Task by ID
```http
GET /tasks/:id
Authorization: Bearer <token>
```

**Access Control:**
- `USER`: Can only access their own tasks
- `ADMIN`: Can access any task

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "title": "New Task",
    "description": "Optional description",
    "status": "PENDING",
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com"
    },
    "createdAt": "2026-02-04T10:00:00.000Z",
    "updatedAt": "2026-02-04T10:00:00.000Z"
  }
}
```

---

#### Update Task
```http
PUT /tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Title",
  "status": "COMPLETED"
}
```

**Access Control:**
- `USER`: Can only update their own tasks
- `ADMIN`: Can update any task

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "title": "Updated Title",
    "description": "Optional description",
    "status": "COMPLETED",
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "createdAt": "2026-02-04T10:00:00.000Z",
    "updatedAt": "2026-02-04T14:00:00.000Z"
  }
}
```

---

#### Delete Task
```http
DELETE /tasks/:id
Authorization: Bearer <token>
```

**Access Control:**
- `USER`: Can only delete their own tasks
- `ADMIN`: Can delete any task

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

---

## Error Responses

### Validation Error (400)
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### Unauthorized (401)
```json
{
  "success": false,
  "error": "No token provided. Please log in."
}
```

### Forbidden (403)
```json
{
  "success": false,
  "error": "You do not have permission to access this task"
}
```

### Not Found (404)
```json
{
  "success": false,
  "error": "Task not found"
}
```

### Rate Limited (429)
```json
{
  "error": "Too many requests, please try again later."
}
```

---

## Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@sarm.com | Admin@123 |
| User | user@sarm.com | User@123 |

---

## Health Check

```http
GET /health
```

**Response (200 OK):**
```json
{
  "status": "OK",
  "timestamp": "2026-02-04T10:00:00.000Z"
}
```
