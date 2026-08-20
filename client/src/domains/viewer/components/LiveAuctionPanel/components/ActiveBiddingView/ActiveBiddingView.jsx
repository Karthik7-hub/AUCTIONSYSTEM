import React from 'react';
import { TrendingUp } from 'lucide-react';
import { PlayerSilhouette } from '@domains/players';
import { getContrastColor } from '@domains/teams';
import PlayerHeroCard from './PlayerHeroCard';
import BidStatusTicker from './BidStatusTicker';
import RoundHistoryList from './RoundHistoryList';
import './ActiveBiddingView.css';

/**
 * ActiveBiddingView - Handles both PC 2-column layout and Mobile unified glass card during active bidding
 */
export default function ActiveBiddingView({ currentPlayer, leadingTeam, liveState, getTeam }) {
    const leaderContrastColor = getContrastColor(leadingTeam?.color);

    return (
        <div className="live-auction__wrapper">
            {/* 1. DESKTOP VIEW */}
            <div className="live-auction__desktop-view">
                {/* Left Column: Player Info & History List */}
                <div className="live-auction__column-left">
                    <PlayerHeroCard currentPlayer={currentPlayer} />
                    <RoundHistoryList 
                        bidHistory={liveState.bidHistory} 
                        currentPlayer={currentPlayer} 
                        getTeam={getTeam} 
                    />
                </div>

                {/* Right Column: Live Bid Info */}
                <div className="live-auction__column-right">
                    <BidStatusTicker 
                        currentBid={liveState.currentBid} 
                        leadingTeam={leadingTeam} 
                    />
                </div>
            </div>

            {/* 2. MOBILE VIEW (UNIFIED GLASS CARD) */}
            <div className="live-auction__mobile-view">
                {/* Sticky card wrapper — pinned like a navbar */}
                <div className="live-auction__card-sticky">
                <div className="live-auction__unified-card">
                    {leadingTeam && (
                        <div 
                            className="live-auction__unified-glow" 
                            style={{
                                background: `radial-gradient(circle at bottom right, ${leadingTeam.color}25 0%, transparent 70%)`
                            }}
                        ></div>
                    )}
                    
                    {/* Silhouette — big, inside card, clipped by overflow:hidden */}
                    <div className="live-auction__unified-silhouette">
                        <PlayerSilhouette role={currentPlayer.role} />
                    </div>
                    {/* Top: Player Info */}
                    <div className="live-auction__unified-top">
                        <div className="live-auction__unified-info">
                            <span className="live-auction__category-badge">{currentPlayer.category}</span>
                            <h1 className="live-auction__player-title">{currentPlayer.name}</h1>
                            <div className="live-auction__role-subtitle">
                                {currentPlayer.role}
                            </div>

                            {/* Pricing Section — directly below role */}
                            <div className="live-auction__unified-pricing">
                                {/* Left Side: Base Price */}
                                <div className="live-auction__unified-base">
                                    <div className="live-auction__base-label">BASE PRICE</div>
                                    <div className="font-mono live-auction__base-val">₹{currentPlayer.basePrice}L</div>
                                </div>

                                {/* Right Side: Current Bid + Live Badge */}
                                <div className="live-auction__unified-bid">
                                    <div className="live-auction__indicator-row">
                                        <span className="live-auction__indicator-glow">
                                            <span className="live-auction__indicator-ping"></span>
                                            <span className="live-auction__indicator-dot"></span>
                                        </span>
                                        <span className="live-auction__bids-label">LIVE BIDDING</span>
                                    </div>
                                    <div className="font-mono live-auction__current-bid-row">
                                        <span className="live-auction__current-bid-curr">₹</span>
                                        {liveState.currentBid}
                                        <span className="live-auction__current-bid-unit">L</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom: Current Leader Pill */}
                    <div className="live-auction__unified-leader">
                        {leadingTeam ? (
                            <div className="live-auction__leader-card">
                                <div className="live-auction__leader-card-left">
                                    <div className="live-auction__leader-avatar" style={{ backgroundColor: leadingTeam.color, color: leaderContrastColor }}>
                                        {leadingTeam.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="live-auction__leader-label">CURRENT LEADER</div>
                                        <div className="live-auction__leader-name">{leadingTeam.name}</div>
                                    </div>
                                </div>
                                <TrendingUp className="text-emerald-400 w-5 h-5 flex-shrink-0" />
                            </div>
                        ) : (
                            <div className="live-auction__status-waiting">
                                Waiting for opening bid...
                            </div>
                        )}
                    </div>
                </div>
                </div>{/* end sticky wrapper */}

                {/* Round History — scrolls underneath the pinned card */}
                <RoundHistoryList 
                    bidHistory={liveState.bidHistory} 
                    currentPlayer={currentPlayer} 
                    getTeam={getTeam} 
                />
            </div>
        </div>
    );
}
