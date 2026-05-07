import { test, expect } from "@playwright/test";

async function loginAsAdmin(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByTestId("input-email").fill("admin@shop.com");
  await page.getByTestId("input-password").fill("admin1234");
  await page.getByTestId("btn-login").click();
  await page.waitForURL("/products");
}

test.describe("Admin Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("should show admin link in navbar for admin user", async ({ page }) => {
    await expect(page.getByTestId("nav-admin")).toBeVisible();
  });

  test("should display admin dashboard with stats", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.getByTestId("admin-title")).toBeVisible();
    await expect(page.getByTestId("stat-orders")).toBeVisible();
    await expect(page.getByTestId("stat-products")).toBeVisible();
    await expect(page.getByTestId("stat-revenue")).toBeVisible();
    await expect(page.getByTestId("stat-pending")).toBeVisible();
  });

  test("should navigate to products management", async ({ page }) => {
    await page.goto("/admin");
    await page.getByTestId("link-admin-products").click();
    await expect(page).toHaveURL("/admin/products");
    await expect(page.getByTestId("admin-products-title")).toBeVisible();
  });

  test("should navigate to orders management", async ({ page }) => {
    await page.goto("/admin");
    await page.getByTestId("link-admin-orders").click();
    await expect(page).toHaveURL("/admin/orders");
    await expect(page.getByTestId("admin-orders-title")).toBeVisible();
  });
});

test.describe("Admin Product Management", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/products");
  });

  test("should display products table", async ({ page }) => {
    await expect(page.getByTestId("products-table")).toBeVisible();
    const rows = page.getByTestId("product-row");
    expect(await rows.count()).toBeGreaterThan(0);
  });

  test("should open product form on Add button click", async ({ page }) => {
    await page.getByTestId("btn-add-product").click();
    await expect(page.getByTestId("product-form")).toBeVisible();
    await expect(page.getByTestId("input-product-name")).toBeVisible();
  });

  test("should create a new product", async ({ page }) => {
    await page.getByTestId("btn-add-product").click();
    await page.getByTestId("input-product-name").fill("Test Product");
    await page.getByTestId("input-product-category").fill("Electronics");
    await page.getByTestId("input-product-price").fill("999");
    await page.getByTestId("input-product-stock").fill("10");
    await page.getByTestId("input-product-description").fill("Test product description");
    await page.getByTestId("btn-save-product").click();
    await expect(page.getByTestId("product-form")).not.toBeVisible();
    const names = page.getByTestId("product-row-name");
    const texts = await names.allTextContents();
    expect(texts).toContain("Test Product");
  });

  test("should open edit form with existing data", async ({ page }) => {
    const firstName = await page.getByTestId("product-row-name").first().textContent();
    await page.getByTestId("btn-edit-product").first().click();
    await expect(page.getByTestId("product-form")).toBeVisible();
    const nameInput = page.getByTestId("input-product-name");
    await expect(nameInput).toHaveValue(firstName!);
  });

  test("should delete a product", async ({ page }) => {
    const initialCount = await page.getByTestId("product-row").count();
    page.on("dialog", (dialog) => dialog.accept());
    await page.getByTestId("btn-delete-product").last().click();
    await page.waitForTimeout(500);
    const newCount = await page.getByTestId("product-row").count();
    expect(newCount).toBeLessThan(initialCount);
  });
});

test.describe("Admin Order Management", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/orders");
  });

  test("should display orders table", async ({ page }) => {
    await expect(page.getByTestId("orders-table")).toBeVisible();
  });

  test("should update order status", async ({ page }) => {
    const rows = page.getByTestId("order-row");
    if (await rows.count() > 0) {
      const statusSelect = rows.first().getByTestId("select-order-status");
      await statusSelect.selectOption("PROCESSING");
      await page.waitForTimeout(500);
      const badge = rows.first().getByTestId("order-status-badge");
      await expect(badge).toHaveText("PROCESSING");
    }
  });
});

test.describe("Role-based Access Control", () => {
  test("should not show admin link for regular user", async ({ page }) => {
    await page.goto("/login");
    await page.getByTestId("input-email").fill("user@shop.com");
    await page.getByTestId("input-password").fill("user1234");
    await page.getByTestId("btn-login").click();
    await page.waitForURL("/products");
    await expect(page.getByTestId("nav-admin")).not.toBeVisible();
  });

  test("should redirect to home when unauthorized user visits admin", async ({ page }) => {
    await page.goto("/login");
    await page.getByTestId("input-email").fill("user@shop.com");
    await page.getByTestId("input-password").fill("user1234");
    await page.getByTestId("btn-login").click();
    await page.waitForURL("/products");
    await page.goto("/admin");
    // Admin page redirects unauthorized users
    await page.waitForTimeout(1000);
    await expect(page).not.toHaveURL("/admin");
  });
});
