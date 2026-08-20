import React from 'react';
import Badge from '@shared/components/Badge';
import './UnsoldView.css';

/**
 * UnsoldView - Displays passed/unsold players that can be reintroduced to the auction
 */
export default function UnsoldView({ unsoldPlayers, startPlayer }) {
    if (unsoldPlayers.length === 0) {
        return <div className="sidebar__empty-state">No Unsold Players</div>;
    }

    return (
        <div className="sidebar__list animate-fade-in">
            {unsoldPlayers.map(p => (
                <div
                    key={p._id}
                    onClick={() => startPlayer(p)}
                    className="sidebar__card sidebar__card--clickable sidebar__card--unsold"
                >
                    <div className="sidebar__card-row">
                        <div className="sidebar__card-title">{p.name}</div>
                        <span className="sidebar__card-status" style={{ color: 'var(--danger)', backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
                            Re-Auction
                        </span>
                    </div>
                    <div className="sidebar__card-sub">
                        <Badge variant="secondary">{p.role}</Badge>
                        <span className="sidebar__card-value">₹{p.basePrice}L</span>
                    </div>
                </div>
            ))}
        </div>
    );
}
