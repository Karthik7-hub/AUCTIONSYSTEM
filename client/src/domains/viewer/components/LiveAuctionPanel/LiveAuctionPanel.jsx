import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { warmPhotoCache } from '@domains/players';
import OutcomeView from './components/OutcomeView/OutcomeView';
import ActiveBiddingView from './components/ActiveBiddingView/ActiveBiddingView';
import { PausedOverlay, IdleWaitingOverlay } from './components/StateOverlays/StateOverlays';
import './LiveAuctionPanel.css';

const OUTCOME_EXPIRY_MS = 5 * 60 * 1000; // At most 5 minutes

/**
 * LiveAuctionPanel - Orchestrator for the Live Auction tab in Viewer Mode.
 * 
 * Enhancements:
 * - 5-Minute Outcome Display: When the auctioneer returns to dashboard/queue,
 *   the previous SOLD / UNSOLD outcome remains displayed for at most 5 minutes,
 *   after which it transitions back to the idle waiting screen.
 */
export default function LiveAuctionPanel({ liveState, playerMap, teamMap, data }) {
    const playersList = data?.players || [];
    const teamsList = data?.teams || [];

    // Pre-warm and timed-cache team captain photographs for instant switching during live bidding
    useEffect(() => {
        const captainUrls = teamsList.map((t) => t?.photoUrl).filter(Boolean);
        if (captainUrls.length > 0) {
            warmPhotoCache(captainUrls);
        }
    }, [teamsList]);

    const getPlayer = (id) => {
        if (!id) return null;
        if (playerMap?.get) return playerMap.get(id);
        if (playerMap && typeof playerMap === 'object') return playerMap[id];
        return playersList.find(p => p._id === id || p.id === id) || null;
    };

    const getTeam = (id) => {
        if (!id) return null;
        if (teamMap?.get) return teamMap.get(id);
        if (teamMap && typeof teamMap === 'object') return teamMap[id];
        return teamsList.find(t => t._id === id || t.id === id) || null;
    };

    const currentPlayer = liveState?.currentPlayerId ? getPlayer(liveState.currentPlayerId) : (liveState?.currentPlayer || null);
    const leadingTeam = liveState?.leadingTeamId ? getTeam(liveState.leadingTeamId) : (liveState?.leadingTeam || null);

    // Persistent outcome IDs/metadata across rounds (resolved dynamically from live maps so updates/deletions reflect immediately)
    const [lastOutcome, setLastOutcome] = useState(null);

    const resolvedOutcomePlayer = useMemo(
        () => (lastOutcome?.playerId ? getPlayer(lastOutcome.playerId) : null),
        [lastOutcome?.playerId, playerMap, playersList]
    );
    const resolvedOutcomeTeam = useMemo(
        () => (lastOutcome?.isSold && lastOutcome?.teamId ? getTeam(lastOutcome.teamId) : null),
        [lastOutcome?.isSold, lastOutcome?.teamId, teamMap, teamsList]
    );

    // Track latest outcome whenever a round concludes (SOLD or UNSOLD)
    useEffect(() => {
        if ((liveState?.status === 'SOLD' || liveState?.status === 'UNSOLD') && currentPlayer) {
            const isSold = liveState.status === 'SOLD';
            const rawBid = isSold
                ? (liveState.currentBid ?? currentPlayer.soldPrice ?? currentPlayer.basePrice ?? 0)
                : (currentPlayer.basePrice ?? 0);
            const buyerTeamId = isSold ? (leadingTeam?._id || currentPlayer.soldTo || null) : null;
            setLastOutcome({
                playerId: currentPlayer._id || currentPlayer.id,
                teamId: buyerTeamId ? String(buyerTeamId) : null,
                isSold,
                formattedPrice: `₹${rawBid.toLocaleString('en-IN')}L`,
                timestamp: Date.now()
            });
        }
    }, [liveState?.status, liveState?.currentPlayerId, currentPlayer, leadingTeam, liveState?.currentBid]);

    // Invalidate stale cached outcome immediately if its player was deleted/reset or winning team was deleted
    useEffect(() => {
        if (!lastOutcome) return;
        if (liveState?.status === 'SOLD' || liveState?.status === 'UNSOLD') return;
        const playerStillMissing = !resolvedOutcomePlayer;
        const playerResetToOpen = resolvedOutcomePlayer && !resolvedOutcomePlayer.isSold && !resolvedOutcomePlayer.isUnsold;
        const soldTeamDeleted = lastOutcome.isSold && (!resolvedOutcomePlayer?.isSold || !resolvedOutcomeTeam);
        if (playerStillMissing || playerResetToOpen || soldTeamDeleted) {
            setLastOutcome(null);
        }
    }, [lastOutcome, resolvedOutcomePlayer, resolvedOutcomeTeam, liveState?.status]);

    // On page reload while IDLE, only show the last player if completed within the last 5 minutes
    useEffect(() => {
        if (!lastOutcome && playersList.length > 0) {
            const completedPlayers = playersList
                .filter(p => p.isSold || p.isUnsold)
                .sort((a, b) => {
                    const timeA = a.soldAt ? new Date(a.soldAt).getTime() : 0;
                    const timeB = b.soldAt ? new Date(b.soldAt).getTime() : 0;
                    return timeB - timeA;
                });

            if (completedPlayers.length > 0) {
                const latest = completedPlayers[0];
                const isSold = !!latest.isSold;
                const matchedTeam = isSold && latest.soldTo ? getTeam(latest.soldTo) : null;
                if (isSold && !matchedTeam) return;

                const completedTime = latest.soldAt ? new Date(latest.soldAt).getTime() : Date.now();
                const elapsed = Date.now() - completedTime;

                if (elapsed < OUTCOME_EXPIRY_MS) {
                    const rawBid = isSold ? (latest.soldPrice ?? latest.basePrice ?? 0) : (latest.basePrice ?? 0);
                    setLastOutcome({
                        playerId: latest._id || latest.id,
                        teamId: matchedTeam ? String(matchedTeam._id || matchedTeam.id) : null,
                        isSold,
                        formattedPrice: `₹${rawBid.toLocaleString('en-IN')}L`,
                        timestamp: completedTime
                    });
                }
            }
        }
    }, [playersList, lastOutcome, teamMap, teamsList]);

    // 5-minute auto-expiry timer for last outcome
    useEffect(() => {
        if (lastOutcome?.timestamp) {
            const elapsed = Date.now() - lastOutcome.timestamp;
            const remaining = OUTCOME_EXPIRY_MS - elapsed;

            if (remaining <= 0) {
                setLastOutcome(null);
                return;
            }

            const timer = setTimeout(() => {
                setLastOutcome(null);
            }, remaining);

            return () => clearTimeout(timer);
        }
    }, [lastOutcome]);

    // Trigger celebration fireworks when player is SOLD
    useEffect(() => {
        if (liveState?.status === 'SOLD') {
            const teamColor = leadingTeam?.color || '#22c55e';
            const colors = [teamColor, '#22c55e', '#3b82f6', '#eab308', '#ffffff'];

            // Initial center explosion burst
            confetti({
                particleCount: 80,
                spread: 90,
                origin: { y: 0.6 },
                colors: colors,
                zIndex: 9999
            });

            // Side confetti cannons for 2.5 seconds
            const duration = 2.5 * 1000;
            const end = Date.now() + duration;

            const interval = setInterval(() => {
                if (Date.now() > end) {
                    return clearInterval(interval);
                }
                confetti({
                    particleCount: 5,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0, y: 0.7 },
                    colors: colors,
                    zIndex: 9999
                });
                confetti({
                    particleCount: 5,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1, y: 0.7 },
                    colors: colors,
                    zIndex: 9999
                });
            }, 100);

            return () => clearInterval(interval);
        }
    }, [liveState?.status, liveState?.currentPlayerId, leadingTeam?.color]);

    // 1. Paused state
    if (liveState?.status === 'PAUSED') {
        return <PausedOverlay />;
    }

    // 2. Active bidding state (When auctioneer nominates/starts a new player)
    if (liveState?.status === 'ACTIVE' && currentPlayer) {
        return (
            <ActiveBiddingView 
                currentPlayer={currentPlayer}
                leadingTeam={leadingTeam}
                liveState={liveState}
                getTeam={getTeam}
            />
        );
    }

    // 3. Direct Sold / Unsold outcome state
    if ((liveState?.status === 'SOLD' || liveState?.status === 'UNSOLD') && currentPlayer) {
        const isSold = liveState.status === 'SOLD';
        const rawBid = isSold
            ? (liveState.currentBid ?? currentPlayer.soldPrice ?? currentPlayer.basePrice ?? 0)
            : (currentPlayer.basePrice ?? 0);
        const formattedPrice = `₹${rawBid.toLocaleString('en-IN')}L`;

        return (
            <OutcomeView 
                currentPlayer={currentPlayer}
                leadingTeam={isSold ? leadingTeam : null}
                isSold={isSold}
                formattedPrice={formattedPrice}
            />
        );
    }

    // 4. Idle state between player choices: Keep previous outcome on screen for at most 5 minutes
    const isCachedOutcomeValid = Boolean(
        lastOutcome &&
        resolvedOutcomePlayer &&
        (lastOutcome.isSold
            ? (resolvedOutcomePlayer.isSold && resolvedOutcomeTeam)
            : resolvedOutcomePlayer.isUnsold)
    );
    if (isCachedOutcomeValid) {
        const latestBid = lastOutcome.isSold
            ? (resolvedOutcomePlayer.soldPrice ?? resolvedOutcomePlayer.basePrice ?? 0)
            : (resolvedOutcomePlayer.basePrice ?? 0);
        return (
            <OutcomeView 
                currentPlayer={resolvedOutcomePlayer}
                leadingTeam={resolvedOutcomeTeam}
                isSold={lastOutcome.isSold}
                formattedPrice={`₹${latestBid.toLocaleString('en-IN')}L`}
            />
        );
    }

    // 5. Initial / Expired idle waiting state
    return <IdleWaitingOverlay />;
}
