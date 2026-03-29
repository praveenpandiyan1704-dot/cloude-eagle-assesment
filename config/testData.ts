/**
 * Central test data configuration.
 * Modify this file to adapt the test suite to a different environment or dataset
 * without touching any test/page-object code.
 */
export const TEST_DATA = {
    /** Term to type into the Amazon search bar */
    searchTerm: "HP smart tank",

    /**
     * Keyword used to locate the correct product card in search results.
     * Matching is case-insensitive and partial.
     */
    productNameKeyword: "Smart Tank 589",

    /** Number of units to add to the cart */
    quantity: 2,
} as const;
