import prisma from "./config/db.js";
import bcrypt from "bcrypt";
import dotenv from "dotenv";

dotenv.config();

// Default admin credentials (change these if needed)
const DEFAULT_ADMIN = {
  name: "Admin",
  email: "admin@vegore.com",
  password: "admin123"
};

async function setupAdmin() {
  try {
    console.log("🔗 Connecting to database...");
    await prisma.$connect();
    console.log("✅ Database connected\n");

    // Check if admin already exists
    const existingAdmin = await prisma.user.findFirst({
      where: { 
        email: DEFAULT_ADMIN.email,
        role: "ADMIN" 
      }
    });

    if (existingAdmin) {
      console.log("⚠️  Admin already exists!");
      console.log(`📧 Email: ${existingAdmin.email}`);
      console.log(`👤 Name: ${existingAdmin.name}`);
      console.log("\n💡 You can use these credentials to login:");
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Password: [The password you set when creating this admin]`);
      await prisma.$disconnect();
      return;
    }

    // Create admin user
    console.log("🔨 Creating admin user...");
    const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN.password, 10);

    const admin = await prisma.user.create({
      data: {
        name: DEFAULT_ADMIN.name,
        email: DEFAULT_ADMIN.email,
        password: hashedPassword,
        role: "ADMIN",
      },
    });

    console.log("✅ Admin created successfully!\n");
    console.log("=".repeat(50));
    console.log("📋 ADMIN CREDENTIALS:");
    console.log("=".repeat(50));
    console.log(`📧 Email: ${admin.email}`);
    console.log(`🔑 Password: ${DEFAULT_ADMIN.password}`);
    console.log(`👤 Name: ${admin.name}`);
    console.log("=".repeat(50));
    console.log("\n⚠️  IMPORTANT: Change the password after first login!");
    console.log("\n✅ You can now login to the admin panel with these credentials.");

    await prisma.$disconnect();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error setting up admin:", error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
}

// Run the setup
setupAdmin();

