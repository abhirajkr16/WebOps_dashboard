# WebOps Dashboard

A web-based dashboard for managing website pages and monitoring their status. It allows users to create, update, delete, search and filter page records, while providing an overview of page statistics and activity.

## 1. Database Design

The application uses **MongoDB Atlas** with Mongoose. It currently uses one primary collection: `pages`.

Each page document contains:

| Field | Description |
|---|---|
| `_id` | Unique document ID |
| `title` | Page title |
| `slug` | Unique URL-friendly identifier |
| `category` | Page category |
| `description` | Optional description |
| `status` | Draft, published, in-review or archived |
| `priority` | Low, medium or high |
| `createdAt` | Creation date |
| `updatedAt` | Last update date |

Dashboard statistics are calculated from page records instead of being stored separately.

## 2. API Design

The backend provides RESTful APIs using Express.js. All endpoints use the base URL:

`http://localhost:5000/api/v1`

**Main endpoints**

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/pages` | Get pages with search, filters, sorting and pagination |
| GET | `/pages/:id` | Get a page by ID |
| POST | `/pages` | Create a page |
| PATCH | `/pages/:id` | Update a page |
| DELETE | `/pages/:id` | Delete a page |
| GET | `/dashboard/summary` | Get page statistics |
| GET | `/dashboard/activity` | Get recent page creation activity |

The API uses JSON for requests and responses. Zod is used for request validation, and centralized middleware handles errors.

## 3. Application Flow

```mermaid
flowchart TD
    A[User] --> B[Angular Frontend]
    B --> C[HTTP Requests]
    C --> D[Express REST API]
    D --> E[Validation Middleware]
    E --> F[Controllers and Services]
    F --> G[Mongoose]
    G --> H[(MongoDB Atlas)]
    H --> G
    G --> F
    F --> D
    D --> B
    B --> I[Dashboard UI]
```

## 4. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Angular, TypeScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Validation | Zod |
| Charts | Chart.js, ng2-charts |
| API Testing | Postman |
| Version Control | Git, GitHub |

## 5. Important Features

- Dashboard summary cards and charts.
- Page management with complete CRUD operations.
- Search, filtering, sorting and pagination.
- Analytics with category and priority distribution.
- Page creation trends with selectable date ranges.
- Responsive desktop, tablet and mobile layouts.
- Input validation and centralized API error handling.
- MongoDB persistence for page records.

## 6. Running Locally

**Backend**

```bash
cd backend
npm install
npm run dev
```

**Frontend** (in a separate terminal)

```bash
cd frontend
npm install
ng serve
```

Open `http://localhost:4200` to access the dashboard.

Configure the backend environment variables and MongoDB connection before starting the application.

---

**Developer:** Abhiraj Kumar  
**Project:** WebOps Dashboard