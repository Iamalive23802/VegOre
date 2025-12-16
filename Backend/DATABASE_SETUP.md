# Database Setup for "Ankush Foods"

## Quick Setup

Since your database is named **"Ankush Foods"** (with a space), you need to create a `.env` file in the `Backend` directory with the following configuration:

## Step 1: Create .env file

Create a file named `.env` in the `VegOre/Backend/` directory with this content:

```env
# Database Configuration
# Replace YOUR_PASSWORD with your actual PostgreSQL password
# Note: Database name "Ankush Foods" has a space, so it's URL-encoded as "Ankush%20Foods"
DATABASE_URL="postgresql://vedantpatil:YOUR_PASSWORD@localhost:5432/Ankush%20Foods?schema=public"

# Server Configuration
PORT=4000
NODE_ENV=development

# JWT Secret (change this to a secure random string)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id_here

# Cloudinary Configuration (if using)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## Step 2: Update the password

Replace `YOUR_PASSWORD` with your actual PostgreSQL password for the user `vedantpatil`.

## Step 3: Run the SQL script

Execute the `database/create_tables.sql` script in your "Ankush Foods" database to create all the tables.

You can do this by:
1. Opening pgAdmin or your PostgreSQL client
2. Connecting to your database
3. Running the SQL script from `database/create_tables.sql`

## Step 4: Generate Prisma Client

```bash
cd VegOre/Backend
npm run db:generate
```

## Step 5: Start the server

```bash
npm run server
```

## Important Notes

- The database name "Ankush Foods" contains a space, which is why it's URL-encoded as `Ankush%20Foods` in the connection string
- Make sure your PostgreSQL server is running on `localhost:5432`
- The username `vedantpatil` should match your PostgreSQL user
- If you don't have a password set, you can use an empty password: `postgresql://vedantpatil@localhost:5432/Ankush%20Foods?schema=public`

## Alternative: If you want to rename the database

If you prefer a database name without spaces, you can:
1. Rename the database to `ankush_foods` or `ankushfoods`
2. Update the DATABASE_URL to: `postgresql://vedantpatil:YOUR_PASSWORD@localhost:5432/ankush_foods?schema=public`




