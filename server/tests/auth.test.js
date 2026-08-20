/**
 * Authentication & Authorization Test Suite
 * Tests IDOR protection, bcrypt hashing, JWT lifecycle, refresh rotation, and socket auth.
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const {
    signTokens,
    verifySocketToken,
    isAuthorizedForAuction,
    JWT_SECRET,
    JWT_REFRESH_SECRET
} = require('../middleware/auth');

async function runAuthTests(suite) {
    suite.section('Authentication & JWT Lifecycle Tests');

    const auctionA = '65f1a0000000000000000001';
    const auctionB = '65f1a0000000000000000002';

    // 1. Password Hashing & Legacy Fallback
    const rawPass = 'TournamentSecret2026!';
    const salt = bcrypt.genSaltSync(10);
    const hashed = bcrypt.hashSync(rawPass, salt);

    await suite.test('Bcrypt hash format generated correctly ($2a$/$2b$)', () => {
        return hashed.startsWith('$2a$') || hashed.startsWith('$2b$');
    });

    await suite.test('Bcrypt compare validates correct password', () => {
        return bcrypt.compareSync(rawPass, hashed) === true;
    });

    await suite.test('Bcrypt compare rejects wrong password', () => {
        return bcrypt.compareSync('WrongPassword', hashed) === false;
    });

    // 2. Super Admin Bcrypt Password Check
    const masterPassword = 'mock_super_admin_pass_123!';
    const hashedMaster = bcrypt.hashSync(masterPassword, 10);

    await suite.test('Super Admin bcrypt compare matches valid password', async () => {
        return await bcrypt.compare(masterPassword, hashedMaster) === true;
    });

    await suite.test('Super Admin bcrypt compare rejects wrong password', async () => {
        return await bcrypt.compare('wrong_pass', hashedMaster) === false;
    });

    // 3. JWT Token Generation & Scoping
    const hostTokens = signTokens({ role: 'host', auctionId: auctionA });
    const superTokens = signTokens({ role: 'super_admin' });

    await suite.test('Host access token contains role and auctionId claims', () => {
        const decoded = jwt.verify(hostTokens.accessToken, JWT_SECRET);
        return decoded.role === 'host' && decoded.auctionId === auctionA;
    });

    await suite.test('Super Admin access token contains super_admin role claim', () => {
        const decoded = jwt.verify(superTokens.accessToken, JWT_SECRET);
        return decoded.role === 'super_admin' && !decoded.auctionId;
    });

    // 4. Token Refresh Rotation
    await suite.test('Refresh token verified with JWT_REFRESH_SECRET and rotates correctly', () => {
        const decodedRefresh = jwt.verify(hostTokens.refreshToken, JWT_REFRESH_SECRET);
        if (decodedRefresh.role !== 'host' || decodedRefresh.auctionId !== auctionA) return false;

        const rotated = signTokens({ role: decodedRefresh.role, auctionId: decodedRefresh.auctionId });
        const decodedRotated = jwt.verify(rotated.accessToken, JWT_SECRET);
        return decodedRotated.role === 'host' && decodedRotated.auctionId === auctionA;
    });

    // 5. Cross-Auction Authorization (IDOR) - REST
    await suite.test('REST: Host A authorized on Auction A', () => {
        const decoded = jwt.verify(hostTokens.accessToken, JWT_SECRET);
        return isAuthorizedForAuction(decoded, auctionA) === true;
    });

    await suite.test('REST: Host A REJECTED on Auction B (IDOR Blocked)', () => {
        const decoded = jwt.verify(hostTokens.accessToken, JWT_SECRET);
        return isAuthorizedForAuction(decoded, auctionB) === false;
    });

    await suite.test('REST: Super Admin authorized on any Auction', () => {
        const decoded = jwt.verify(superTokens.accessToken, JWT_SECRET);
        return isAuthorizedForAuction(decoded, auctionA) === true && isAuthorizedForAuction(decoded, auctionB) === true;
    });

    // 6. Socket.IO Token Verification & Strict Scoping
    await suite.test('Socket: Host A token accepted for Auction A', () => {
        const payload = verifySocketToken(hostTokens.accessToken, auctionA);
        return payload !== null && payload.role === 'host' && payload.auctionId === auctionA;
    });

    await suite.test('Socket: Host A token REJECTED for Auction B (Strict IDOR guard)', () => {
        const payload = verifySocketToken(hostTokens.accessToken, auctionB);
        return payload === null;
    });

    await suite.test('Socket: Missing targetAuctionId REJECTS Host token', () => {
        const payload = verifySocketToken(hostTokens.accessToken, null);
        return payload === null;
    });

    await suite.test('Socket: Super Admin token accepted for any auction', () => {
        const payloadA = verifySocketToken(superTokens.accessToken, auctionA);
        const payloadB = verifySocketToken(superTokens.accessToken, auctionB);
        return payloadA !== null && payloadB !== null && payloadA.role === 'super_admin';
    });

    await suite.test('Socket: Tampered / Bad signature token REJECTED', () => {
        const forged = jwt.sign({ role: 'super_admin' }, 'malicious_fake_secret');
        const payload = verifySocketToken(forged, auctionA);
        return payload === null;
    });
}

module.exports = runAuthTests;
