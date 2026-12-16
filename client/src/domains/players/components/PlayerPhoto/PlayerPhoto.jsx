import React, { useState, useEffect, useMemo } from 'react';
import { Maximize2, ImageOff, X } from 'lucide-react';
import Modal from '@shared/components/Modal';
import {
    isBase64ImageUrl,
    extractGoogleDriveFileId,
    getPlayerPhotoCandidates
} from '../../utils/photoUtils';
import './PlayerPhoto.css';

export {
    isBase64ImageUrl,
    extractGoogleDriveFileId,
    getPlayerPhotoCandidates
};

// --- CLIENT-SIDE TIMED URL CACHE (lightweight string metadata; avoids duplicate Drive entries & retains no Image DOM nodes) ---
export const DEFAULT_PHOTO_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const ERROR_PHOTO_CACHE_TTL_MS = 15 * 1000; // Brief cooldown after failed load
const MAX_PHOTO_CACHE_SIZE = 60;

const photoTimedCache = new Map();
const inFlightPreloads = new Map();

export const getPhotoCacheKey = (rawUrl) => {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return '';
    const driveId = extractGoogleDriveFileId(trimmed);
    return driveId ? `drive:${driveId}` : trimmed;
};

const pruneExpiredCache = (now = Date.now()) => {
    for (const [k, entry] of photoTimedCache.entries()) {
        if (now > entry.expiresAt) {
            photoTimedCache.delete(k);
        }
    }
};

export const getCachedPhotoEntry = (rawUrl, now = Date.now()) => {
    const key = getPhotoCacheKey(rawUrl);
    if (!key) return null;
    const entry = photoTimedCache.get(key);
    if (!entry) return null;
    if (now > entry.expiresAt) {
        photoTimedCache.delete(key);
        return null;
    }
    // Refresh LRU recency
    photoTimedCache.delete(key);
    photoTimedCache.set(key, entry);
    return entry;
};

const writeCacheEntry = (rawUrl, entry, now = Date.now()) => {
    const key = getPhotoCacheKey(rawUrl);
    if (!key) return;
    pruneExpiredCache(now);
    photoTimedCache.delete(key);
    while (photoTimedCache.size >= MAX_PHOTO_CACHE_SIZE) {
        const oldestKey = photoTimedCache.keys().next().value;
        photoTimedCache.delete(oldestKey);
    }
    photoTimedCache.set(key, entry);
};

export const setCachedPhotoSuccess = (rawUrl, resolvedSrc, ttlMs = DEFAULT_PHOTO_CACHE_TTL_MS, now = Date.now()) => {
    writeCacheEntry(rawUrl, {
        status: 'loaded',
        resolvedSrc,
        expiresAt: now + ttlMs
    }, now);
};

export const setCachedPhotoFailure = (rawUrl, ttlMs = ERROR_PHOTO_CACHE_TTL_MS, now = Date.now()) => {
    writeCacheEntry(rawUrl, {
        status: 'error',
        resolvedSrc: null,
        expiresAt: now + ttlMs
    }, now);
};

export const clearPhotoTimedCache = () => {
    photoTimedCache.clear();
    inFlightPreloads.clear();
};

export const preloadPhotoUrl = (rawUrl, ttlMs = DEFAULT_PHOTO_CACHE_TTL_MS) => {
    const trimmed = String(rawUrl || '').trim();
    const cacheKey = getPhotoCacheKey(trimmed);
    if (!cacheKey) return Promise.resolve(null);

    const cached = getCachedPhotoEntry(cacheKey);
    if (cached?.status === 'loaded') return Promise.resolve(cached.resolvedSrc);
    if (cached?.status === 'error') return Promise.resolve(null);

    if (inFlightPreloads.has(cacheKey)) return inFlightPreloads.get(cacheKey);

    const candidates = getPlayerPhotoCandidates(trimmed);
    if (candidates.length === 0 || typeof Image === 'undefined') {
        return Promise.resolve(null);
    }

    const promise = new Promise((resolve) => {
        let idx = 0;
        const tryNext = () => {
            if (idx >= candidates.length) {
                setCachedPhotoFailure(cacheKey);
                inFlightPreloads.delete(cacheKey);
                resolve(null);
                return;
            }
            const src = candidates[idx++];
            const img = new Image();
            img.referrerPolicy = 'no-referrer';
            img.decoding = 'async';
            img.onload = () => {
                img.onload = null;
                img.onerror = null;
                setCachedPhotoSuccess(cacheKey, src, ttlMs);
                inFlightPreloads.delete(cacheKey);
                resolve(src);
            };
            img.onerror = () => {
                img.onload = null;
                img.onerror = null;
                tryNext();
            };
            img.src = src;
        };
        tryNext();
    });

    inFlightPreloads.set(cacheKey, promise);
    return promise;
};

export const warmPhotoCache = (urls = [], ttlMs = DEFAULT_PHOTO_CACHE_TTL_MS) => {
    const deduped = new Map();
    (Array.isArray(urls) ? urls : []).forEach((u) => {
        const trimmed = String(u || '').trim();
        const key = getPhotoCacheKey(trimmed);
        if (key && !deduped.has(key)) deduped.set(key, trimmed);
    });
    return Promise.all(Array.from(deduped.values()).map((url) => preloadPhotoUrl(url, ttlMs)));
};

const getInitialCandidateState = (rawUrl, candidates) => {
    const cached = getCachedPhotoEntry(rawUrl);
    if (cached?.status === 'error') {
        return { index: 0, isError: true };
    }
    if (cached?.status === 'loaded' && cached.resolvedSrc) {
        const matchedIndex = candidates.indexOf(cached.resolvedSrc);
        if (matchedIndex !== -1) {
            return { index: matchedIndex, isError: false };
        }
    }
    return { index: 0, isError: false };
};

export function DefaultPlayerAvatarIcon({ className = '' }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="9.6" r="3.3" />
            <path d="M6 20a6 6 0 0 1 12 0" />
        </svg>
    );
}

/**
 * Reusable foreground PlayerPhoto with bottom-right expand button and uncropped Modal preview.
 * Shows the clean outline user-avatar placeholder when no photograph URL is set or image loading fails.
 */
export default function PlayerPhoto({
    player,
    photoUrl: explicitPhotoUrl,
    playerName: explicitName,
    variant = 'desktop',
    allowExpand = true,
    className = '',
    fallback = null
}) {
    const rawUrl = explicitPhotoUrl !== undefined ? explicitPhotoUrl : player?.photoUrl;
    const playerName = explicitName || player?.name || 'Player';
    const playerId = player?._id || player?.id;

    const candidates = useMemo(() => getPlayerPhotoCandidates(rawUrl), [rawUrl]);
    const syncKey = `${rawUrl || ''}::${playerId || ''}`;
    const [lastSyncKey, setLastSyncKey] = useState(syncKey);
    const [candidateIndex, setCandidateIndex] = useState(() => getInitialCandidateState(rawUrl, candidates).index);
    const [hasError, setHasError] = useState(() => getInitialCandidateState(rawUrl, candidates).isError);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

    // Sync candidate index/error immediately when switching players or teams (hitting timed cache cleanly)
    if (syncKey !== lastSyncKey) {
        const nextState = getInitialCandidateState(rawUrl, candidates);
        setLastSyncKey(syncKey);
        setCandidateIndex(nextState.index);
        setHasError(nextState.isError);
        setIsPreviewOpen(false);
    }

    useEffect(() => {
        if (hasError || candidates.length === 0) {
            setIsPreviewOpen(false);
        }
    }, [hasError, candidates.length]);

    if (candidates.length === 0 || hasError) {
        if (fallback !== null) {
            return fallback;
        }
        return (
            <div
                className={`player-photo player-photo--${variant} player-photo--placeholder ${className}`.trim()}
                aria-label={`No photograph for ${playerName}`}
            >
                <div className="player-photo__placeholder">
                    <DefaultPlayerAvatarIcon className="player-photo__placeholder-icon" />
                </div>
            </div>
        );
    }

    const activeSrc = candidates[Math.min(candidateIndex, candidates.length - 1)];

    const handleImageLoad = () => {
        setCachedPhotoSuccess(rawUrl, activeSrc);
    };

    const handleImageError = () => {
        if (candidateIndex + 1 < candidates.length) {
            setCandidateIndex(prev => prev + 1);
        } else {
            setCachedPhotoFailure(rawUrl);
            setHasError(true);
        }
    };

    return (
        <>
            <div className={`player-photo player-photo--${variant} ${className}`.trim()}>
                {allowExpand ? (
                    <button
                        type="button"
                        onClick={() => setIsPreviewOpen(true)}
                        className="player-photo__trigger"
                        title={`Expand ${playerName} photo`}
                        aria-label={`View full photo of ${playerName}`}
                    >
                        <img
                            key={activeSrc}
                            src={activeSrc}
                            alt={playerName}
                            className="player-photo__img"
                            onLoad={handleImageLoad}
                            onError={handleImageError}
                            referrerPolicy="no-referrer"
                        />
                        <span className="player-photo__expand-btn" aria-hidden="true">
                            <Maximize2 className="player-photo__expand-icon" />
                        </span>
                    </button>
                ) : (
                    <div className="player-photo__trigger player-photo__trigger--static">
                        <img
                            key={activeSrc}
                            src={activeSrc}
                            alt={playerName}
                            className="player-photo__img"
                            onLoad={handleImageLoad}
                            onError={handleImageError}
                            referrerPolicy="no-referrer"
                        />
                    </div>
                )}
            </div>

            {allowExpand && isPreviewOpen && (
                <PhotoPreviewModal
                    isOpen={isPreviewOpen}
                    onClose={() => setIsPreviewOpen(false)}
                    player={player}
                    playerName={playerName}
                    initialSrc={activeSrc}
                />
            )}
        </>
    );
}

/**
 * Shared full-resolution Modal preview. Loads high-res candidates only when opened.
 * Stops click/keydown propagation across React portals so parent cards/rows do not fire.
 */
export function PhotoPreviewModal({
    isOpen,
    onClose,
    player,
    playerName: explicitName,
    rawUrl: explicitRawUrl,
    initialSrc = ''
}) {
    const rawUrl = explicitRawUrl !== undefined ? explicitRawUrl : player?.photoUrl;
    const playerName = explicitName || player?.name || 'Player';

    const candidates = useMemo(() => {
        const list = [...getPlayerPhotoCandidates(rawUrl)];
        if (initialSrc && !list.includes(initialSrc)) {
            list.push(initialSrc);
        }
        return list;
    }, [rawUrl, initialSrc]);

    const [candidateIndex, setCandidateIndex] = useState(0);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        setCandidateIndex(0);
        setHasError(false);
    }, [rawUrl, initialSrc, isOpen]);

    if (!isOpen) return null;

    const activeSrc = candidates[Math.min(candidateIndex, Math.max(candidates.length - 1, 0))] || '';

    const handleError = () => {
        if (candidateIndex + 1 < candidates.length) {
            setCandidateIndex(prev => prev + 1);
        } else {
            setHasError(true);
        }
    };

    const stopBubble = (e) => {
        e.stopPropagation();
    };

    return (
        <span onClick={stopBubble} onKeyDown={stopBubble}>
            <Modal
                isOpen={isOpen}
                onClose={onClose}
                title={playerName}
                maxWidth="36rem"
                theme="dark"
                className="player-photo-preview-modal"
            >
                <div className="player-photo__modal-body">
                    <div className="player-photo__modal-frame">
                        {activeSrc && !hasError ? (
                            <img
                                src={activeSrc}
                                alt={playerName}
                                className="player-photo__modal-img"
                                onError={handleError}
                                referrerPolicy="no-referrer"
                            />
                        ) : (
                            <div className="player-photo__placeholder" style={{ minHeight: '220px' }}>
                                <DefaultPlayerAvatarIcon className="player-photo__placeholder-icon" />
                            </div>
                        )}
                    </div>
                    {(player?.role || player?.category) && (
                        <div className="player-photo__modal-meta">
                            {[player?.category, player?.role].filter(Boolean).join(' • ')}
                        </div>
                    )}
                </div>
            </Modal>
        </span>
    );
}

/**
 * Reusable Add/Edit Photo URL field with Drive link preview and Clear/Remove action.
 */
export function PlayerPhotoInput({
    value = '',
    onChange,
    playerName = 'Player',
    label = 'Photograph URL (Optional)',
    showPlaceholderHint = false
}) {
    const trimmed = String(value || '').trim();
    const isBase64 = isBase64ImageUrl(trimmed);
    const candidates = useMemo(() => getPlayerPhotoCandidates(trimmed), [trimmed]);
    const [previewError, setPreviewError] = useState(false);
    const [candidateIndex, setCandidateIndex] = useState(0);

    useEffect(() => {
        setPreviewError(false);
        setCandidateIndex(0);
    }, [trimmed]);

    const handlePreviewError = () => {
        if (candidateIndex + 1 < candidates.length) {
            setCandidateIndex(prev => prev + 1);
        } else {
            setPreviewError(true);
        }
    };

    return (
        <div className="player-photo-input">
            <label className="player-photo-input__label">{label}</label>
            <div className="player-photo-input__row">
                <input
                    type="text"
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Paste Google Drive link or https:// image URL"
                    className="input-field player-photo-input__field"
                />
                {trimmed && (
                    <button
                        type="button"
                        onClick={() => onChange('')}
                        className="player-photo-input__clear-btn"
                        title="Remove photograph"
                        aria-label="Remove photograph"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            {isBase64 ? (
                <p className="player-photo-input__error">
                    Base64 images are not allowed. Please use a Google Drive or image URL.
                </p>
            ) : trimmed ? (
                <div className="player-photo-input__preview-row">
                    {!previewError && candidates.length > 0 ? (
                        <img
                            src={candidates[Math.min(candidateIndex, candidates.length - 1)]}
                            alt={playerName}
                            className="player-photo-input__thumb"
                            onError={handlePreviewError}
                            referrerPolicy="no-referrer"
                        />
                    ) : (
                        <div className="player-photo-input__thumb player-photo-input__thumb--broken">
                            <ImageOff className="w-4 h-4" />
                        </div>
                    )}
                    <span className="player-photo-input__hint">
                        {previewError
                            ? 'Could not load image preview. Check URL or Drive sharing ("Anyone with link").'
                            : 'Live photograph preview ready.'}
                    </span>
                </div>
            ) : null}
        </div>
    );
}
