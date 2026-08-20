import React from 'react';
import { Clock } from 'lucide-react';
import { getContrastColor } from '@domains/teams';
import './RecentActivityCard.css';

/**
 * RecentActivityCard - Right column card showing live/recent player sales stream
 */
export default function RecentActivityCard({ recentSoldPlayers, teams }) {
    return (
        <div className="dashboard__card">
            <div className="dashboard__card-header-row">
                <h3 className="dashboard__title">Recent Activity</h3>
                <span className="dashboard__subtitle-badge">{recentSoldPlayers.length} Sold</span>
            </div>
            {recentSoldPlayers.length === 0 ? (
                <div className="dashboard__recent-empty">
                    <Clock className="w-8 h-8 mb-2 opacity-40 text-muted" />
                    <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>No recent sales</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'center' }}>
                        Player purchases made in live console will stream here.
                    </div>
                </div>
            ) : (
                <div className="dashboard__recent-list">
                    {recentSoldPlayers.map(p => {
                        const team = teams.find(t => t._id === p.soldTo);
                        const contrastColor = getContrastColor(team?.color);
                        return (
                            <div key={p._id} className="dashboard__recent-row">
                                <div className="dashboard__recent-top">
                                    <div className="dashboard__recent-left">
                                        <div
                                            className="dashboard__recent-avatar"
                                            style={{ 
                                                backgroundColor: team?.color || 'var(--accent)', 
                                                color: contrastColor,
                                                fontWeight: '800'
                                            }}
                                        >
                                            {p.name.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="dashboard__recent-player-name" title={p.name}>
                                            {p.name}
                                        </span>
                                    </div>
                                    <span className="font-mono dashboard__recent-price">₹{p.soldPrice}L</span>
                                </div>
                                <div className="dashboard__recent-bottom">
                                    <span className="dashboard__recent-player-role">
                                        {p.role} • {p.category || 'Set 1'}
                                    </span>
                                    <span
                                        className="dashboard__recent-badge"
                                        style={{ color: contrastColor, backgroundColor: team?.color || 'var(--accent)' }}
                                    >
                                        {team?.name || 'Sold'}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
