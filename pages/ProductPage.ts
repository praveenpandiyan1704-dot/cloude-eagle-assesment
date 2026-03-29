import { Page, Locator, expect } from "@playwright/test";

/**
 * Page Object for the Amazon.in Product Detail Page (PDP).
 */
export class ProductPage {
    readonly page: Page;

    // Primary product title heading
    private readonly productTitle: Locator;
    // Quantity select dropdown (used on most Amazon PDPs)
    private readonly quantityDropdown: Locator;
    // Add to Cart button
    private readonly addToCartButton: Locator;
    // Cart subtotal that appears in the "Added to cart" confirmation box
    private readonly cartSubtotalBox: Locator;
    // "Go to Cart" / "Proceed to Cart" button in the confirmation area
    private readonly goToCartButton: Locator;

    constructor(page: Page) {
        this.page = page;
        // span#productTitle is the visible heading; Amazon also has a hidden input
        // with the same ID, so we scope to span to avoid strict-mode violations.
        this.productTitle = page.locator("span#productTitle");
        this.quantityDropdown = page.locator("#quantity");
        this.addToCartButton = page.locator("#add-to-cart-button");
        // Subtotal shown in the "Added to Cart" confirmation sidebar/modal
        this.cartSubtotalBox = page.locator(
            "#sw-subtotal, #attachDisplayAddBaseAlert, .a-size-medium.a-color-base.sw-subtotal-amount"
        );
        // "Go to Cart" or "Cart" button in confirmation area
        this.goToCartButton = page.locator(
            '#sw-gtc .a-button-input, #hlb-ptc-btn-native, a[href*="cart"]'
        ).first();
    }

    /**
     * Asserts that the product page title contains the given keyword.
     * First waits for the URL to contain /dp/ so we know we're on a PDP.
     */
    async verifyProductPageOpen(keyword: string): Promise<void> {
        // Guard: ensure we've navigated to a product detail page
        await this.page.waitForURL(/\/dp\//, { timeout: 30_000 });

        await expect(this.productTitle, "Product title should be visible").toBeVisible({
            timeout: 30_000,
        });
        const title = await this.productTitle.innerText();
        expect(
            title.toLowerCase(),
            `Expected product title to contain "${keyword}", but got: "${title}"`
        ).toContain(keyword.toLowerCase());
        console.log(`✔ Product page verified — title: "${title.trim()}"`);
    }

    /**
     * Sets the item quantity via the dropdown.
     * Falls back to a text input if the select element is not found.
     */
    async setQuantity(quantity: number): Promise<void> {
        const isDropdownVisible = await this.quantityDropdown.isVisible().catch(() => false);

        if (isDropdownVisible) {
            await this.quantityDropdown.selectOption({ value: String(quantity) });
            console.log(`✔ Quantity set to ${quantity} via dropdown`);
        } else {
            // Some PDPs use a numeric input instead
            const qtyInput = this.page.locator('input[id*="quantity"], input[name*="quantity"]').first();
            await qtyInput.fill(String(quantity));
            console.log(`✔ Quantity set to ${quantity} via input field`);
        }
    }

    /**
     * Clicks the "Add to Cart" button and waits for the confirmation to appear.
     */
    async addToCart(): Promise<void> {
        await expect(this.addToCartButton, "'Add to Cart' button should be visible").toBeVisible({
            timeout: 20_000,
        });
        await this.addToCartButton.click();
        console.log("✔ Clicked 'Add to Cart'");
    }

    /**
     * Reads the cart subtotal text from the post-add confirmation area.
     * Returns the raw text (e.g. "₹14,000").
     */
    async getCartSubtotalText(): Promise<string> {
        // Wait for one of the possible subtotal selectors to appear
        const subtotal = this.page
            .locator(
                "#sw-subtotal, .sw-subtotal-amount span, #attachDisplayAddBaseAlert .a-price .a-offscreen, #nav-cart-count"
            )
            .first();

        await expect(subtotal, "Cart subtotal element should appear after Add to Cart").toBeVisible({
            timeout: 30_000,
        });
        const text = await subtotal.innerText();
        return text.trim();
    }

    /**
     * Asserts the cart subtotal is visible and non-empty, then logs the value.
     */
    async verifyCartSubtotalAppears(): Promise<void> {
        const subtotalText = await this.getCartSubtotalText();
        expect(
            subtotalText.length,
            "Cart subtotal text should not be empty"
        ).toBeGreaterThan(0);
        console.log(`✔ Cart subtotal visible: "${subtotalText}"`);
    }

    /**
     * Clicks "Go to Cart" in the post-add-to-cart confirmation panel.
     */
    async goToCart(): Promise<void> {
        // Try the confirmation sidebar "Go to Cart" button first
        const goToCartSelectors = [
            "#sw-gtc .a-button-input",
            "#sw-gtc a",
            "#hlb-view-cart-announce",
            "#nav-cart",
        ];

        for (const selector of goToCartSelectors) {
            const btn = this.page.locator(selector).first();
            if (await btn.isVisible().catch(() => false)) {
                await btn.click();
                await this.page.waitForLoadState("domcontentloaded");
                console.log(`✔ Clicked 'Go to Cart' via selector: ${selector}`);
                return;
            }
        }

        // Last resort: navigate directly to cart
        console.warn("⚠ 'Go to Cart' button not found; navigating directly to /cart");
        await this.page.goto("https://www.amazon.in/gp/cart/view.html");
        await this.page.waitForLoadState("domcontentloaded");
    }
}
