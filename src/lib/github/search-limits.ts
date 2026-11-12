/**
 * GitHub runs the searches inside one GraphQL request one after another, so a
 * few searches per request, sent in parallel, finish fastest.
 */
export const SEARCHES_PER_REQUEST = 2;
export const REQUESTS_IN_FLIGHT = 8;

/** GitHub search never returns more than 1,000 results for one query. */
export const SEARCH_RESULT_CAP = 1_000;

export const PRS_PER_PAGE = 100;
