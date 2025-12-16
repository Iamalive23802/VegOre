# Quick Setup - Point to "Ankush Foods" Database

## Option 1: Manual Setup (Recommended)

Create or edit the `.env` file in `VegOre/Backend/` directory:

```env
DATABASE_URL="postgresql://vedantpatil:YOUR_PASSWORD@localhost:5432/Ankush%20Foods?schema=public"
PORT=4000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
GOOGLE_CLIENT_ID=your_google_client_id_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Important:** Replace `YOUR_PASSWORD` with your actual PostgreSQL password. If you don't have a password, use:
```env
DATABASE_URL="postgresql://vedantpatil@localhost:5432/Ankush%20Foods?schema=public"
```

## Option 2: Use Setup Script

Run the setup script:
```bash
cd VegOre/Backend
./setup-database.sh
```

This will prompt you for your password and create/update the `.env` file automatically.

## After Setup

1. **Run the SQL script** in your "Ankush Foods" database:
   - Open pgAdmin or your PostgreSQL client
   - Connect to "Ankush Foods" database
   - Execute `database/create_tables.sql`

2. **Generate Prisma Client:**
   ```bash
   npm run db:generate
   ```

3. **Start the server:**
   ```bash
   npm run server
   ```

The server will now connect to your "Ankush Foods" database!


