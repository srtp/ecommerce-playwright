# ShopNext - E-commerce + Playwright Practice

โปรเจค E-commerce สร้างด้วย Next.js สำหรับฝึก Playwright automation

## Tech Stack
- **Next.js 16** + TypeScript
- **Prisma 6** + SQLite
- **NextAuth v5** (Authentication)
- **Tailwind CSS**
- **Playwright** (E2E Testing)

## Getting Started

### 1. Setup database
```bash
npm run setup
# หรือ run ทีละขั้น:
npm run db:push     # สร้าง database
npm run db:seed     # ใส่ข้อมูลตัวอย่าง
```

### 2. Start dev server
```bash
npm run dev
```

### 3. Run Playwright tests
```bash
npm test              # run ทุก test
npm run test:ui       # เปิด Playwright UI mode (แนะนำ)
npm run test:headed   # run แบบเห็น browser
npm run test:auth     # test เฉพาะ authentication
npm run test:shop     # test เฉพาะ shop/products
npm run test:checkout # test เฉพาะ checkout flow
npm run test:admin    # test เฉพาะ admin features
```

## Test Accounts
| Role  | Email | Password |
|-------|-------|----------|
| Admin | admin@shop.com | admin1234 |
| User  | user@shop.com  | user1234  |

## Pages & Features

| Page | URL | Description |
|------|-----|-------------|
| Home | `/` | Landing page |
| Products | `/products` | Browse + search + filter |
| Product Detail | `/products/[id]` | Add to cart |
| Cart | `/cart` | View + remove items |
| Checkout | `/checkout` | Multi-step: shipping → review → confirm |
| My Orders | `/orders` | Order history |
| Admin Dashboard | `/admin` | Stats overview |
| Admin Products | `/admin/products` | CRUD products |
| Admin Orders | `/admin/orders` | Update order status |

## Playwright Learning Points

### สิ่งที่ฝึกได้ในแต่ละ test file:
- `auth.spec.ts` — Form interaction, navigation, error states
- `shop.spec.ts` — Search/filter, locators, product cards
- `checkout.spec.ts` — Multi-step form, state management
- `admin.spec.ts` — CRUD operations, role-based access, table interactions

### data-testid ที่ใช้ใน project
ทุก interactive element มี `data-testid` attribute เพื่อให้ Playwright หาได้ง่าย เช่น:
- `data-testid="btn-add-to-cart"`
- `data-testid="input-email"`
- `data-testid="product-card"`
