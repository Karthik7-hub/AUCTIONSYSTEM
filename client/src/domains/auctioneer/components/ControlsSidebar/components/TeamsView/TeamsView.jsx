import React from 'react';
import './TeamsView.css';

/**
 * TeamsView - Displays franchise standings, remaining budgets, and roster slot usage
 */
export default function TeamsView({ teams }) {
    if (teams.length === 0) {
        return <div className="sidebar__empty-state">No Teams Registered</div>;
    }

    return (
        <div className="sidebar__list animate-fade-in">
            {teams.map(team => {
                const remaining = team.budget - team.spent;
                const teamColor = team.color || '#3b82f6';
                const avatarBg = teamColor;

                return (
                    <div
                        key={team._id}
                        className="sidebar__team-card"
                        style={{
                            backgroundColor: `${teamColor}12`,
                            borderColor: `${teamColor}35`
                        }}
                    >
                        <div className="sidebar__team-header">
                            <div className="sidebar__team-title">
                                <span
                                    className="sidebar__team-avatar"
                                    style={{ backgroundColor: avatarBg }}
                                >
                                    {team.logoText || team.name.slice(0, 2).toUpperCase()}
                                </span>
                                <span className="sidebar__team-name">{team.name}</span>
                            </div>
                            <div className="sidebar__team-purse-container">
                                <span className="sidebar__team-purse-label">Purse Left</span>
                                <span className="sidebar__team-purse-val">
                                    ₹{remaining}L
                                </span>
                            </div>
                        </div>
                        <div className="sidebar__team-stats">
                            <span>Squad: <strong>{team.players?.length || 0} / 15</strong></span>
                            <span>Spent: <strong>₹{team.spent || 0}L</strong></span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
