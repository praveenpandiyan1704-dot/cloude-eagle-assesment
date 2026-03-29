import { Page, Locator, expect } from "@playwright/test";

/**
 * Page Object for the Amazon.in Shopping Cart page.
 */
export class CartPage {
    readonly page: Page;

    // Cart page heading
    private readonly cartHeading: Locator;
    // Each line item in the cart
    private readonly cartItems: Locator;

    constructor(page: Page) {
        this.page = page;
        // Amazon renders the cart heading as "Shopping Cart" inside #sc-active-cart or #activeCartViewForm
        this.cartHeading = page.locator(
            "#sc-active-cart h2, #activeCartViewForm h2, .sc-list-body-flyout-title, h1"
        ).filter({ hasText: /cart/i }).first();

        // Each cart line item
        this.cartItems = page.locator('[data-name="Active Items"] .sc-list-item, .sc-list-item-content');
    }

    /**
     * Asserts the Shopping Cart page has opened by checking for the cart heading.
     */
    async verifyCartOpen(): Promise<void> {
        // Wait for URL to settle on a cart-related path
        await this.page.waitForURL(/\/cart|\/gp\/cart/, { timeout: 30_000 });

        // Verify a cart heading is present
        const heading = this.page
            .locator("h1, h2")
            .filter({ hasText: /shopping cart|your cart|cart/i })
            .first();

        await expect(heading, "Shopping Cart page heading should be visible").toBeVisible({
            timeout: 20_000,
        });

        console.log("✔ Shopping Cart page is open");
    }

    /**
     * Verifies that at least one cart item contains the given product name keyword
     * and that its quantity matches `expectedQty`.
     *
     * @param nameKeyword - Partial/case-insensitive product name to look for
     * @param expectedQty - The expected quantity value
     */
    async verifyItemInCart(nameKeyword: string, expectedQty: number): Promise<void> {
        // Cart item title links
        const itemTitles = this.page.locator(
            ".sc-product-title, [data-name='Active Items'] .a-truncate-full, .sc-list-item .a-text-normal"
        );

        await expect(
            itemTitles.first(),
            "At least one cart item title should be visible"
        ).toBeVisible({ timeout: 20_000 });

        // Find the item matching the keyword
        const matchingTitle = itemTitles.filter({
            hasText: new RegExp(nameKeyword, "i"),
        }).first();

        await expect(
            matchingTitle,
            `Expected a cart item containing "${nameKeyword}" to be present`
        ).toBeVisible({ timeout: 10_000 });

        const titleText = await matchingTitle.innerText();
        console.log(`✔ Cart item found: "${titleText.trim()}"`);

        // Verify quantity — look for quantity input or select within the same cart row
        const cartRow = this.page
            .locator(".sc-list-item-content, [data-name='Active Items'] .sc-list-item")
            .filter({ hasText: new RegExp(nameKeyword, "i") })
            .first();

        // Quantity can be a <select> or an <input>
        const qtySelect = cartRow.locator('select[name="quantity"]').first();
        const qtyInput = cartRow.locator('input[aria-label*="Quantity"], input[name*="quantity"]').first();

        const hasSelect = await qtySelect.isVisible().catch(() => false);
        const hasInput = await qtyInput.isVisible().catch(() => false);

        if (hasSelect) {
            const selectedValue = await qtySelect.inputValue();
            expect(
                Number(selectedValue),
                `Expected cart quantity to be ${expectedQty}, but found ${selectedValue}`
            ).toBe(expectedQty);
            console.log(`✔ Cart item quantity verified: ${selectedValue}`);
        } else if (hasInput) {
            const inputValue = await qtyInput.inputValue();
            expect(
                Number(inputValue),
                `Expected cart quantity to be ${expectedQty}, but found ${inputValue}`
            ).toBe(expectedQty);
            console.log(`✔ Cart item quantity verified: ${inputValue}`);
        } else {
            // Fallback: look for any element that shows the quantity number
            const qtyText = cartRow.locator(`text=${expectedQty}`).first();
            await expect(
                qtyText,
                `Expected to find quantity "${expectedQty}" in the cart row for "${nameKeyword}"`
            ).toBeVisible({ timeout: 10_000 });
            console.log(`✔ Cart item quantity verified via text: ${expectedQty}`);
        }
    }
}
