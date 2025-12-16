-- ============================================
-- Drop All Tables and Enums (Use with Caution!)
-- ============================================
-- This script will delete all tables, triggers, functions, and enums
-- WARNING: This will delete all data!

-- Drop tables in reverse order (child tables first)
DROP TABLE IF EXISTS "subscription_items" CASCADE;
DROP TABLE IF EXISTS "subscriptions" CASCADE;
DROP TABLE IF EXISTS "order_items" CASCADE;
DROP TABLE IF EXISTS "orders" CASCADE;
DROP TABLE IF EXISTS "foods" CASCADE;
DROP TABLE IF EXISTS "users" CASCADE;

-- Drop function
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- Drop enums
DROP TYPE IF EXISTS "SubscriptionStatus" CASCADE;
DROP TYPE IF EXISTS "PaymentStatus" CASCADE;
DROP TYPE IF EXISTS "OrderStatus" CASCADE;
DROP TYPE IF EXISTS "Category" CASCADE;
DROP TYPE IF EXISTS "Section" CASCADE;
DROP TYPE IF EXISTS "Role" CASCADE;

-- ============================================
-- All tables and types have been dropped.
-- ============================================

