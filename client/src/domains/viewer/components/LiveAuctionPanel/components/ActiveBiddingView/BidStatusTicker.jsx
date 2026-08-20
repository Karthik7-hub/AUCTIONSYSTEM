import React from 'react';
import { TrendingUp } from 'lucide-react';
import { getContrastColor } from '@domains/teams';
import './BidStatusTicker.css';

/**
 * BidStatusTicker - Displays high-contrast current bid numbers and leading bidder banner
 */
export default function BidStatusTicker({
    liveState,
    currentBid,
    leadingTeam
}) {
    const leaderContrastColor = getContrastColor(leadingTeam?.color);

    return (
        <div className="live-auction__card-container live-auction__card-container--bid">

            <div className="live-auction__indicator-row">
                <span className="live-auction__indicator-glow">
                    <span className="live-auction__indicator-ping"></span>
                    <span className="live-auction__indicator-dot"></span>
                </span>
                <span className="live-auction__bids-label">LIVE BIDDING</span>
            </div>

            <div className="font-mono live-auction__current-bid-row">
                <span className="live-auction__current-bid-curr">₹</span>
                {currentBid}
                <span className="live-auction__current-bid-unit">L</span>
            </div>

            <div className="live-auction__leader-wrapper">
                {leadingTeam ? (
                    <div className="live-auction__leader-card animate-fade-in">
                        <div className="live-auction__leader-card-left">
                            <div
                                className="live-auction__leader-avatar"
                                style={{ backgroundColor: leadingTeam.color, color: leaderContrastColor }}
                            >
                                {leadingTeam.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <div className="live-auction__leader-label">CURRENT LEADER</div>
                                <div className="live-auction__leader-name">{leadingTeam.name}</div>
                            </div>
                        </div>
                        <TrendingUp className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    </div>
                ) : (
                    <div className="live-auction__status-waiting">
                        Waiting for opening bid...
                    </div>
                )}
            </div>
        </div>
    );
}

