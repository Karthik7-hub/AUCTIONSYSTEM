import React from 'react';
import { TrendingUp } from 'lucide-react';
import { PlayerPhoto } from '@domains/players';
import './BidStatusTicker.css';

/**
 * Shared Current Leader banner rendered in both desktop ticker and mobile unified card
 */
export function LeaderStatusCard({ leadingTeam, mobile = false }) {
    if (!leadingTeam) {
        return (
            <div className="live-auction__status-waiting">
                Waiting for opening bid...
            </div>
        );
    }

    return (
        <div className={`live-auction__leader-card ${mobile ? 'live-auction__leader-card--mobile' : 'animate-fade-in'}`}>
            <div className="live-auction__leader-card-left">
                <PlayerPhoto
                    photoUrl={leadingTeam.photoUrl || ''}
                    playerName={leadingTeam.name}
                    variant={mobile ? 'leader-mobile' : 'leader'}
                    allowExpand={false}
                    className="live-auction__leader-photo"
                />
                <div className="live-auction__leader-text">
                    <div className="live-auction__leader-label">CURRENT LEADER</div>
                    <div className="live-auction__leader-name">{leadingTeam.name}</div>
                </div>
            </div>
            <TrendingUp className="live-auction__leader-trend text-emerald-400 flex-shrink-0" />
        </div>
    );
}

/**
 * BidStatusTicker - Displays high-contrast current bid numbers and leading bidder banner
 */
export default function BidStatusTicker({
    currentBid,
    leadingTeam
}) {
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
                <LeaderStatusCard leadingTeam={leadingTeam} />
            </div>
        </div>
    );
}

