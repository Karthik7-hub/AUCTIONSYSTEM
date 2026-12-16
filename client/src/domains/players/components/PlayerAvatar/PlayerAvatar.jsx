import React, { useState, useMemo, useEffect, memo } from 'react';
import PlayerSilhouette from '../PlayerSilhouette/PlayerSilhouette';
import { DefaultPlayerAvatarIcon, PhotoPreviewModal } from '../PlayerPhoto/PlayerPhoto';
import {
    getPlayerThumbnailCandidates,
    getThumbnailCacheKey,
    getThumbnailCacheEntry,
    setThumbnailSuccess,
    setThumbnailFailure
} from '../../utils/photoUtils';
import './PlayerAvatar.css';

const INTRINSIC_SIZE_MAP = {
    'card-rect': { width: 106, height: 120 },
    'history-rect': { width: 58, height: 64 },
    feed: { width: 66, height: 66 },
    modal: { width: 52, height: 52 }
};

const getInitialAvatarState = (player, candidates) => {
    const cached = getThumbnailCacheEntry(player);
    if (cached?.status === 'error') {
        return { index: 0, isError: true };
    }
    if (cached?.status === 'loaded' && cached.resolvedSrc) {
        const matchedIdx = candidates.indexOf(cached.resolvedSrc);
        if (matchedIdx !== -1) {
            return { index: matchedIdx, isError: false };
        }
    }
    return { index: 0, isError: false };
};

function PlayerAvatarComponent({
    player,
    size = 'card-rect',
    shape = 'circle',
    ring = 'subtle',
    fallbackMode = 'avatar',
    fallbackIcon = null,
    enablePreview = true,
    className = ''
}) {
    const playerName = player?.name || 'Player';
    const candidates = useMemo(
        () => getPlayerThumbnailCandidates(player),
        [player?._id, player?.id, player?.photoUrl]
    );
    const syncKey = useMemo(
        () => getThumbnailCacheKey(player),
        [player?._id, player?.id, player?.photoUrl]
    );

    const [lastSyncKey, setLastSyncKey] = useState(syncKey);
    const [candidateIndex, setCandidateIndex] = useState(() => getInitialAvatarState(player, candidates).index);
    const [hasError, setHasError] = useState(() => getInitialAvatarState(player, candidates).isError);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

    if (syncKey !== lastSyncKey) {
        const nextState = getInitialAvatarState(player, candidates);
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

    const sizeClass = `player-avatar--${size}`;
    const shapeClass = `player-avatar--${shape}`;
    const ringClass = `player-avatar--ring-${ring}`;
    const rootClasses = `player-avatar ${sizeClass} ${shapeClass} ${ringClass} ${className}`.trim();

    // No photo URL at all or broken photo URL -> appropriate graceful fallback
    if (candidates.length === 0 || hasError) {
        // Legacy seasons without photoUrl on Players cards preserve the clean silhouette card without an empty circle
        if (fallbackMode === 'silhouette' && candidates.length === 0) {
            return null;
        }

        if (fallbackMode === 'silhouette') {
            return (
                <div className={`${rootClasses} player-avatar--fallback`} aria-hidden="true">
                    <div className="player-avatar__silhouette-fallback">
                        <PlayerSilhouette role={player?.role} />
                    </div>
                </div>
            );
        }

        if (fallbackMode === 'initials') {
            const initial = playerName.trim().charAt(0).toUpperCase() || '?';
            return (
                <div className={`${rootClasses} player-avatar--fallback player-avatar--initials`} aria-label={playerName}>
                    <span>{initial}</span>
                </div>
            );
        }

        if (fallbackMode === 'role-icon') {
            return (
                <div className={`${rootClasses} player-avatar--fallback player-avatar--role-icon`} aria-label={playerName}>
                    {fallbackIcon || <DefaultPlayerAvatarIcon className="player-avatar__default-icon" />}
                </div>
            );
        }

        return (
            <div className={`${rootClasses} player-avatar--fallback`} aria-label={`No photograph for ${playerName}`}>
                <DefaultPlayerAvatarIcon className="player-avatar__default-icon" />
            </div>
        );
    }

    const activeSrc = candidates[Math.min(candidateIndex, candidates.length - 1)];
    const intrinsic = INTRINSIC_SIZE_MAP[size] || { width: 64, height: 64 };

    const handleLoad = () => {
        setThumbnailSuccess(player, activeSrc);
    };

    const handleError = () => {
        if (candidateIndex + 1 < candidates.length) {
            setCandidateIndex(prev => prev + 1);
        } else {
            setThumbnailFailure(player);
            setHasError(true);
        }
    };

    const handleOpenPreview = (e) => {
        e.stopPropagation();
        if (enablePreview) {
            setIsPreviewOpen(true);
        }
    };

    const handleKeyDown = (e) => {
        if (enablePreview && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            e.stopPropagation();
            setIsPreviewOpen(true);
        }
    };

    return (
        <>
            <div className={rootClasses}>
                {enablePreview ? (
                    <button
                        type="button"
                        onClick={handleOpenPreview}
                        onKeyDown={handleKeyDown}
                        className="player-avatar__trigger"
                        title={`View ${playerName} photo`}
                        aria-label={`View full photo of ${playerName}`}
                    >
                        <img
                            src={activeSrc}
                            alt={playerName}
                            width={intrinsic.width}
                            height={intrinsic.height}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="player-avatar__img"
                            onLoad={handleLoad}
                            onError={handleError}
                        />
                    </button>
                ) : (
                    <img
                        src={activeSrc}
                        alt={playerName}
                        width={intrinsic.width}
                        height={intrinsic.height}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="player-avatar__img"
                        onLoad={handleLoad}
                        onError={handleError}
                    />
                )}
            </div>

            {enablePreview && isPreviewOpen && (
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

const PlayerAvatar = memo(PlayerAvatarComponent);
export default PlayerAvatar;
