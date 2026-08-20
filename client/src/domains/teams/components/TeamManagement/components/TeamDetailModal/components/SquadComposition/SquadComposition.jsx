import React from 'react';
import { Users, Wallet, TrendingUp } from 'lucide-react';
import './SquadComposition.css';

/**
 * SquadComposition - Displays roster count, purse remaining, total spent, and role distribution pills
 */
export default function SquadComposition({
    squad,
    selectedTeam,
    realSpent,
    realRemaining,
    roleCounts
}) {
    const playerPct = Math.round((squad.length / 15) * 100) || 0;
    const pursePct = Math.round((realRemaining / (selectedTeam?.budget || 1)) * 100) || 0;
    const spentPct = Math.round((realSpent / (selectedTeam?.budget || 1)) * 100) || 0;

    const uniqueRoles = Object.keys(roleCounts).filter(r => r === r.toUpperCase() && roleCounts[r] > 0);

    return (
        <div className="team-edit-modal__stats-wrapper">
            {/* 3-Column Metrics Grid */}
            <div className="team-edit-modal__stats-grid">
                {/* Players */}
                <div className="team-edit-modal__stats-card">
                    <div className="team-edit-modal__stats-header-row">
                        <Users className="w-3.5 h-3.5 text-accent" />
                        <span className="team-edit-modal__stats-label">Players</span>
                    </div>
                    <div className="team-edit-modal__stats-value">
                        {squad.length} <span className="team-edit-modal__stats-subtext">/ 15</span>
                    </div>
                    <div className="team-edit-modal__progress-bar">
                        <div className="team-edit-modal__progress-fill--players" style={{ width: `${Math.min(100, playerPct)}%` }} />
                    </div>
                </div>

                {/* Purse Left */}
                <div className="team-edit-modal__stats-card">
                    <div className="team-edit-modal__stats-header-row">
                        <Wallet className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} />
                        <span className="team-edit-modal__stats-label">Purse Left</span>
                    </div>
                    <div className="team-edit-modal__stats-value">
                        ₹{realRemaining}L
                    </div>
                    <div className="team-edit-modal__progress-bar">
                        <div className="team-edit-modal__progress-fill--purse" style={{ width: `${Math.min(100, pursePct)}%` }} />
                    </div>
                </div>

                {/* Total Spent */}
                <div className="team-edit-modal__stats-card">
                    <div className="team-edit-modal__stats-header-row">
                        <TrendingUp className="w-3.5 h-3.5" style={{ color: '#f59e0b' }} />
                        <span className="team-edit-modal__stats-label">Spent</span>
                    </div>
                    <div className="team-edit-modal__stats-value">
                        ₹{realSpent}L
                    </div>
                    <div className="team-edit-modal__progress-bar">
                        <div className="team-edit-modal__progress-fill--spent" style={{ width: `${Math.min(100, spentPct)}%` }} />
                    </div>
                </div>
            </div>

            {/* Squad Role Distribution Pills */}
            <div className="team-edit-modal__composition-box">
                <div className="team-edit-modal__composition-header">Role Distribution</div>
                <div className="team-edit-modal__composition-pills">
                    {uniqueRoles.length === 0 ? (
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>No players acquired yet</span>
                    ) : (
                        uniqueRoles.map(role => (
                            <span key={role} className="team-edit-modal__composition-pill">
                                <span>{role.charAt(0) + role.slice(1).toLowerCase()}</span>
                                <span className="team-edit-modal__composition-pill-count">{roleCounts[role]}</span>
                            </span>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
