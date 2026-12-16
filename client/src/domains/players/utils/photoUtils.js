const DRIVE_PATTERNS = [
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i,
    /drive\.google\.com\/open\?(?:.*&)?id=([a-zA-Z0-9_-]+)/i,
    /drive\.google\.com\/uc\?(?:.*&)?id=([a-zA-Z0-9_-]+)/i,
    /drive\.google\.com\/thumbnail\?(?:.*&)?id=([a-zA-Z0-9_-]+)/i,
    /lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/i
];

export const isBase64ImageUrl = (rawUrl) => /^data:/i.test(String(rawUrl || '').trim());

/**
 * Deterministic 32-bit FNV-1a hex tag used when a relative static asset lacks an explicit version.
 * Never uses Date.now() or Math.random().
 */
export const computeStablePhotoTag = (rawUrl) => {
    const str = String(rawUrl || '').trim();
    if (!str) return '';
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
        hash ^= str.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
};

/**
 * Extracts a Google Drive file ID if the URL points to Google Drive.
 */
export const extractGoogleDriveFileId = (rawUrl) => {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return null;
    for (const pattern of DRIVE_PATTERNS) {
        const match = trimmed.match(pattern);
        if (match && match[1]) return match[1];
    }
    return null;
};

/**
 * Resolves full-resolution photograph URLs for Live Auction and on-click Modal preview.
 */
export const getPlayerPhotoCandidates = (rawUrl) => {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed || isBase64ImageUrl(trimmed)) return [];
    if (!/^(https?:\/\/|\/)/i.test(trimmed)) return [];

    const driveId = extractGoogleDriveFileId(trimmed);
    if (driveId) {
        return [
            `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`,
            `https://lh3.googleusercontent.com/d/${driveId}`
        ];
    }

    return [trimmed];
};

/**
 * Resolves client-side compact thumbnail URLs (Google Drive w200 CDN thumbnails or direct URLs).
 * Produces the exact same primary URL across Players, Live Feed, Team Overview Modal, and Bidding History for browser cache reuse.
 */
export const getPlayerThumbnailCandidates = (player) => {
    const rawPhotoUrl = String(player?.photoUrl || '').trim();
    if (!rawPhotoUrl || isBase64ImageUrl(rawPhotoUrl)) {
        return [];
    }
    if (!/^(https?:\/\/|\/)/i.test(rawPhotoUrl)) {
        return [];
    }

    const candidates = [];
    const pushUnique = (url) => {
        if (url && !candidates.includes(url)) {
            candidates.push(url);
        }
    };

    const driveId = extractGoogleDriveFileId(rawPhotoUrl);
    if (driveId) {
        pushUnique(`https://drive.google.com/thumbnail?id=${driveId}&sz=w200`);
        pushUnique(`https://lh3.googleusercontent.com/d/${driveId}=w200`);
    } else {
        pushUnique(rawPhotoUrl);
    }

    return candidates;
};

// --- CLIENT SESSION THUMBNAIL METADATA CACHE (prevents cross-section duplicate probes & retry loops) ---
const THUMB_CACHE_TTL_MS = 30 * 60 * 1000;
const MAX_THUMB_CACHE_SIZE = 500;
const thumbnailSessionCache = new Map();

export const getThumbnailCacheKey = (player) => {
    const rawPhotoUrl = String(player?.photoUrl || '').trim();
    if (!rawPhotoUrl) return '';
    const playerId = player?._id || player?.id || '';
    const urlTag = computeStablePhotoTag(rawPhotoUrl);
    return `${playerId}::${rawPhotoUrl}::${urlTag}`;
};

export const getThumbnailCacheEntry = (player, now = Date.now()) => {
    const key = getThumbnailCacheKey(player);
    if (!key) return null;
    const entry = thumbnailSessionCache.get(key);
    if (!entry) return null;
    if (now > entry.expiresAt) {
        thumbnailSessionCache.delete(key);
        return null;
    }
    thumbnailSessionCache.delete(key);
    thumbnailSessionCache.set(key, entry);
    return entry;
};

export const setThumbnailSuccess = (player, resolvedSrc, now = Date.now()) => {
    const key = getThumbnailCacheKey(player);
    if (!key) return;
    thumbnailSessionCache.delete(key);
    while (thumbnailSessionCache.size >= MAX_THUMB_CACHE_SIZE) {
        const oldest = thumbnailSessionCache.keys().next().value;
        thumbnailSessionCache.delete(oldest);
    }
    thumbnailSessionCache.set(key, {
        status: 'loaded',
        resolvedSrc,
        expiresAt: now + THUMB_CACHE_TTL_MS
    });
};

export const setThumbnailFailure = (player, now = Date.now()) => {
    const key = getThumbnailCacheKey(player);
    if (!key) return;
    thumbnailSessionCache.delete(key);
    while (thumbnailSessionCache.size >= MAX_THUMB_CACHE_SIZE) {
        const oldest = thumbnailSessionCache.keys().next().value;
        thumbnailSessionCache.delete(oldest);
    }
    thumbnailSessionCache.set(key, {
        status: 'error',
        resolvedSrc: null,
        expiresAt: now + THUMB_CACHE_TTL_MS
    });
};

export const clearThumbnailSessionCache = () => {
    thumbnailSessionCache.clear();
};
