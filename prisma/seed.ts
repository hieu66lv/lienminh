import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create admin user
  const adminHash = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      email: "admin@shop.vn",
      passwordHash: adminHash,
      displayName: "Admin",
      role: "ADMIN",
      balance: 0,
    },
  });
  console.log("✅ Admin user created:", admin.username);

  // Create categories
  const categories = [
    { name: "Liên Minh Huyền Thoại", slug: "lien-minh", description: "Nick LMHT Riot", sortOrder: 1 },
    { name: "Đấu Trường Chân Lý", slug: "tft", description: "Nick TFT", sortOrder: 2 },
    { name: "Valorant", slug: "valorant", description: "Nick Valorant", sortOrder: 3 },
    { name: "Liên Quân Mobile", slug: "lien-quan", description: "Nick Liên Quân", sortOrder: 4 },
    { name: "Free Fire", slug: "free-fire", description: "Nick Free Fire", sortOrder: 5 },
    { name: "PUBG Mobile", slug: "pubg", description: "Nick PUBG Mobile", sortOrder: 6 },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log("✅ Categories created:", categories.length);

  // Create default settings
  const settings = [
    { key: "shop_name", value: "ShopGame.VN" },
    { key: "contact_zalo", value: "0123456789" },
    { key: "contact_facebook", value: "https://facebook.com/shopgame" },
    { key: "contact_email", value: "support@shopgame.vn" },
  ];

  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }
  console.log("✅ Settings created");

  console.log("🎉 Seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
