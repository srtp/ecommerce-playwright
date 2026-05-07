import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin1234", 10);
  const userPassword = await bcrypt.hash("user1234", 10);

  await prisma.user.upsert({
    where: { email: "admin@shop.com" },
    update: {},
    create: { name: "Admin User", email: "admin@shop.com", password: adminPassword, role: "ADMIN" },
  });

  await prisma.user.upsert({
    where: { email: "user@shop.com" },
    update: {},
    create: { name: "Test User", email: "user@shop.com", password: userPassword, role: "USER" },
  });

  const products = [
    { name: "Wireless Headphones", description: "High quality wireless headphones with noise cancellation", price: 2990, stock: 15, category: "Electronics" },
    { name: "Mechanical Keyboard", description: "RGB mechanical keyboard with tactile switches", price: 3500, stock: 8, category: "Electronics" },
    { name: "Running Shoes", description: "Lightweight and comfortable running shoes for all terrains", price: 1890, stock: 20, category: "Sports" },
    { name: "Yoga Mat", description: "Non-slip eco-friendly yoga mat", price: 590, stock: 30, category: "Sports" },
    { name: "Python Programming Book", description: "Complete guide to Python programming for beginners", price: 450, stock: 25, category: "Books" },
    { name: "Clean Code", description: "A handbook of agile software craftsmanship", price: 520, stock: 12, category: "Books" },
    { name: "Coffee Maker", description: "Automatic drip coffee maker with built-in grinder", price: 2200, stock: 5, category: "Home & Garden" },
    { name: "Smart LED Bulb", description: "WiFi-enabled smart bulb with 16 million colors", price: 350, stock: 50, category: "Home & Garden" },
    { name: "Classic T-Shirt", description: "100% cotton classic fit t-shirt available in multiple colors", price: 290, stock: 100, category: "Clothing" },
    { name: "Denim Jacket", description: "Vintage wash denim jacket with distressed details", price: 1290, stock: 18, category: "Clothing" },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  console.log("✅ Seed data created");
  console.log("   Admin: admin@shop.com / admin1234");
  console.log("   User:  user@shop.com / user1234");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
