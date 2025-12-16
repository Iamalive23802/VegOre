-- ============================================
-- VegOre PostgreSQL Database Schema
-- ============================================
-- This script creates all tables for the VegOre application
-- Matches the Prisma schema exactly
-- Run this script after creating the database
-- ============================================

-- ============================================
-- 1. CREATE ENUM TYPES
-- ============================================

-- User role enum (uppercase to match Prisma)
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- Food section enum
CREATE TYPE "Section" AS ENUM ('normal', 'vegan', 'jain');

-- Food category enum
CREATE TYPE "Category" AS ENUM ('meals', 'salads', 'smoothies');

-- Order status enum
CREATE TYPE "OrderStatus" AS ENUM ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled');

-- Payment status enum
CREATE TYPE "PaymentStatus" AS ENUM ('pending', 'success', 'failed');

-- Subscription status enum
CREATE TYPE "SubscriptionStatus" AS ENUM ('active', 'cancelled', 'completed');

-- ============================================
-- 2. CREATE TABLES
-- ============================================

-- --------------------------------------------
-- Users Table
-- --------------------------------------------
CREATE TABLE "users" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL UNIQUE,
    "googleId" VARCHAR(255) DEFAULT '',
    "picture" VARCHAR(500) DEFAULT '',
    "password" VARCHAR(255) DEFAULT '',
    "role" "Role" NOT NULL DEFAULT 'USER',
    "addresses" JSONB DEFAULT '[]'::jsonb,
    "cartData" JSONB DEFAULT '{}'::jsonb,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Index on email for faster lookups
CREATE INDEX "users_email_idx" ON "users"("email");
CREATE INDEX "users_googleId_idx" ON "users"("googleId");

-- --------------------------------------------
-- Foods Table
-- --------------------------------------------
CREATE TABLE "foods" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "foodId" INTEGER NOT NULL UNIQUE,
    "name" VARCHAR(255) NOT NULL,
    "img" VARCHAR(500) NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "nutrition" JSONB NOT NULL,
    "ingredients" JSONB NOT NULL,
    "section" "Section" NOT NULL,
    "category" "Category" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for faster queries
CREATE INDEX "foods_foodId_idx" ON "foods"("foodId");
CREATE INDEX "foods_section_idx" ON "foods"("section");
CREATE INDEX "foods_category_idx" ON "foods"("category");
CREATE INDEX "foods_section_category_idx" ON "foods"("section", "category");

-- --------------------------------------------
-- Orders Table
-- --------------------------------------------
CREATE TABLE "orders" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID,
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(50) NOT NULL,
    "address" JSONB NOT NULL,
    "total" DOUBLE PRECISION NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'pending',
    "paymentProvider" VARCHAR(100),
    "paymentId" VARCHAR(255),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "orders_userId_fkey" FOREIGN KEY ("userId") 
        REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Indexes for faster queries
CREATE INDEX "orders_userId_idx" ON "orders"("userId");
CREATE INDEX "orders_status_idx" ON "orders"("status");
CREATE INDEX "orders_email_idx" ON "orders"("email");
CREATE INDEX "orders_createdAt_idx" ON "orders"("createdAt" DESC);

-- --------------------------------------------
-- Order Items Table (separate table, not JSONB)
-- --------------------------------------------
CREATE TABLE "order_items" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "orderId" UUID NOT NULL,
    "dishId" UUID,
    "name" VARCHAR(255) NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "qty" INTEGER NOT NULL,
    CONSTRAINT "order_items_orderId_fkey" FOREIGN KEY ("orderId") 
        REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "order_items_dishId_fkey" FOREIGN KEY ("dishId") 
        REFERENCES "foods"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Indexes for order items
CREATE INDEX "order_items_orderId_idx" ON "order_items"("orderId");
CREATE INDEX "order_items_dishId_idx" ON "order_items"("dishId");

-- --------------------------------------------
-- Subscriptions Table
-- --------------------------------------------
CREATE TABLE "subscriptions" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID,
    "planType" VARCHAR(100),
    "planName" VARCHAR(255),
    "duration" INTEGER,
    "dietType" VARCHAR(100),
    "timeSlots" JSONB DEFAULT '[]'::jsonb,
    "specialNotes" TEXT,
    "userDetails" JSONB,
    "basePrice" DOUBLE PRECISION,
    "totalPrice" DOUBLE PRECISION,
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'pending',
    "orderId" VARCHAR(255),
    "payment" JSONB DEFAULT '{}'::jsonb,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "subscriptions_userId_fkey" FOREIGN KEY ("userId") 
        REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Indexes for faster queries
CREATE INDEX "subscriptions_userId_idx" ON "subscriptions"("userId");
CREATE INDEX "subscriptions_status_idx" ON "subscriptions"("status");
CREATE INDEX "subscriptions_paymentStatus_idx" ON "subscriptions"("paymentStatus");
CREATE INDEX "subscriptions_orderId_idx" ON "subscriptions"("orderId");
CREATE INDEX "subscriptions_createdAt_idx" ON "subscriptions"("createdAt" DESC);

-- --------------------------------------------
-- Subscription Items Table (separate table, not JSONB)
-- --------------------------------------------
CREATE TABLE "subscription_items" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "subscriptionId" UUID NOT NULL,
    "dishId" UUID,
    "name" VARCHAR(255) NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "qty" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "subscription_items_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") 
        REFERENCES "subscriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "subscription_items_dishId_fkey" FOREIGN KEY ("dishId") 
        REFERENCES "foods"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Indexes for subscription items
CREATE INDEX "subscription_items_subscriptionId_idx" ON "subscription_items"("subscriptionId");
CREATE INDEX "subscription_items_dishId_idx" ON "subscription_items"("dishId");

-- ============================================
-- 3. CREATE TRIGGERS FOR UPDATED_AT
-- ============================================

-- Function to update updatedAt timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON "users"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_foods_updated_at BEFORE UPDATE ON "foods"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON "orders"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON "subscriptions"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 4. COMMENTS (Optional but helpful)
-- ============================================

COMMENT ON TABLE "users" IS 'User accounts and authentication information';
COMMENT ON TABLE "foods" IS 'Food items/menu items available for order';
COMMENT ON TABLE "orders" IS 'Customer orders';
COMMENT ON TABLE "order_items" IS 'Individual items in an order';
COMMENT ON TABLE "subscriptions" IS 'Subscription plans and details';
COMMENT ON TABLE "subscription_items" IS 'Individual dishes in a subscription';

COMMENT ON COLUMN "users"."addresses" IS 'Array of saved delivery addresses in JSONB format';
COMMENT ON COLUMN "users"."cartData" IS 'User shopping cart data in JSONB format';
COMMENT ON COLUMN "foods"."nutrition" IS 'Nutrition information (calories, protein, carbs, fat) in JSONB format';
COMMENT ON COLUMN "foods"."ingredients" IS 'Array of ingredient strings in JSONB format';
COMMENT ON COLUMN "orders"."address" IS 'Delivery address in JSONB format';
COMMENT ON COLUMN "subscriptions"."userDetails" IS 'User details for subscription in JSONB format';
COMMENT ON COLUMN "subscriptions"."payment" IS 'Payment information in JSONB format';

-- ============================================
-- END OF SCRIPT
-- ============================================
