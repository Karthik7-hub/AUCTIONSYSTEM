import React from 'react';
import { Users } from 'lucide-react';
import { getContrastColor } from '@domains/teams';
import './TeamPurseUtilization.css';

/**
 * TeamPurseUtilization - Center column card showing purse spent progress bars for all teams
 */
export default function TeamPurseUtilization({ teams, onSelectTeam }) {
    return (
        <div className="dashboard__card">
            <div className="dashboard__card-header-row">
                <h3 className="dashboard__title">Team Purse Utilization</h3>
                <span className="dashboard__subtitle-badge">{teams.length} Teams</span>
            </div>
            <div className="dashboard__team-list">
                {teams.map(team => {
                    const percentUsed = Math.min(100, Math.round((team.spent / team.budget) * 100)) || 0;
                    const initials = team.logoText || team.name.split(' ').map(n => n[0]).join('').slice(0, 3).toUpperCase();
                    const contrastColor = getContrastColor(team.color);

                    return (
                        <div 
                            key={team._id} 
                            onClick={() => onSelectTeam(team)} 
                            className="dashboard__team-row"
                        >
                            <div className="dashboard__team-top-row">
                                <div className="dashboard__team-left">
                                    <div
                                        className="dashboard__team-avatar"
                                        style={{ 
                                            backgroundColor: team.color || 'var(--accent)', 
                                            color: contrastColor, 
                                            fontWeight: '800'
                                        }}
                                    >
                                        {initials}
                                    </div>
                                    <span className="dashboard__team-name" title={team.name}>
                                        {team.name}
                                    </span>
                                </div>
                                <span
                                    className="dashboard__team-badge"
                                    style={{ 
                                        backgroundColor: `${team.color || 'var(--accent)'}25`, 
                                        color: 'var(--text-primary)', 
                                        border: `1px solid ${team.color || 'var(--accent)'}60`,
                                        fontWeight: '800'
                                    }}
                                >
                                    {percentUsed}%
                                </span>
                            </div>

                            <div className="dashboard__team-bottom-row">
                                <div className="dashboard__team-progress-track">
                                    <div
                                        className="dashboard__team-progress-bar"
                                        style={{ width: `${percentUsed}%`, backgroundColor: team.color }}
                                    />
                                </div>
                                <div className="dashboard__team-purse-text">
                                    <span>Spent: ₹{team.spent}L</span>
                                    <span>Purse: ₹{team.budget}L</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
                {teams.length === 0 && (
                    <div className="dashboard__recent-empty">
                        <Users className="w-8 h-8 mb-2 opacity-40 text-muted" />
                        <div>No teams registered yet.</div>
                    </div>
                )}
            </div>
        </div>
    );
}
