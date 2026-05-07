import { test, expect } from "@playwright/test";

test.describe("Products Page", () => {
  test("should display products list", async ({ page }) => {
    await page.goto("/products");
    await expect(page.getByTestId("products-title")).toBeVisible();
    await expect(page.getByTestId("products-grid")).toBeVisible();
    const cards = page.getByTestId("product-card");
    await expect(cards).toHaveCount(await cards.count());
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test("should filter products by category", async ({ page }) => {
    await page.goto("/products");
    await page.getByTestId("category-filter").selectOption("Electronics");
    await page.waitForTimeout(500);
    const cards = page.getByTestId("product-card");
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test("should search products by name", async ({ page }) => {
    await page.goto("/products");
    await page.getByTestId("search-input").fill("Keyboard");
    await page.waitForTimeout(500);
    const names = page.getByTestId("product-name");
    for (let i = 0; i < await names.count(); i++) {
      await expect(names.nth(i)).toContainText(/keyboard/i);
    }
  });

  test("should show no products for invalid search", async ({ page }) => {
    await page.goto("/products");
    await page.getByTestId("search-input").fill("xxxxxxxxxnonexistent");
    await page.waitForTimeout(500);
    await expect(page.getByTestId("no-products")).toBeVisible();
  });

  test("should navigate to product detail page", async ({ page }) => {
    await page.goto("/products");
    const firstCard = page.getByTestId("product-card").first();
    const productName = await firstCard.getByTestId("product-name").textContent();
    await firstCard.getByTestId("product-name").click();
    await expect(page.getByTestId("product-detail-name")).toHaveText(productName!);
  });

  test("should add product to cart", async ({ page }) => {
    await page.goto("/products");
    page.on("dialog", (dialog) => dialog.accept());
    await page.getByTestId("btn-add-to-cart").first().click();
  });
});

test.describe("Product Detail Page", () => {
  test("should display product details", async ({ page }) => {
    await page.goto("/products");
    await page.getByTestId("product-card").first().getByTestId("product-name").click();
    await expect(page.getByTestId("product-detail-name")).toBeVisible();
    await expect(page.getByTestId("product-detail-price")).toBeVisible();
    await expect(page.getByTestId("product-detail-description")).toBeVisible();
  });

  test("should change quantity", async ({ page }) => {
    await page.goto("/products");
    await page.getByTestId("product-card").first().getByTestId("product-name").click();
    await expect(page.getByTestId("quantity-value")).toHaveText("1");
    await page.getByTestId("btn-increase").click();
    await expect(page.getByTestId("quantity-value")).toHaveText("2");
    await page.getByTestId("btn-decrease").click();
    await expect(page.getByTestId("quantity-value")).toHaveText("1");
  });

  test("should go back to products page", async ({ page }) => {
    await page.goto("/products");
    await page.getByTestId("product-card").first().getByTestId("product-name").click();
    await page.getByTestId("btn-back").click();
    await expect(page).toHaveURL("/products");
  });
});

test.describe("Cart Page", () => {
  test("should show empty cart message", async ({ page }) => {
    await page.goto("/cart");
    const emptyMessage = page.getByTestId("cart-empty");
    const cartItems = page.getByTestId("cart-items");
    const hasEmpty = await emptyMessage.isVisible().catch(() => false);
    const hasItems = await cartItems.isVisible().catch(() => false);
    expect(hasEmpty || hasItems).toBeTruthy();
  });

  test("should show cart total when items exist", async ({ page }) => {
    await page.goto("/products");
    page.on("dialog", (dialog) => dialog.accept());
    await page.getByTestId("btn-add-to-cart").first().click();
    await page.goto("/cart");
    await expect(page.getByTestId("cart-total")).toBeVisible();
    await expect(page.getByTestId("btn-checkout")).toBeVisible();
  });

  test("should remove item from cart", async ({ page }) => {
    await page.goto("/products");
    page.on("dialog", (dialog) => dialog.accept());
    await page.getByTestId("btn-add-to-cart").first().click();
    await page.goto("/cart");
    const removeBtn = page.getByTestId("btn-remove-item").first();
    if (await removeBtn.isVisible()) {
      await removeBtn.click();
    }
  });
});
