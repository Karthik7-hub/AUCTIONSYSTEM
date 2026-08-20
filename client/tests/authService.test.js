import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import {
    getAccessToken,
    getRefreshToken,
    setTokens,
    clearTokens,
    getSuperAdminAccessToken,
    getSuperAdminRefreshToken,
    setSuperAdminTokens,
    clearSuperAdminTokens
} from '../src/domains/authentication/services/authService';
import { localStore } from '../src/services/storage/localStorage';

describe('authService Token Lifecycle', () => {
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
    });

    describe('Host Tokens', () => {
        it('stores and retrieves host access and refresh tokens per auction', () => {
            setTokens('tournament-123', 'host_access_jwt', 'host_refresh_jwt');
            expect(getAccessToken('tournament-123')).toBe('host_access_jwt');
            expect(getRefreshToken('tournament-123')).toBe('host_refresh_jwt');
        });

        it('clears host tokens cleanly', () => {
            setTokens('tournament-123', 'host_access_jwt', 'host_refresh_jwt');
            clearTokens('tournament-123');
            expect(getAccessToken('tournament-123')).toBeNull();
            expect(getRefreshToken('tournament-123')).toBeNull();
        });
    });

    describe('Super Admin Tokens', () => {
        it('stores and retrieves super admin access and refresh tokens', () => {
            setSuperAdminTokens('sa_access_jwt', 'sa_refresh_jwt');
            expect(getSuperAdminAccessToken()).toBe('sa_access_jwt');
            expect(getSuperAdminRefreshToken()).toBe('sa_refresh_jwt');
        });

        it('clears super admin tokens cleanly', () => {
            setSuperAdminTokens('sa_access_jwt', 'sa_refresh_jwt');
            clearSuperAdminTokens();
            expect(getSuperAdminAccessToken()).toBeNull();
            expect(getSuperAdminRefreshToken()).toBeNull();
        });
    });
});
