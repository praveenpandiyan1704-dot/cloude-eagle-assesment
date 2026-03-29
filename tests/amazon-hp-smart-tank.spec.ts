import { test, expect } from "@playwright/test";
import { HomePage } from "../pages/HomePage";
import { SearchResultsPage } from "../pages/SearchResultsPage";
import { ProductPage } from "../pages/ProductPage";
import { CartPage } from "../pages/CartPage";
import { TEST_DATA } from "../config/testData";

/**
 * End-to-end test: Amazon.in – HP Smart Tank Shopping Flow
 *
 * Scenario:
 *  1. Go to Amazon.in
 *  2. Search for "HP smart tank"
 *  3. Verify search results appear
 *  4. Select the product whose name contains "Smart Tank 589"
 *  5. Verify the Product Detail Page opens
 *  6. Set quantity to 2
 *  7. Click "Add to Cart"
 *  8. Verify cart subtotal appears and log the price
 *  9. Click "Go to Cart"
 * 10. Verify the Shopping Cart page opens
 * 11. Verify the cart item name and quantity
 */
test.describe("Amazon.in – HP Smart Tank Shopping Flow", () => {
    test(
        `Search "${TEST_DATA.searchTerm}" → select "${TEST_DATA.productNameKeyword}" → add ${TEST_DATA.quantity} to cart → verify cart`,
        async ({ page }) => {
            const homePage = new HomePage(page);
            const searchResultsPage = new SearchResultsPage(page);
            const productPage = new ProductPage(page);
            const cartPage = new CartPage(page);

            // ── Step 1: Navigate to Amazon.in ───────────────────────────────────────
            await test.step("Navigate to Amazon.in", async () => {
                await homePage.goto();
            });

            // ── Step 2: Search for the product ──────────────────────────────────────
            await test.step(`Search for "${TEST_DATA.searchTerm}"`, async () => {
                await homePage.search(TEST_DATA.searchTerm);
            });

            // ── Step 3: Verify search results appear ────────────────────────────────
            await test.step("Verify search results appear", async () => {
                await searchResultsPage.verifyResultsAppear();
            });

            // ── Step 4: Select the target product ───────────────────────────────────
            await test.step(`Select product containing "${TEST_DATA.productNameKeyword}"`, async () => {
                await searchResultsPage.selectProductByName(TEST_DATA.productNameKeyword);
            });

            // ── Step 5: Verify product page opened ──────────────────────────────────
            await test.step("Verify product page opens", async () => {
                await productPage.verifyProductPageOpen(TEST_DATA.productNameKeyword);
            });

            // ── Step 6: Set quantity to 2 ────────────────────────────────────────────
            await test.step(`Set quantity to ${TEST_DATA.quantity}`, async () => {
                await productPage.setQuantity(TEST_DATA.quantity);
            });

            // ── Step 7: Add to cart ──────────────────────────────────────────────────
            await test.step("Click 'Add to Cart'", async () => {
                await productPage.addToCart();
            });

            // ── Step 8: Verify cart subtotal appears ────────────────────────────────
            await test.step("Verify cart subtotal appears and log price", async () => {
                await productPage.verifyCartSubtotalAppears();
            });

            // ── Step 9: Click "Go to Cart" ──────────────────────────────────────────
            await test.step("Click 'Go to Cart'", async () => {
                await productPage.goToCart();
            });

            // ── Step 10: Verify Shopping Cart page opens ─────────────────────────────
            await test.step("Verify Shopping Cart page opens", async () => {
                await cartPage.verifyCartOpen();
            });

            // ── Step 11: Verify item name and quantity in cart ───────────────────────
            await test.step(
                `Verify cart contains "${TEST_DATA.productNameKeyword}" with quantity ${TEST_DATA.quantity}`,
                async () => {
                    await cartPage.verifyItemInCart(
                        TEST_DATA.productNameKeyword,
                        TEST_DATA.quantity
                    );
                }
            );
        }
    );
});
