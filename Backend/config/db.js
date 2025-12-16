import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});

export const connectDB = async () => {
  try {
    if (process.env.DATABASE_URL) {
      // Extract database name from connection string for logging
      const dbUrl = process.env.DATABASE_URL;
      const dbMatch = dbUrl.match(/\/([^?]+)/);
      const dbName = dbMatch ? decodeURIComponent(dbMatch[1]) : "unknown";
      console.log("📊 Database URL configured");
      console.log("📁 Database name:", dbName);
      console.log("🔗 Host: localhost:5432");
    } else {
      console.log("⚠️  DATABASE_URL not set in .env file");
    }

    await prisma.$connect();

    console.log("✅ PostgreSQL Connected Successfully");
  } catch (error) {
    console.log("❌ PostgreSQL Connection Error:", error.message);
    process.exit(1);
  }
};

export default prisma;
