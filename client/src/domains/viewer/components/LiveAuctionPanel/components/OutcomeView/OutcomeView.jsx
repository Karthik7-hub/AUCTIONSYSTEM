import React, { useState, useEffect, useRef } from 'react';
import { PlayerSilhouette, PlayerPhoto } from '@domains/players';
import OutcomeHammerGavel from './OutcomeHammerGavel';
import OutcomeRubberStamp from './OutcomeRubberStamp';
import { startHammerOutcomeTimeline } from './soldHammerAudio';
import './OutcomeView.css';

/**
 * OutcomeView - Broadcast-grade Auction Outcome Arena with Large Rubber Stamp.
 * 
 * Responsive Modes:
 * 1. Desktop (>= 768px): 2-Card side-by-side showcase grid (Player on Left, Acquired & 3D Podium on Right)
 * 2. Mobile (< 768px): Unified portrait showcase card
 */
export default function OutcomeView({
    currentPlayer,
    leadingTeam,
    isSold,
    formattedPrice,
    audioTriggerKey = null,
    onFinalStrike = null
}) {
    const [animationStage, setAnimationStage] = useState(0);
    const onFinalStrikeRef = useRef(onFinalStrike);
    onFinalStrikeRef.current = onFinalStrike;

    const teamNameFormatted = isSold && leadingTeam?.name ? leadingTeam.name.toUpperCase() : '';
    const basePriceVal = currentPlayer?.basePrice ?? 0;

    // Extract numeric bid value (e.g. ₹230L -> 230), preserving legitimate 0 prices
    const extractedFormatted = formattedPrice ? String(formattedPrice).replace(/[^0-9.]/g, '') : '';
    const rawPriceStr = extractedFormatted !== '' ? extractedFormatted : String(basePriceVal);

    // Shared visual + Web Audio 3-strike timeline:
    // 0.000s move -> 0.500s Hit 1 -> 0.992s Hit 2 -> 1.800s Dramatic Hit 3 + SOLD Stamp -> 2.250s exit -> 2.650s glow
    useEffect(() => {
        const playAudio = Boolean(isSold && audioTriggerKey);
        const { cleanup } = startHammerOutcomeTimeline({
            playAudio,
            onStageChange: setAnimationStage,
            onFinalStrike: () => onFinalStrikeRef.current?.()
        });

        return cleanup;
    }, [currentPlayer?._id, isSold, audioTriggerKey]);

    const hammerAnimationKey = `${currentPlayer?._id || 'player'}-${isSold ? 'sold' : 'unsold'}-${audioTriggerKey || 'silent'}`;

    const roleFormatted = (currentPlayer?.role || 'BATSMAN').toUpperCase();
    const categoryFormatted = (currentPlayer?.category || 'SET 3').toUpperCase();

    return (
        <div className={`live-auction__outcome-screen ${isSold ? 'outcome--sold' : 'outcome--unsold'}`}>

            {/* ========================================================
                1. DESKTOP VIEW (>= 768px): 2-Card Grid
               ======================================================== */}
            <div className="live-auction__outcome-desktop-view">
                
                <div className="live-auction__outcome-top-grid">
                    
                    {/* LEFT CARD: PLAYER HERO SHOWCASE + GIANT RUBBER STAMP */}
                    <div className="live-auction__outcome-card live-auction__outcome-card--player">
                        <div className="live-auction__outcome-player-top">
                            <div className={`live-auction__outcome-pill-badge ${!isSold ? 'pill-badge--unsold' : ''}`}>
                                <span>{categoryFormatted}</span>
                            </div>
                            <div className={`live-auction__outcome-pill-badge ${!isSold ? 'pill-badge--unsold' : ''}`}>
                                <span>{roleFormatted}</span>
                            </div>
                        </div>

                        <div className="live-auction__outcome-avatar-stage">
                            <div className={`live-auction__outcome-avatar-glow ${!isSold ? 'avatar-glow--unsold' : ''}`}></div>
                            <div className="live-auction__outcome-silhouette-wrap">
                                <PlayerSilhouette role={currentPlayer?.role} />
                            </div>
                            <div className="live-auction__outcome-portrait-wrap">
                                <PlayerPhoto
                                    player={currentPlayer}
                                    variant="outcome"
                                    allowExpand={false}
                                />
                            </div>
                            {/* SOLD / UNSOLD STAMP ACROSS LOWER PORTRAIT */}
                            <OutcomeRubberStamp isSold={isSold} stage={animationStage} />
                        </div>

                        <div className="live-auction__outcome-player-bottom">
                            <h1 className="live-auction__outcome-player-name">
                                {currentPlayer?.name || 'Player'}
                            </h1>
                            <div className="live-auction__outcome-base-price-wrap">
                                <span className="live-auction__outcome-base-label">BASE PRICE</span>
                                <span className="live-auction__outcome-base-val">₹{basePriceVal}L</span>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT CARD: ACQUIRED BY, SOLD FOR, 3D PODIUM & GAVEL */}
                    <div className={`live-auction__outcome-card live-auction__outcome-card--outcome ${animationStage === 3 ? 'card-impact-pulse' : ''}`}>
                        <div className="live-auction__outcome-acquired-section">
                            <div className="live-auction__outcome-acquired-label">
                                {isSold ? 'ACQUIRED BY' : 'AUCTION STATUS'}
                            </div>
                            
                            {isSold && leadingTeam ? (
                                <div className="live-auction__outcome-team-pill">
                                    <PlayerPhoto
                                        photoUrl={leadingTeam.photoUrl || ''}
                                        playerName={leadingTeam.name}
                                        variant="outcome-team"
                                        allowExpand={false}
                                    />
                                    <div className="live-auction__outcome-team-divider" aria-hidden="true" />
                                    <span className="live-auction__outcome-team-name">{teamNameFormatted}</span>
                                </div>
                            ) : (
                                <div className="live-auction__outcome-team-pill live-auction__outcome-team-pill--unsold">
                                    <span>UNSOLD</span>
                                </div>
                            )}
                        </div>

                        <div className="live-auction__outcome-sold-stage">
                            <div className={`live-auction__outcome-sold-for-title ${!isSold ? 'live-auction__outcome-sold-for-title--unsold' : ''}`}>
                                {isSold ? 'SOLD FOR' : 'FINAL STATUS'}
                            </div>

                            <OutcomeHammerGavel
                                stage={animationStage}
                                rawPriceStr={rawPriceStr}
                                isSold={isSold}
                                animationKey={hammerAnimationKey}
                            />
                        </div>
                    </div>

                </div>

            </div>

            {/* ========================================================
                2. UNIFIED MOBILE VIEW (< 768px): Portrait Card
               ======================================================== */}
            <div className="live-auction__outcome-mobile-view">
                <div className={`live-auction__mobile-unified-card ${!isSold ? 'mobile-card--unsold' : ''} ${animationStage === 3 ? 'card-impact-pulse' : ''}`}>
                    
                    {/* Top Pills: Category (SET 3) & Role (BATSMAN) */}
                    <div className="mobile-card__top-header">
                        <div className={`mobile-card__pill ${!isSold ? 'pill-badge--unsold' : ''}`}>
                            <span>{categoryFormatted}</span>
                        </div>
                        <div className={`mobile-card__pill ${!isSold ? 'pill-badge--unsold' : ''}`}>
                            <span>{roleFormatted}</span>
                        </div>
                    </div>

                    {/* Silhouette Watermark in Upper Background */}
                    <div className="mobile-card__silhouette-watermark">
                        <PlayerSilhouette role={currentPlayer?.role} />
                    </div>

                    {/* Mobile Player Portrait with Bottom Status Capsule */}
                    <div className="mobile-card__portrait-stage">
                        <PlayerPhoto
                            player={currentPlayer}
                            variant="outcome-mobile"
                            allowExpand={false}
                        />
                        <div className={`mobile-card__status-capsule ${isSold ? 'status-capsule--sold' : 'status-capsule--unsold'}`}>
                            <span>{isSold ? 'SOLD' : 'UNSOLD'}</span>
                        </div>
                    </div>

                    {/* Player Name */}
                    <h1 className="mobile-card__player-name">
                        {currentPlayer?.name || 'Player'}
                    </h1>

                    {/* Team Captain Portrait Badge (SOLD only) */}
                    {isSold && leadingTeam && (
                        <div className="mobile-card__team-badge">
                            <PlayerPhoto
                                photoUrl={leadingTeam.photoUrl || ''}
                                playerName={leadingTeam.name}
                                variant="outcome-team-mobile"
                                allowExpand={false}
                            />
                            <div className="mobile-card__team-badge-divider" aria-hidden="true" />
                            <span className="mobile-card__team-title">{teamNameFormatted}</span>
                        </div>
                    )}

                    {/* 3D Platform Arena with 3D Number standing ON the Base + Gavel */}
                    <div className={`mobile-card__sold-for-label ${!isSold ? 'live-auction__outcome-sold-for-title--unsold' : ''}`}>
                        {isSold ? 'SOLD FOR' : 'FINAL STATUS'}
                    </div>
                    <div className="mobile-card__podium-wrap">
                        <OutcomeHammerGavel
                            stage={animationStage}
                            rawPriceStr={rawPriceStr}
                            isSold={isSold}
                            isThumbnail={false}
                            animationKey={hammerAnimationKey}
                        />
                    </div>

                    {/* Bottom Base Price */}
                    <div className="mobile-card__bottom-base">
                        <span className="mobile-card__base-label">BASE PRICE</span>
                        <span className="mobile-card__base-value">₹{basePriceVal}L</span>
                    </div>

                </div>
            </div>

        </div>
    );
}
