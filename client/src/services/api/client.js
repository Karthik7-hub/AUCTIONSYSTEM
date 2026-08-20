import axios from 'axios';
import { API_URL } from '@config/api';
import { localStore, STORAGE_KEYS, getAccessTokenKey, getRefreshTokenKey } from '@services/storage';

export const apiClient = axios.create({
    baseURL: API_URL
});

// --- REQUEST INTERCEPTOR ---
// Automatically attach Authorization header using the token stored for the current context.
apiClient.interceptors.request.use((config) => {
    let token = null;

    const isSuperAdminContext = window.location.pathname.startsWith('/super-admin') ||
                                config.url?.includes('/super-admin') ||
                                config.url?.includes('archive') ||
                                config.url?.includes('restore');

    if (isSuperAdminContext) {
        token = localStore.getString(STORAGE_KEYS.SUPER_ADMIN_ACCESS_TOKEN);
    }

    // 1. If auction context is active, prefer host access token for that auction
    if (!token && window.__auctionId) {
        token = localStore.getString(getAccessTokenKey(window.__auctionId));
    }

    // 2. If no host token for current auction, check for super admin token
    if (!token) {
        token = localStore.getString(STORAGE_KEYS.SUPER_ADMIN_ACCESS_TOKEN);
    }

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// --- RESPONSE INTERCEPTOR ---
// On 401, try to refresh the access token once, then retry the original request.
let isRefreshing = false;
let refreshQueue = []; // queue of failed requests waiting for the new token

const processQueue = (error, token = null) => {
    refreshQueue.forEach(({ resolve, reject }) => {
        if (error) reject(error);
        else resolve(token);
    });
    refreshQueue = [];
};

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;
        if (error.response?.status !== 401 || original._retry) {
            return Promise.reject(error);
        }

        // Determine context (super admin or host)
        const isSuperAdmin = window.location.pathname.startsWith('/super-admin') ||
                             original.url?.includes('/api/super-admin') ||
                             original.url?.includes('/api/verify-super-token') ||
                             original.url?.includes('archive') ||
                             original.url?.includes('restore');
        const refreshToken = isSuperAdmin
            ? localStore.getString(STORAGE_KEYS.SUPER_ADMIN_REFRESH_TOKEN)
            : (window.__auctionId ? localStore.getString(getRefreshTokenKey(window.__auctionId)) : localStore.getString(STORAGE_KEYS.SUPER_ADMIN_REFRESH_TOKEN));

        if (!refreshToken) return Promise.reject(error);

        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                refreshQueue.push({ resolve, reject });
            }).then((token) => {
                original.headers.Authorization = `Bearer ${token}`;
                return apiClient(original);
            }).catch(Promise.reject);
        }

        original._retry = true;
        isRefreshing = true;

        try {
            const res = await axios.post(`${API_URL}/api/refresh-token`, { refreshToken });
            const { accessToken, refreshToken: newRefreshToken } = res.data;

            // Store new tokens using storage service
            if (isSuperAdmin) {
                localStore.set(STORAGE_KEYS.SUPER_ADMIN_ACCESS_TOKEN, accessToken);
                localStore.set(STORAGE_KEYS.SUPER_ADMIN_REFRESH_TOKEN, newRefreshToken);
            } else if (window.__auctionId) {
                localStore.set(getAccessTokenKey(window.__auctionId), accessToken);
                localStore.set(getRefreshTokenKey(window.__auctionId), newRefreshToken);
            }

            processQueue(null, accessToken);
            original.headers.Authorization = `Bearer ${accessToken}`;
            return apiClient(original);
        } catch (refreshError) {
            processQueue(refreshError, null);
            // Refresh failed — clear tokens
            if (isSuperAdmin) {
                localStore.remove(STORAGE_KEYS.SUPER_ADMIN_ACCESS_TOKEN);
                localStore.remove(STORAGE_KEYS.SUPER_ADMIN_REFRESH_TOKEN);
            } else if (window.__auctionId) {
                localStore.remove(getAccessTokenKey(window.__auctionId));
                localStore.remove(getRefreshTokenKey(window.__auctionId));
            }
            return Promise.reject(refreshError);
        } finally {
            isRefreshing = false;
        }
    }
);

export default apiClient;
