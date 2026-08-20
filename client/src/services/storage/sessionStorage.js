/**
 * Session Storage Wrapper
 * Safe, centralized access to window.sessionStorage with error handling and JSON support.
 */

const getStorage = () => {
    if (typeof window !== 'undefined' && window.sessionStorage) {
        return window.sessionStorage;
    }
    if (typeof globalThis !== 'undefined' && globalThis.sessionStorage) {
        return globalThis.sessionStorage;
    }
    return null;
};

export const sessionStore = {
    /**
     * Get a value from sessionStorage
     * @param {string} key 
     * @param {*} defaultValue 
     * @returns {*}
     */
    get(key, defaultValue = null) {
        const storage = getStorage();
        if (!storage) return defaultValue;
        try {
            const item = storage.getItem(key);
            if (item === null) return defaultValue;
            try {
                return JSON.parse(item);
            } catch {
                return item;
            }
        } catch (err) {
            console.error(`[Storage] Failed to get session key "${key}":`, err);
            return defaultValue;
        }
    },

    /**
     * Set a value in sessionStorage
     * @param {string} key 
     * @param {*} value 
     */
    set(key, value) {
        const storage = getStorage();
        if (!storage) return;
        try {
            const serialized = typeof value === 'string' ? value : JSON.stringify(value);
            storage.setItem(key, serialized);
        } catch (err) {
            console.error(`[Storage] Failed to set session key "${key}":`, err);
        }
    },

    /**
     * Remove an item from sessionStorage
     * @param {string} key 
     */
    remove(key) {
        const storage = getStorage();
        if (!storage) return;
        try {
            storage.removeItem(key);
        } catch (err) {
            console.error(`[Storage] Failed to remove session key "${key}":`, err);
        }
    },

    /**
     * Clear all items from sessionStorage
     */
    clear() {
        const storage = getStorage();
        if (!storage) return;
        try {
            storage.clear();
        } catch (err) {
            console.error('[Storage] Failed to clear session storage:', err);
        }
    }
};

export default sessionStore;
