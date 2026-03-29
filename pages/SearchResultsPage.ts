import { Page, Locator, expect } from "@playwright/test";

/**
 * Page Object for the Amazon.in search results page.
 */
export class SearchResultsPage {
    readonly page: Page;
    private readonly resultItems: Locator;

    constructor(page: Page) {
        this.page = page;
        this.resultItems = page.locator('[data-component-type="s-search-result"]');
    }

    /**
     * Asserts that at least one search result card is displayed.
     */
    async verifyResultsAppear(): Promise<void> {
        await expect(
            this.resultItems.first(),
            "Expected at least one search result to appear"
        ).toBeVisible({ timeout: 20_000 });

        const count = await this.resultItems.count();
        expect(count, `Expected > 0 search results, but found ${count}`).toBeGreaterThan(0);
        console.log(`✔ Search results visible — ${count} results found`);
    }

    /**
     * Finds the first product whose title contains `keyword` (case-insensitive)
     * and navigates to its PDP by extracting the href and calling page.goto().
     *
     * Using goto() instead of click() avoids JS-intercepted navigation and
     * waitForURL race conditions on Amazon.
     *
     * Strategy (tried in order):
     *   1. Organic s-search-result cards — iterate each, read title text, extract href
     *   2. Scroll 800px and retry strategy 1
     *   3. Find any a[href*="/dp/"] matching keyword and goto its href
     */
    async selectProductByName(keyword: string): Promise<void> {
        const pattern = new RegExp(keyword, "i");

        // Helper: scan organic result cards and return a /dp/ href if found
        const findProductHref = async (): Promise<string | null> => {
            const count = await this.resultItems.count();
            for (let i = 0; i < count; i++) {
                const card = this.resultItems.nth(i);

                // Read the title text from the card
                const titleSpan = card.locator("h2 span, .a-text-normal").first();
                const titleText = await titleSpan.innerText().catch(() => "");

                if (pattern.test(titleText)) {
                    const link = card.locator('h2 a[href*="/dp/"], a.a-link-normal[href*="/dp/"]').first();
                    const href = await link.getAttribute("href").catch(() => null);
                    if (href) {
                        console.log(`  Found product card: "${titleText.trim()}" → ${href.slice(0, 60)}…`);
                        return href;
                    }
                }
            }
            return null;
        };

        // Strategy 1: scan organic cards as-is
        let href = await findProductHref();

        // Strategy 2: scroll down and retry
        if (!href) {
            console.log("  Strategy 1 found no match, scrolling and retrying…");
            await this.page.evaluate(() => window.scrollBy(0, 800));
            await this.page.waitForTimeout(1500);
            href = await findProductHref();
        }

        // Strategy 3: fall back to any /dp/ link whose text matches
        if (!href) {
            console.log("  Strategy 2 found no match, trying page-wide /dp/ links…");
            const dpLinks = this.page.locator('a[href*="/dp/"]').filter({ hasText: pattern });
            const dpCount = await dpLinks.count();
            for (let i = 0; i < dpCount; i++) {
                const candidate = await dpLinks.nth(i).getAttribute("href").catch(() => null);
                if (candidate) {
                    href = candidate;
                    break;
                }
            }
        }

        if (!href) {
            throw new Error(
                `Could not find any product link containing "${keyword}" on the search results page`
            );
        }

        // Build the absolute URL (href may be relative); strip tracking params
        const productUrl = href.startsWith("http")
            ? href.split("?")[0]
            : `https://www.amazon.in${href.split("?")[0]}`;

        console.log(`✔ Navigating directly to PDP: ${productUrl.slice(0, 80)}…`);
        await this.page.goto(productUrl, { waitUntil: "domcontentloaded" });
    }
}
