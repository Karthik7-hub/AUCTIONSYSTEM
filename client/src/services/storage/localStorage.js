/**
 * Local Storage Wrapper
 * Safe, centralized access to window.localStorage with error handling and JSON support.
 */

const getStorage = () => {
    if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
    }
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        return globalThis.localStorage;
    }
    return null;
};

export const localStore = {
    /**
     * Get a value from localStorage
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
            console.error(`[Storage] Failed to get key "${key}":`, err);
            return defaultValue;
        }
    },

    /**
     * Get raw string from localStorage
     * @param {string} key 
     * @returns {string|null}
     */
    getString(key) {
        const storage = getStorage();
        if (!storage) return null;
        try {
            return storage.getItem(key);
        } catch (err) {
            console.error(`[Storage] Failed to get string "${key}":`, err);
            return null;
        }
    },

    /**
     * Set a value in localStorage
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
            console.error(`[Storage] Failed to set key "${key}":`, err);
        }
    },

    /**
     * Remove an item from localStorage
     * @param {string} key 
     */
    remove(key) {
        const storage = getStorage();
        if (!storage) return;
        try {
            storage.removeItem(key);
        } catch (err) {
            console.error(`[Storage] Failed to remove key "${key}":`, err);
        }
    },

    /**
     * Clear all items from localStorage
     */
    clear() {
        const storage = getStorage();
        if (!storage) return;
        try {
            storage.clear();
        } catch (err) {
            console.error('[Storage] Failed to clear storage:', err);
        }
    }
};

export default localStore;
