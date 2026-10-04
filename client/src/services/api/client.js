import axios from 'axios';
import { API_URL } from '@config/api';
import {
    getActiveHostToken,
    getActiveHostRefreshToken,
    getSuperAdminAccessToken,
    getSuperAdminRefreshToken,
    getActiveAuctionId,
    setTokens,
    setSuperAdminTokens,
    clearTokens,
    clearSuperAdminTokens
} from '@domains/authentication/api/authService';

export const apiClient = axios.create({
    baseURL: API_URL
});

// --- REQUEST INTERCEPTOR ---
// Automatically attach Authorization header using the token resolved for current session
apiClient.interceptors.request.use((config) => {
    // Preserve any explicit Authorization header already supplied
    if (config.headers?.Authorization) {
        return config;
    }

    const isSuperAdminContext =
        (typeof window !== 'undefined' && window.location?.pathname.startsWith('/super-admin')) ||
        config.url?.startsWith('/api/super-admin') ||
        config.url === '/api/verify-super-token' ||
        config.url === '/api/create-auction' ||
        config.url === '/api/auctions/archived';

    let token = null;

    if (isSuperAdminContext) {
        token = getSuperAdminAccessToken();
    } else {
        // 1. Prefer host access token for active auction
        token = getActiveHostToken();
        // 2. Fall back to super admin token if no host token
        if (!token) {
            token = getSuperAdminAccessToken();
        }
    }

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// --- RESPONSE INTERCEPTOR ---
// On 401, refresh token once using active credentials, then retry failed request
let isRefreshing = false;
let refreshQueue = [];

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

        const isSuperAdmin =
            (typeof window !== 'undefined' && window.location?.pathname.startsWith('/super-admin')) ||
            original.url?.startsWith('/api/super-admin') ||
            original.url === '/api/verify-super-token';

        const activeAuctionId = getActiveAuctionId();
        const refreshToken = isSuperAdmin
            ? getSuperAdminRefreshToken()
            : (getActiveHostRefreshToken() || getSuperAdminRefreshToken());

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

            if (isSuperAdmin) {
                setSuperAdminTokens(accessToken, newRefreshToken);
            } else if (activeAuctionId) {
                setTokens(activeAuctionId, accessToken, newRefreshToken);
            }

            processQueue(null, accessToken);
            original.headers.Authorization = `Bearer ${accessToken}`;
            return apiClient(original);
        } catch (refreshError) {
            processQueue(refreshError, null);
            if (isSuperAdmin) {
                clearSuperAdminTokens();
            } else if (activeAuctionId) {
                clearTokens(activeAuctionId);
            }
            return Promise.reject(refreshError);
        } finally {
            isRefreshing = false;
        }
    }
);

export default apiClient;
