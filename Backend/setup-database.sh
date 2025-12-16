#!/bin/bash

# Database Setup Script for "Ankush Foods"
# This script helps you create/update your .env file

echo "🔧 Setting up database connection for 'Ankush Foods'..."
echo ""

# Check if .env exists
if [ -f .env ]; then
    echo "⚠️  .env file already exists"
    read -p "Do you want to update the DATABASE_URL? (y/n): " update
    if [ "$update" != "y" ]; then
        echo "Cancelled."
        exit 0
    fi
fi

# Get password
echo ""
read -sp "Enter PostgreSQL password for user 'vedantpatil' (press Enter if no password): " password
echo ""

# Build DATABASE_URL
if [ -z "$password" ]; then
    DATABASE_URL="postgresql://vedantpatil@localhost:5432/Ankush%20Foods?schema=public"
else
    DATABASE_URL="postgresql://vedantpatil:${password}@localhost:5432/Ankush%20Foods?schema=public"
fi

# Create or update .env file
if [ -f .env ]; then
    # Update existing .env
    if grep -q "^DATABASE_URL=" .env; then
        # Replace existing DATABASE_URL
        sed -i.bak "s|^DATABASE_URL=.*|DATABASE_URL=\"${DATABASE_URL}\"|" .env
        echo "✅ Updated DATABASE_URL in .env file"
    else
        # Add DATABASE_URL if it doesn't exist
        echo "" >> .env
        echo "DATABASE_URL=\"${DATABASE_URL}\"" >> .env
        echo "✅ Added DATABASE_URL to .env file"
    fi
else
    # Create new .env file
    cat > .env << EOF
# Database Configuration
DATABASE_URL="${DATABASE_URL}"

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
EOF
    echo "✅ Created .env file with DATABASE_URL"
fi

echo ""
echo "📊 Database connection configured:"
echo "   Database: Ankush Foods"
echo "   Host: localhost:5432"
echo "   User: vedantpatil"
echo ""
echo "Next steps:"
echo "1. Run the SQL script: database/create_tables.sql in your 'Ankush Foods' database"
echo "2. Generate Prisma Client: npm run db:generate"
echo "3. Start server: npm run server"


