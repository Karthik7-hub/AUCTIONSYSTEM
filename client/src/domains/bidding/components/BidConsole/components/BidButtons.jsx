import React from 'react';
import { Wallet } from 'lucide-react';
import { getContrastColor } from '@domains/teams';

export default function BidButtons({ teams, customBid, liveState, currentPlayer, increment, placeBid, isPending }) {
    return (
        <div className="bid-console__paddles-container">
            <div className="bid-console__paddles-grid">
                {teams.map(team => {
                    const customBidAmount = parseFloat(customBid);
                    const nextBidAmount = (!isNaN(customBidAmount) && customBidAmount > 0)
                        ? customBidAmount
                        : (liveState.leadingTeamId === null ? (currentPlayer?.basePrice || 0) : liveState.currentBid + increment);
                    
                    const canAfford = (team.budget - team.spent) >= nextBidAmount;
                    const isLeader = liveState.leadingTeamId === team._id;
                    const remaining = team.budget - team.spent;
                    const contrastColor = getContrastColor(team.color);
                    const isDarkText = contrastColor === '#000000';

                    return (
                        <button
                            key={team._id}
                            onClick={() => placeBid(team._id)}
                            disabled={!canAfford || isLeader || isPending}
                            className={`bid-console__paddle-btn ${isLeader ? 'bid-console__paddle-btn--leader' : ''} ${isDarkText ? 'bid-console__paddle-btn--dark-text' : ''}`}
                            style={{
                                backgroundColor: team.color || 'var(--accent)',
                                color: contrastColor
                            }}
                        >
                            <div className="bid-console__paddle-team-name" style={{ color: contrastColor }}>
                                {team.name}
                            </div>

                            <div 
                                className="bid-console__paddle-bid-bubble"
                                style={{
                                    backgroundColor: isLeader ? '#22c55e' : (isDarkText ? 'rgba(0, 0, 0, 0.16)' : 'rgba(255, 255, 255, 0.22)'),
                                    color: isLeader ? '#ffffff' : contrastColor
                                }}
                            >
                                {isLeader ? 'HOLDING' : `₹${nextBidAmount}L`}
                            </div>

                            <div className="bid-console__paddle-purse" style={{ color: contrastColor }}>
                                <Wallet className="w-3.5 h-3.5 bid-console__paddle-purse-icon" /> ₹{remaining}L
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
