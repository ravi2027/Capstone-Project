# Festora — Campus Event Management System

Full-stack individual Capstone Project built for **XYZ Events Pvt Ltd** to replace manual Excel, email, and Teams event registrations with a secure, capacity-controlled web platform.

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Lucide Icons
- **Backend:** ASP.NET Core 8 Web API, Entity Framework Core 8, SQL Server
- **Authentication:** JWT Bearer + BCrypt password hashing + Role-Based Access Control (`SuperAdmin`, `EventOrganiser`, `Participant`)
- **Testing:** xUnit + SQLite relational in-memory test harness
- **CI/CD & Cloud:** GitHub Actions + Azure (App Service Free F1, Azure Static Web Apps, Azure SQL Free Tier)

---

## Architecture Overview

```mermaid
flowchart LR
    Browser["React + Vite SPA"] -->|"REST JSON + JWT"| API["ASP.NET Core 8 Web API"]
    API -->|"EF Core 8"| DB[("SQL Server")]
```

### Core Safeguards
- **Zero Duplicate Registrations:** Filtered unique index on `Bookings (EventId, UserId) WHERE [Status] = 'Confirmed'` plus service-layer checks.
- **Zero Overbooking:** Transactional capacity verification before booking creation + `RowVersion` optimistic concurrency on `Events`.
- **RBAC & Ownership:** `EventOrganiser` can manage only their own events; `SuperAdmin` has system-wide oversight and role management.

---

## Prerequisites
1. [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
2. **SQL Server** (SQL Server Express LocalDB on Windows, SQL Server Express, or Docker SQL Server)
3. [Node.js 20+](https://nodejs.org/)

---

## Local Setup & Run Commands

### 1. Backend (`backend/`)
```powershell
cd backend
dotnet restore
dotnet user-secrets set "Jwt:Key" "ReplaceWithAStrong32PlusCharacterSecretKey!" --project src/Festora.Api
dotnet run --project src/Festora.Api
```
- API runs at `http://localhost:5150` (Swagger UI at `http://localhost:5150/swagger`).
- When `SeedData:Enabled` is `true` (default in `appsettings.Development.json`), the database is created and seeded automatically on startup.

### 2. Run xUnit Tests (`backend/`)
```powershell
cd backend
dotnet test
```

### 3. Frontend (`frontend/`)
```powershell
cd frontend
npm install
npm run dev
```
- Vite dev server runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5150`.

---

## Seeded Demo Accounts (Development Only)

| Role | Email | Password |
| :--- | :--- | :--- |
| **SuperAdmin** | `admin@xyzevents.com` | `Admin@123` |
| **EventOrganiser** | `organiser@xyzevents.com` | `Organiser@123` |
| **Participant** | `participant@campus.edu` | `Participant@123` |

---

## GitHub Actions & Azure Deployment

- **CI Pipeline (`.github/workflows/ci.yml`):** Automatically builds the .NET 8 API, runs `dotnet test`, and builds the React + Vite frontend on pushes/PRs.
- **CD Pipeline (`.github/workflows/deploy-azure.yml`):**
  1. Provision **Azure SQL Database** (Free Tier), **Azure App Service** (Free F1, .NET 8), and **Azure Static Web Apps** (Free).
  2. Set App Service Application Settings:
     - `ConnectionStrings__DefaultConnection` = Azure SQL connection string
     - `Jwt__Key` = strong 32+ char production secret
     - `Cors__AllowedOrigins__0` = your Static Web App URL (`https://...azurestaticapps.net`)
  3. Add GitHub Repository Secrets & Variables:
     - Secret: `AZURE_WEBAPP_PUBLISH_PROFILE`
     - Secret: `AZURE_STATIC_WEB_APPS_API_TOKEN`
     - Variable: `AZURE_WEBAPP_NAME`
     - Variable: `VITE_API_BASE_URL` = your Azure Web App URL (`https://...azurewebsites.net`)
