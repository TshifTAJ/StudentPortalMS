# ITRI615 Project 4 – University Student Portal

## Stack
- **Backend**: C# .NET 9 (3 services)
- **Frontend**: React 18 SPA
- **Database**: SQLite (per-service, auto-created)
- **Gateway**: YARP Reverse Proxy
- **Logging**: Serilog
- **Auth**: JWT (HS256) + BCrypt
- **Rate Limiting**: AspNetCoreRateLimit

## Architecture
```
Browser (React :3000)
        │
        ▼
[API Gateway :5000]  ← YARP, JWT validation, rate limiting, CORS
        │
  ┌─────┴──────┐
  ▼            ▼
[AuthService  [StudentService
  :5001]        :5002]
  │              │
SQLite(auth)  SQLite(students)
```

## Prerequisites
- [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
- [Node.js LTS](https://nodejs.org)

## Run (4 terminals, in order)

**Terminal 1 – Auth Service**
```bash
cd AuthService
dotnet run
# Wait for: Now listening on http://localhost:5001
```

**Terminal 2 – Student Service**
```bash
cd StudentService
dotnet run
# Wait for: Now listening on http://localhost:5002
```

**Terminal 3 – API Gateway**
```bash
cd ApiGateway
dotnet run
# Wait for: Now listening on http://localhost:5000
```

**Terminal 4 – Frontend**
```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000 automatically
```

## Demo Credentials

| Role    | Username | Password    |
|---------|----------|-------------|
| Admin   | admin    | Admin@123   |
| Student | john.doe | Student@123 |

## Security Features

| Feature | Implementation |
|---------|---------------|
| Authentication | JWT HS256, 8h expiry, BCrypt password hashing |
| Authorization | RBAC — Admin/Student roles enforced per endpoint |
| API Gateway | YARP reverse proxy — single entry point |
| Rate Limiting | AspNetCoreRateLimit — 10 logins/min, 30 req/s global |
| Input Validation | DataAnnotations + custom validators + EF parameterized queries |
| XSS Prevention | Output encoding in React + CSP headers |
| SQL Injection | EF Core ORM (parameterized queries only) |
| Logging | Serilog — all requests, auth events, CRUD actions |
| Security Headers | X-Frame-Options, X-XSS-Protection, CSP, HSTS, Referrer-Policy |
| CORS | Restricted to frontend origin only |

## Project Structure
```
StudentPortal/
├── ApiGateway/           YARP gateway
│   ├── Program.cs
│   └── appsettings.json
├── AuthService/          JWT auth + user management
│   ├── Controllers/
│   ├── Data/
│   ├── Models/
│   ├── Services/
│   └── Program.cs
├── StudentService/       Student CRUD
│   ├── Controllers/
│   ├── Data/
│   ├── Models/
│   └── Program.cs
├── frontend/             React SPA
│   ├── src/
│   └── public/
└── README.md
```
