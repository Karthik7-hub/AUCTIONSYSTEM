import React, { useMemo } from 'react';
import Badge from '@shared/components/Badge';
import { getContrastColor } from '@domains/teams';
import './SoldView.css';

/**
 * SoldView - Displays chronological list of sold players and acquiring teams
 */
export default function SoldView({ soldPlayers, teams }) {
    const sortedSoldPlayers = useMemo(() => {
        return [...soldPlayers].sort((a, b) => {
            const timeA = a.soldAt ? new Date(a.soldAt).getTime() : (a.updatedAt ? new Date(a.updatedAt).getTime() : 0);
            const timeB = b.soldAt ? new Date(b.soldAt).getTime() : (b.updatedAt ? new Date(b.updatedAt).getTime() : 0);
            return timeB - timeA;
        });
    }, [soldPlayers]);

    if (sortedSoldPlayers.length === 0) {
        return <div className="sidebar__empty-state">No Sold Players</div>;
    }

    return (
        <div className="sidebar__list animate-fade-in">
            {sortedSoldPlayers.map(p => {
                const team = teams.find(t => t._id === p.soldTo);
                const contrastColor = getContrastColor(team?.color);
                return (
                    <div key={p._id} className="sidebar__card sidebar__card--sold">
                        <div className="sidebar__card-row">
                            <div className="sidebar__card-title">{p.name}</div>
                            <span
                                className="sidebar__card-status"
                                style={{ color: contrastColor, backgroundColor: team?.color || 'var(--accent)' }}
                            >
                                {team?.name || 'Sold'}
                            </span>
                        </div>
                        <div className="sidebar__card-sub">
                            <Badge variant="secondary">{p.role}</Badge>
                            <span className="sidebar__card-value" style={{ color: 'var(--success)' }}>
                                ₹{p.soldPrice}L
                            </span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
