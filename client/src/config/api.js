const getApiUrl = () => {
    if (import.meta.env.VITE_API_URL) {
        return import.meta.env.VITE_API_URL.replace(/\/$/, '');
    }
    if (import.meta.env.DEV) {
        if (typeof window !== 'undefined' && window.location) {
            return `${window.location.protocol}//${window.location.hostname}:5000`;
        }
        return 'http://localhost:5000';
    }
    if (typeof window !== 'undefined' && window.location) {
        return window.location.origin;
    }
    return 'http://localhost:5000';
};

export const API_URL = getApiUrl();
