# MongoDB to PostgreSQL Migration Guide

## Overview
The backend has been migrated from MongoDB (Mongoose) to PostgreSQL (Prisma).

## Setup Instructions

### 1. Install Dependencies
```bash
cd Backend
npm install
```

### 2. Set Up PostgreSQL Database

You need a PostgreSQL database. You can:
- Use a local PostgreSQL installation
- Use a cloud service (Supabase, Neon, Railway, etc.)
- Use Docker: `docker run --name postgres -e POSTGRES_PASSWORD=yourpassword -p 5432:5432 -d postgres`

### 3. Configure Environment Variables

Update your `.env` file with:
```env
# Replace MONGO_URI with DATABASE_URL
DATABASE_URL="postgresql://username:password@localhost:5432/vegore?schema=public"

# Keep all other environment variables the same
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_client_id
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
PORT=4000
```

### 4. Generate Prisma Client
```bash
npm run db:generate
```

### 5. Create Database Tables
```bash
# For development (creates migration files)
npm run db:migrate

# OR for quick prototyping (pushes schema directly)
npm run db:push
```

### 6. Start the Server
```bash
npm run server
```

## Key Changes

### Database Models
- All Mongoose models have been converted to Prisma schema
- Models are now defined in `prisma/schema.prisma`
- Old model files in `models/` are no longer used but kept for reference

### Controllers
- All controllers now use Prisma Client instead of Mongoose models
- Import `prisma` from `config/db.js` instead of model files
- Query syntax has been updated to Prisma format

### Enums
- Role: `"user"` → `"USER"`, `"admin"` → `"ADMIN"`
- Order Status: Uses enum values (PENDING, PAID, etc.)
- Payment Status: Uses enum values (PENDING, SUCCESS, FAILED)
- Subscription Status: Uses enum values (ACTIVE, CANCELLED, COMPLETED)

### Relations
- User-Order: One-to-many relationship
- User-Subscription: One-to-many relationship
- Order-OrderItem: One-to-many relationship
- Subscription-SubscriptionItem: One-to-many relationship
- Food-OrderItem: Many-to-one relationship
- Food-SubscriptionItem: Many-to-one relationship

## Useful Commands

```bash
# Generate Prisma Client after schema changes
npm run db:generate

# Create and apply a new migration
npm run db:migrate

# Push schema changes directly (dev only)
npm run db:push

# Open Prisma Studio (database GUI)
npm run db:studio
```

## Notes

- The old Mongoose model files are still present but unused
- All JSON fields (addresses, cartData, nutrition, etc.) are stored as JSONB in PostgreSQL
- Timestamps are automatically handled by Prisma
- UUIDs are used as primary keys instead of MongoDB ObjectIds




