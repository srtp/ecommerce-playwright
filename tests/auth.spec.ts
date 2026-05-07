import { test, expect } from "@playwright/test";

test.describe("Authentication", () => {
  test("should show login page", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByTestId("login-title")).toHaveText("Sign In");
    await expect(page.getByTestId("input-email")).toBeVisible();
    await expect(page.getByTestId("input-password")).toBeVisible();
    await expect(page.getByTestId("btn-login")).toBeVisible();
  });

  test("should show error on invalid credentials", async ({ page }) => {
    await page.goto("/login");
    await page.getByTestId("input-email").fill("wrong@email.com");
    await page.getByTestId("input-password").fill("wrongpassword");
    await page.getByTestId("btn-login").click();
    await expect(page.getByTestId("error-message")).toBeVisible();
  });

  test("should login successfully with valid credentials", async ({ page }) => {
    await page.goto("/login");
    await page.getByTestId("input-email").fill("user@shop.com");
    await page.getByTestId("input-password").fill("user1234");
    await page.getByTestId("btn-login").click();
    await expect(page).toHaveURL("/products");
  });

  test("should show register page", async ({ page }) => {
    await page.goto("/register");
    await expect(page.getByTestId("register-title")).toHaveText("Create Account");
    await expect(page.getByTestId("input-name")).toBeVisible();
    await expect(page.getByTestId("input-email")).toBeVisible();
    await expect(page.getByTestId("input-password")).toBeVisible();
    await expect(page.getByTestId("input-confirm")).toBeVisible();
  });

  test("should show error when passwords do not match", async ({ page }) => {
    await page.goto("/register");
    await page.getByTestId("input-name").fill("Test User");
    await page.getByTestId("input-email").fill("new@test.com");
    await page.getByTestId("input-password").fill("password123");
    await page.getByTestId("input-confirm").fill("different123");
    await page.getByTestId("btn-register").click();
    await expect(page.getByTestId("error-message")).toContainText("match");
  });

  test("should register a new user and redirect to login", async ({ page }) => {
    const uniqueEmail = `test_${Date.now()}@test.com`;
    await page.goto("/register");
    await page.getByTestId("input-name").fill("New User");
    await page.getByTestId("input-email").fill(uniqueEmail);
    await page.getByTestId("input-password").fill("password123");
    await page.getByTestId("input-confirm").fill("password123");
    await page.getByTestId("btn-register").click();
    await expect(page).toHaveURL("/login");
  });

  test("should navigate between login and register", async ({ page }) => {
    await page.goto("/login");
    await page.getByTestId("link-register").click();
    await expect(page).toHaveURL("/register");
    await page.getByTestId("link-login").click();
    await expect(page).toHaveURL("/login");
  });
});
