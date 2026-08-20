import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { localStore } from '../src/services/storage/localStorage';
import { sessionStore } from '../src/services/storage/sessionStorage';
import { STORAGE_KEYS, getAccessTokenKey, getRefreshTokenKey } from '../src/services/storage/storageKeys';

describe('Storage Services', () => {
    beforeAll(() => {
        const createStorageMock = () => {
            let store = {};
            return {
                getItem: (key) => store[key] || null,
                setItem: (key, value) => { store[key] = String(value); },
                removeItem: (key) => { delete store[key]; },
                clear: () => { store = {}; }
            };
        };

        globalThis.window = {
            localStorage: createStorageMock(),
            sessionStorage: createStorageMock()
        };
    });

    beforeEach(() => {
        localStore.clear();
        sessionStore.clear();
    });

    describe('storageKeys', () => {
        it('generates consistent access token keys per auction', () => {
            expect(getAccessTokenKey('ipl-2026')).toBe('access_token_ipl-2026');
            expect(getRefreshTokenKey('ipl-2026')).toBe('refresh_token_ipl-2026');
        });

        it('provides super admin token keys', () => {
            expect(STORAGE_KEYS.SUPER_ADMIN_ACCESS_TOKEN).toBe('sa_access_token');
            expect(STORAGE_KEYS.SUPER_ADMIN_REFRESH_TOKEN).toBe('sa_refresh_token');
            expect(STORAGE_KEYS.SETUP_THEME_PREFERENCE).toBe('setup_theme_preference');
        });
    });

    describe('localStore wrapper', () => {
        it('sets and gets string values', () => {
            localStore.set('test_key', 'hello');
            expect(localStore.get('test_key')).toBe('hello');
        });

        it('sets and gets object values with automatic JSON serialization', () => {
            const data = { theme: 'dark', volume: 80 };
            localStore.set('settings', data);
            expect(localStore.get('settings')).toEqual(data);
        });

        it('returns fallback value if key does not exist', () => {
            expect(localStore.get('non_existent', 'default_val')).toBe('default_val');
        });

        it('removes keys properly', () => {
            localStore.set('temp', 123);
            localStore.remove('temp');
            expect(localStore.get('temp')).toBeNull();
        });
    });
});
