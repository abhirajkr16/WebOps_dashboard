# SiteOps – Database Design

## 1. Overview

SiteOps uses MongoDB Atlas as its database and Mongoose as its Object Data Modeling (ODM) library.

The database is named `webops` and currently contains one primary collection:

- `pages`

The application manages website page metadata, including titles, slugs, categories, publication statuses and priorities.

Dashboard statistics are calculated from page records. Separate collections for metrics, categories, statuses or priorities are not required.

## 2. Database Architecture

Application → Express API → Mongoose → MongoDB Atlas

- **Database:** `webops`
- **Collection:** `pages`

## 3. Page Schema

| Field | Data Type | Constraints / Description |
|---|---|---|
| `_id` | ObjectId | MongoDB document identifier |
| `title` | String | Required, trimmed, 1–120 characters |
| `slug` | String | Required, lowercase, unique, maximum 140 characters |
| `category` | String | Required enum |
| `description` | String | Optional, trimmed, maximum 500 characters |
| `status` | String | Required enum |
| `priority` | String | Required enum |
| `createdAt` | Date | Automatically managed by Mongoose |
| `updatedAt` | Date | Automatically managed by Mongoose |

### Allowed values

**Category**
- `general`
- `marketing`
- `hr`
- `legal`
- `product`
- `support`

**Status**
- `draft`
- `in_review`
- `published`
- `archived`

**Priority**
- `low`
- `medium`
- `high`

## 4. Collection Structure

The application currently uses a single-collection design.

```mermaid
erDiagram
    PAGES {
        ObjectId _id PK
        String title
        String slug UK
        String category
        String description
        String status
        String priority
        Date createdAt
        Date updatedAt
    }
```

There are no separate category, status or priority collections because these values are controlled using fixed enums in the Mongoose schema.

## 5. Indexing Strategy

The following indexes are configured on the `pages` collection:

| Index | Purpose |
|---|---|
| `_id_` | Default MongoDB document identifier index |
| `slug_1` | Unique index to prevent duplicate page slugs |
| `status_1` | Supports filtering pages by status |
| `category_1` | Supports filtering pages by category |
| `priority_1` | Supports filtering pages by priority |
| `createdAt_-1` | Supports sorting by newest creation date |
| `updatedAt_-1` | Supports sorting by most recently updated date |

These indexes support common dashboard filtering and sorting operations.

## 6. Seed Data

The database contains 15 sample page records.

| Status | Number of Pages |
|---|---:|
| Published | 6 |
| Draft | 4 |
| In Review | 3 |
| Archived | 2 |
| **Total** | **15** |

The sample records represent realistic website pages, including Homepage, About Us, Careers, Privacy Policy, Our Services and Contact Us.

## 7. Dashboard Data Strategy

Dashboard statistics will be calculated from the `pages` collection using MongoDB aggregation pipelines.

Planned calculations:

- **Total pages:** Count all page documents.
- **Status summary:** Group documents by status and count each group.
- **Creation activity:** Group page documents by creation date for the last seven days.

No separate metrics collection is maintained. This avoids storing duplicate or stale dashboard statistics.

## 8. Data Validation

Mongoose schema validation enforces:

- Required fields.
- String length restrictions.
- Allowed category, status and priority values.
- Slug format restrictions.
- Automatic trimming and lowercase normalization where configured.
- Unique slug enforcement through a MongoDB unique index.

The API layer will also validate incoming request data before database operations.

## 9. Timestamps

Mongoose timestamps are enabled.

- `createdAt` records when a page is created.
- `updatedAt` records when a page is last updated.

Both values are stored as dates in MongoDB and managed automatically by Mongoose.

## 10. Verification

The database implementation has been verified against MongoDB Atlas.

- MongoDB connection successful.
- Database `webops` accessible.
- Collection `pages` contains 15 documents.
- Status distribution verified through aggregation.
- Unique slug index confirmed.
- Status, category and priority indexes confirmed.
- Creation and update timestamp indexes confirmed.
- Page timestamps visible in stored documents.