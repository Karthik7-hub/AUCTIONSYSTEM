import React from 'react';
import './RoundHistoryList.css';

/**
 * RoundHistoryList - Displays bidding incremental steps in current active lot matching screenshot
 */
export default function RoundHistoryList({
    roundBids,
    bidHistory,
    teams = [],
    getTeam,
    currentPlayer
}) {
    const bids = bidHistory || roundBids || [];

    const resolveTeam = (bid) => {
        if (bid.teamName) return { name: bid.teamName };
        if (typeof bid.team === 'string' && bid.team.length > 3 && !bid.team.match(/^[0-9a-fA-F]{24}$/)) {
            return { name: bid.team };
        }
        if (typeof bid.team === 'object' && bid.team?.name) return bid.team;
        
        const teamId = bid.leader || bid.teamId || (typeof bid.team === 'string' ? bid.team : null);
        if (!teamId) return null;
        if (getTeam && typeof getTeam === 'function') {
            const t = getTeam(teamId);
            if (t) return t;
        }
        if (Array.isArray(teams)) {
            const t = teams.find(team => team._id === teamId || team.id === teamId);
            if (t) return t;
        }
        return null;
    };

    const resolveAmount = (bid) => {
        return bid.bid !== undefined ? bid.bid : bid.amount;
    };

    const hasBaseBid = bids.some(b => {
        const team = resolveTeam(b);
        return !team && resolveAmount(b) === currentPlayer?.basePrice;
    });

    return (
        <div className="live-auction__history-section">
            <div className="live-auction__history-title">ROUND HISTORY</div>
            <div className="live-auction__history-list">
                {bids.slice().reverse().map((bid, i) => {
                    const bTeam = resolveTeam(bid);
                    const amount = resolveAmount(bid);
                    return (
                        <div key={i} className="live-auction__history-row">
                            <span className="live-auction__history-team-name">
                                {bTeam?.name || 'Base Price'}
                            </span>
                            <span className="font-mono live-auction__history-bid-val">
                                ₹{amount}L
                            </span>
                        </div>
                    );
                })}

                {/* Baseline initial Base Price row if not already in bids */}
                {currentPlayer && !hasBaseBid && bids.length === 0 && (
                    <div className="live-auction__history-row">
                        <span className="live-auction__history-team-name">
                            Base Price
                        </span>
                        <span className="font-mono live-auction__history-bid-val">
                            ₹{currentPlayer.basePrice}L
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

