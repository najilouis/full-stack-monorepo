# Nlouis4996397c863947c39e61Fb2f7bf982f2

Role-Based Access Control task management system built with NestJS, Angular, and SQLite in an NX monorepo.


### Environment Configuration

Create `apps/api/.env`:
```env
PORT=3000
JWT_SECRET=my-test-jwt-secret-string
JWT_EXPIRES_IN=24h
DB_DATABASE=database.sqlite
CORS_ORIGIN=http://localhost:4200
```

### Running the Application
```bash
# Backend (http://localhost:3000)
nx serve api

# Frontend (http://localhost:4200)
nx serve dashboard
```

### Testing Credentials
- Owner: `owner@example.com` / `123456`
- Admin: `admin@example.com` / `123456`
- Viewer: `viewer@example.com` / `123456`

## Architecture Overview

### NX Monorepo Structure
```
workspace/
- apps/
---- api/          # NestJS backend API
---- dashboard/    # Angular frontend dashboard
- libs/
---- data/         # Shared TypeScript interfaces and DTOs
---- auth/         # Decorators (Not completed)
```

## Data Model

### Entities
- User
- Organization
- Role
- Permission
- Task
- AuditLog

### Entity Relationships
- User -> Role (many to one)
- User -> Organization (many to one)
- Role -> Permissions (one to many)
- Task -> User
- Task -> Organization
- AuditLog -> User

### ERD Diagram
See ER-Diagram.png

## Access Control Implementation

### Roles 
Owner, Admin and Viewer

### Permissions
CREATE, READ, UPDATE, DELETE, MANAGE_USERS, VIEW_AUDIT

### Organization Hierarchy
- Parent organization users can access child organization tasks
- Child organization users cannot access parent tasks
- Refer to `_resolveOrgScope` in Tasks service

### JWT Integration
1. When a user logs in, the backend validates credentials and returns an access token
2. The frontend stores token in localStorage then adds it to all requests (using the interceptor)
3. JwtStrategy in the backed validates the token if the request isn't public


## API Doc

### Authentication

**Login Request:**
```json
POST /api/auth/login
{ "email": "owner@example.com", "password": "123456" }
```

**Login Response:**
```json
{
  "accessToken": "abc...",
  "user": { "id": "abc-123", "email": "owner@example.com", "name": "owner", "role": { "name": "OWNER" } }
}
```

### Tasks (JWT required)
- (GET) `/api/tasks` 
- (POST) `/api/tasks`
- (PATCH) `/api/tasks/:id`
- (DELETE) `/api/tasks/:id`


### Audit Logs (JWT required)
- (GET) `/api/audit-log`


## Future Considerations
- JWT refresh token
- Enable CSRF tokens for Create, Update and delete operations
- Use Redis to cache user permissions
- Rate limiting
- Use 'Class-validator' correctly on DTOs
- User Registration
- Assign task to user
- Create reusable angular componenets like Modals
- Charts
- Theme modes
- keyboard shortcuts

