import React from 'react';
import { Crown } from 'lucide-react';
import './BiddingOverviewCard.css';

/**
 * BiddingOverviewCard - Left column card showing purse remaining, averages, and highest bid
 */
export default function BiddingOverviewCard({
    remainingPurse,
    avgBid,
    soldCount,
    poolCount,
    unsoldCount,
    highestBidPlayer,
    highestBidTeam
}) {
    return (
        <div className="dashboard__card">
            <h3 className="dashboard__title">Bidding Overview</h3>
            <div className="dashboard__stats-list">
                <div className="dashboard__stats-row">
                    <span className="dashboard__stats-label">Remaining Purse</span>
                    <span className="font-mono dashboard__stats-val" style={{ color: 'var(--success)' }}>
                        ₹{remainingPurse}L
                    </span>
                </div>
                <div className="dashboard__stats-row">
                    <span className="dashboard__stats-label">Average Player Price</span>
                    <span className="font-mono dashboard__stats-val" style={{ color: 'var(--accent-light)' }}>
                        ₹{avgBid.toFixed(1)}L
                    </span>
                </div>
                <div className="dashboard__stats-row">
                    <span className="dashboard__stats-label">Sold Players</span>
                    <span className="font-mono dashboard__stats-val" style={{ color: 'var(--text-primary)' }}>
                        <span style={{ color: 'var(--success)' }}>{soldCount}</span> / {poolCount}
                    </span>
                </div>
                <div className="dashboard__stats-row">
                    <span className="dashboard__stats-label">Unsold Players</span>
                    <span className="font-mono dashboard__stats-val" style={{ color: unsoldCount > 0 ? '#ef4444' : 'var(--text-muted)' }}>
                        {unsoldCount}
                    </span>
                </div>

                {/* Highest Bid Spotlight Subcard */}
                <div className="dashboard__highest-card">
                    <div className="dashboard__highest-header">
                        <Crown className="w-4 h-4 text-yellow-500" />
                        <span>Highest Bid</span>
                    </div>
                    {highestBidPlayer ? (
                        <div className="dashboard__highest-content">
                            <div style={{ minWidth: 0, flex: 1 }}>
                                <div className="dashboard__highest-player-name">{highestBidPlayer.name}</div>
                                <div className="dashboard__highest-team-tag">
                                    <span>Bought by {highestBidTeam ? highestBidTeam.name : 'Unassigned'}</span>
                                </div>
                            </div>
                            <div className="font-mono dashboard__highest-price">
                                ₹{highestBidPlayer.soldPrice}L
                            </div>
                        </div>
                    ) : (
                        <div className="dashboard__highest-empty">No player sales recorded yet</div>
                    )}
                </div>
            </div>
        </div>
    );
}
