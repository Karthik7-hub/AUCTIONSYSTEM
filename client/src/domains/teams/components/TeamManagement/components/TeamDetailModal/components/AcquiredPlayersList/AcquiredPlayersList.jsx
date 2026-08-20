import React from 'react';
import Badge from '@shared/components/Badge';
import './AcquiredPlayersList.css';

/**
 * AcquiredPlayersList - Renders scrollable roster list of bought players for the team
 */
export default function AcquiredPlayersList({ squad, squadListRef }) {
    return (
        <div className="team-edit-modal__squad-section">
            <div className="team-edit-modal__squad-header">
                <span>Acquired Players ({squad.length})</span>
            </div>

            {squad.length === 0 ? (
                <div className="team-edit-modal__empty-squad">
                    <div>No players acquired yet.</div>
                    <div style={{ fontSize: '11px', marginTop: '4px' }}>
                        Winning auction bids will add players to this squad.
                    </div>
                </div>
            ) : (
                <div className="team-edit-modal__squad-list" ref={squadListRef}>
                    {squad.map(p => (
                        <div key={p._id} className="team-edit-modal__player-row">
                            <div className="team-edit-modal__player-left">
                                <div className="team-edit-modal__player-avatar">
                                    {p.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div className="team-edit-modal__player-name">{p.name}</div>
                                    <div className="team-edit-modal__player-role">
                                        {p.role} {p.category ? `• ${p.category}` : ''}
                                    </div>
                                </div>
                            </div>
                            <span className="team-edit-modal__player-price">
                                ₹{p.soldPrice}L
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
