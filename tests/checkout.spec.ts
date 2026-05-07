import { test, expect } from "@playwright/test";

async function addProductToCart(page: import("@playwright/test").Page) {
  await page.goto("/products");
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByTestId("btn-add-to-cart").first().click();
  await page.waitForTimeout(500);
}

async function loginAsUser(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByTestId("input-email").fill("user@shop.com");
  await page.getByTestId("input-password").fill("user1234");
  await page.getByTestId("btn-login").click();
  await page.waitForURL("/products");
}

test.describe("Checkout Flow", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsUser(page);
    await addProductToCart(page);
  });

  test("should redirect to cart if cart is empty", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/checkout");
    await expect(page).toHaveURL("/cart");
  });

  test("should display shipping step", async ({ page }) => {
    await page.goto("/cart");
    await page.getByTestId("btn-checkout").click();
    await expect(page.getByTestId("checkout-title")).toBeVisible();
    await expect(page.getByTestId("step-shipping")).toBeVisible();
    await expect(page.getByTestId("input-first-name")).toBeVisible();
    await expect(page.getByTestId("input-address")).toBeVisible();
    await expect(page.getByTestId("input-phone")).toBeVisible();
  });

  test("should not proceed if required fields are empty", async ({ page }) => {
    await page.goto("/cart");
    await page.getByTestId("btn-checkout").click();
    await expect(page.getByTestId("btn-next-review")).toBeDisabled();
  });

  test("should proceed to review step after filling shipping", async ({ page }) => {
    await page.goto("/cart");
    await page.getByTestId("btn-checkout").click();
    await page.getByTestId("input-first-name").fill("John");
    await page.getByTestId("input-last-name").fill("Doe");
    await page.getByTestId("input-phone").fill("0812345678");
    await page.getByTestId("input-address").fill("123 Main Street");
    await page.getByTestId("input-city").fill("Bangkok");
    await page.getByTestId("btn-next-review").click();
    await expect(page.getByTestId("step-review")).toBeVisible();
  });

  test("should show order summary in review step", async ({ page }) => {
    await page.goto("/cart");
    await page.getByTestId("btn-checkout").click();
    await page.getByTestId("input-first-name").fill("John");
    await page.getByTestId("input-last-name").fill("Doe");
    await page.getByTestId("input-phone").fill("0812345678");
    await page.getByTestId("input-address").fill("123 Main Street");
    await page.getByTestId("input-city").fill("Bangkok");
    await page.getByTestId("btn-next-review").click();
    await expect(page.getByTestId("review-items")).toBeVisible();
    await expect(page.getByTestId("review-total")).toBeVisible();
  });

  test("should go back to shipping from review", async ({ page }) => {
    await page.goto("/cart");
    await page.getByTestId("btn-checkout").click();
    await page.getByTestId("input-first-name").fill("John");
    await page.getByTestId("input-last-name").fill("Doe");
    await page.getByTestId("input-phone").fill("0812345678");
    await page.getByTestId("input-address").fill("123 Main Street");
    await page.getByTestId("input-city").fill("Bangkok");
    await page.getByTestId("btn-next-review").click();
    await page.getByTestId("btn-back-shipping").click();
    await expect(page.getByTestId("step-shipping")).toBeVisible();
  });

  test("should complete order and show success", async ({ page }) => {
    await page.goto("/cart");
    await page.getByTestId("btn-checkout").click();
    await page.getByTestId("input-first-name").fill("John");
    await page.getByTestId("input-last-name").fill("Doe");
    await page.getByTestId("input-phone").fill("0812345678");
    await page.getByTestId("input-address").fill("123 Main Street");
    await page.getByTestId("input-city").fill("Bangkok");
    await page.getByTestId("btn-next-review").click();
    await page.getByTestId("btn-place-order").click();
    await expect(page.getByTestId("checkout-success")).toBeVisible();
    await expect(page.getByTestId("order-id")).toBeVisible();
  });

  test("should navigate to orders page after checkout", async ({ page }) => {
    await page.goto("/cart");
    await page.getByTestId("btn-checkout").click();
    await page.getByTestId("input-first-name").fill("John");
    await page.getByTestId("input-last-name").fill("Doe");
    await page.getByTestId("input-phone").fill("0812345678");
    await page.getByTestId("input-address").fill("123 Main Street");
    await page.getByTestId("input-city").fill("Bangkok");
    await page.getByTestId("btn-next-review").click();
    await page.getByTestId("btn-place-order").click();
    await page.getByTestId("btn-view-orders").click();
    await expect(page).toHaveURL("/orders");
    await expect(page.getByTestId("orders-list")).toBeVisible();
  });
});
