
# WebOps Dashboard API Contract

## 1. Overview

The WebOps Dashboard API provides endpoints to manage website pages and retrieve dashboard statistics.

**Base URL:** `http://localhost:5000/api/v1`

**Content-Type:** `application/json`

All responses use JSON.

## 2. Page Data Model

A page contains the following fields:

| Field | Type | Description |
|---|---|---|
| `_id` | String | MongoDB document ID |
| `title` | String | Page title |
| `slug` | String | Unique URL-friendly identifier |
| `category` | String | Page category |
| `description` | String | Optional page description |
| `status` | String | Current page status |
| `priority` | String | Page priority |
| `createdAt` | Date | Creation timestamp |
| `updatedAt` | Date | Last update timestamp |

### Allowed values

**Categories:** `general`, `marketing`, `hr`, `legal`, `product`, `support`

**Statuses:** `draft`, `published`, `in_review`, `archived`

**Priorities:** `low`, `medium`, `high`

## 3. Pages Endpoints

### 3.1 Get All Pages

- **Method:** GET
- **Endpoint:** `/pages`
- **Success status:** 200 OK

Optional query parameters:

| Parameter | Type | Default | Description |
|---|---|---|---|
| `page` | Number | 1 | Page number |
| `limit` | Number | 10 | Records per page; maximum 100 |
| `q` | String | — | Search title and slug |
| `status` | String | — | Filter by status |
| `category` | String | — | Filter by category |
| `priority` | String | — | Filter by priority |
| `sortBy` | String | `updatedAt` | `title`, `createdAt`, `updatedAt` |
| `sortOrder` | String | `desc` | `asc` or `desc` |

Example:

`GET /pages?page=1&limit=10&status=published&sortBy=title&sortOrder=asc`

Success response:

    {
      "success": true,
      "message": "Pages retrieved successfully",
      "data": [],
      "meta": {
        "page": 1,
        "limit": 10,
        "totalRecords": 15,
        "totalPages": 2
      }
    }

### 3.2 Get Page By ID

- **Method:** GET
- **Endpoint:** `/pages/:id`
- **Success status:** 200 OK

Example:

`GET /pages/64a123456789012345678901`

Returns the requested page inside the `data` property.

### 3.3 Create Page

- **Method:** POST
- **Endpoint:** `/pages`
- **Success status:** 201 Created

Request body:

    {
      "title": "About Us",
      "slug": "about-us",
      "category": "general",
      "description": "Information about our organization",
      "status": "draft",
      "priority": "medium"
    }

`description` is optional.

The slug must be unique and follow the lowercase letters, numbers and hyphens format.

### 3.4 Update Page

- **Method:** PATCH
- **Endpoint:** `/pages/:id`
- **Success status:** 200 OK

Only the fields being changed need to be provided.

Example request body:

    {
      "title": "Updated About Us",
      "status": "published"
    }

An empty description string clears the existing description.

At least one recognized field must be provided.

### 3.5 Delete Page

- **Method:** DELETE
- **Endpoint:** `/pages/:id`
- **Success status:** 200 OK

This permanently deletes the selected page.

Success response:

    {
      "success": true,
      "message": "Page deleted successfully"
    }

Archiving is a separate operation performed by updating the page status to `archived`.

## 4. Dashboard Endpoints

### 4.1 Dashboard Summary

- **Method:** GET
- **Endpoint:** `/dashboard/summary`
- **Success status:** 200 OK

Returns total pages and counts grouped by status.

Success response:

    {
      "success": true,
      "message": "Dashboard summary retrieved successfully",
      "data": {
        "totalPages": 15,
        "published": 6,
        "draft": 4,
        "inReview": 3,
        "archived": 2,
        "statusDistribution": [
          { "status": "draft", "count": 4 },
          { "status": "in_review", "count": 3 },
          { "status": "published", "count": 6 },
          { "status": "archived", "count": 2 }
        ]
      }
    }

The counts above are sample values.

### 4.2 Dashboard Activity

- **Method:** GET
- **Endpoint:** `/dashboard/activity`
- **Success status:** 200 OK

Returns page creation counts for the last seven UTC calendar days, including days with zero creations.

Success response:

    {
      "success": true,
      "message": "Dashboard activity retrieved successfully",
      "data": [
        {
          "date": "2026-12-01",
          "count": 2
        }
      ]
    }

The response contains seven date entries.

## 5. Error Responses

| HTTP Status | Meaning |
|---|---|
| 400 | Invalid request data, query parameters or resource ID |
| 404 | Requested page or endpoint not found |
| 409 | Duplicate page slug |
| 500 | Internal server error |

Validation error example:

    {
      "success": false,
      "message": "Validation failed",
      "errors": [
        {
          "field": "title",
          "message": "Page title is required"
        }
      ]
    }

General error example:

    {
      "success": false,
      "message": "The requested endpoint was not found"
    }

## 6. API Design Notes

- RESTful endpoint structure.
- JSON request and response format.
- Zod request validation.
- MongoDB persistence using Mongoose.
- Server-side search, filtering, sorting and pagination.
- Unique slug constraint.
- Centralized error handling.
- Dashboard statistics calculated using MongoDB aggregation.
- Page deletion is permanent; archiving preserves the record.
