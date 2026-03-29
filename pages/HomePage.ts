import { Page, Locator, expect } from "@playwright/test";

/**
 * Page Object for the Amazon.in home page.
 * Covers the search bar interaction.
 */
export class HomePage {
    readonly page: Page;
    readonly searchInput: Locator;
    readonly searchSubmitButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.searchInput = page.locator("#twotabsearchtextbox");
        this.searchSubmitButton = page.locator("#nav-search-submit-button");
    }

    /** Navigate to the Amazon home page */
    async goto(): Promise<void> {
        await this.page.goto("/");
        // Wait until the search box is visible — confirms the page loaded properly
        await expect(this.searchInput).toBeVisible({ timeout: 30_000 });
    }

    /** Type a search query and submit */
    async search(query: string): Promise<void> {
        await this.searchInput.fill(query);
        await this.searchSubmitButton.click();
        // Wait for navigation to complete
        await this.page.waitForLoadState("domcontentloaded");
    }
}
