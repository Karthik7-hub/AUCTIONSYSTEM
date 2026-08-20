import apiClient from '@services/api/client';
import {
    localStore,
    STORAGE_KEYS,
    getAccessTokenKey,
    getRefreshTokenKey
} from '@services/storage';

// --- HOST TOKENS (Scoped to auction) ---
export const getAccessToken = (auctionId) =>
    localStore.getString(getAccessTokenKey(auctionId));

export const getRefreshToken = (auctionId) =>
    localStore.getString(getRefreshTokenKey(auctionId));

export const setTokens = (auctionId, accessToken, refreshToken) => {
    localStore.set(getAccessTokenKey(auctionId), accessToken);
    localStore.set(getRefreshTokenKey(auctionId), refreshToken);
};

export const clearTokens = (auctionId) => {
    localStore.remove(getAccessTokenKey(auctionId));
    localStore.remove(getRefreshTokenKey(auctionId));
};

// --- SUPER ADMIN TOKENS (Global) ---
export const getSuperAdminAccessToken = () =>
    localStore.getString(STORAGE_KEYS.SUPER_ADMIN_ACCESS_TOKEN);

export const getSuperAdminRefreshToken = () =>
    localStore.getString(STORAGE_KEYS.SUPER_ADMIN_REFRESH_TOKEN);

export const setSuperAdminTokens = (accessToken, refreshToken) => {
    localStore.set(STORAGE_KEYS.SUPER_ADMIN_ACCESS_TOKEN, accessToken);
    localStore.set(STORAGE_KEYS.SUPER_ADMIN_REFRESH_TOKEN, refreshToken);
};

export const clearSuperAdminTokens = () => {
    localStore.remove(STORAGE_KEYS.SUPER_ADMIN_ACCESS_TOKEN);
    localStore.remove(STORAGE_KEYS.SUPER_ADMIN_REFRESH_TOKEN);
};

// --- AUTH API CALLS ---
export const loginHost = (auctionId, password) =>
    apiClient.post('/api/verify-admin', { auctionId, password });

export const verifyHostPassword = loginHost;

export const loginSuperAdmin = (password) =>
    apiClient.post('/api/super-admin/login', { password });

export const verifySuperAdminPassword = loginSuperAdmin;

export const refreshAccessToken = (refreshToken) =>
    apiClient.post('/api/refresh-token', { refreshToken });

export const verifyHostSession = (auctionId) => {
    const token = getAccessToken(auctionId);
    if (!token) return Promise.reject(new Error('No token'));
    return apiClient.get('/api/verify-token', {
        headers: { Authorization: `Bearer ${token}` }
    });
};

export const verifyStoredToken = verifyHostSession;

export const verifySuperAdminSession = () => {
    const token = getSuperAdminAccessToken();
    if (!token) return Promise.reject(new Error('No token'));
    return apiClient.get('/api/verify-super-token', {
        headers: { Authorization: `Bearer ${token}` }
    });
};

export const verifyStoredSuperAdminToken = verifySuperAdminSession;
