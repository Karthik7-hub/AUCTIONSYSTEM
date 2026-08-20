/**
 * Storage Keys Registry
 * Centralized definition of all localStorage and sessionStorage keys.
 */

export const STORAGE_KEYS = {
    ACCESS_TOKEN_PREFIX: 'access_token_',
    REFRESH_TOKEN_PREFIX: 'refresh_token_',
    SUPER_ADMIN_ACCESS_TOKEN: 'sa_access_token',
    SUPER_ADMIN_REFRESH_TOKEN: 'sa_refresh_token',
    THEME: 'theme_preference'
};

/**
 * Generates an auction-scoped access token storage key
 * @param {string} auctionId 
 * @returns {string}
 */
export const getAccessTokenKey = (auctionId) => `${STORAGE_KEYS.ACCESS_TOKEN_PREFIX}${auctionId}`;

/**
 * Generates an auction-scoped refresh token storage key
 * @param {string} auctionId 
 * @returns {string}
 */
export const getRefreshTokenKey = (auctionId) => `${STORAGE_KEYS.REFRESH_TOKEN_PREFIX}${auctionId}`;
