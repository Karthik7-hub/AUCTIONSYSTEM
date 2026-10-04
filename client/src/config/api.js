const getApiUrl = () => {
    let url = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.trim().replace(/\/$/, '') : 'http://localhost:5000';

    // When the frontend is served over HTTPS, remote backend endpoints must use https://.
    // Connecting to http:// on Render returns an HTTP 301 redirect, which native WebSockets cannot follow.
    if (typeof window !== 'undefined' && window.location) {
        if (window.location.protocol === 'https:' && url.startsWith('http://') && !url.includes('localhost') && !url.includes('127.0.0.1')) {
            url = url.replace(/^http:\/\//, 'https://');
        }
    }
    return url;
};

export const API_URL = getApiUrl();

