import React from 'react';
import { Wallet, TrendingUp, Users, Clock, ArrowRight, Trash2 } from 'lucide-react';
import { getContrastColor } from '@domains/teams';

/**
 * TeamCard - Interactive team card with 3 circular gauge meters & slot dots
 */
export default function TeamCard({ team, onSelectTeam, onDeleteTeam }) {
    const teamPlayers = team.players || [];
    const pursePercent = Math.max(0, Math.min(100, Math.round(((team.budget - team.spent) / team.budget) * 100))) || 0;
    const spentPercent = Math.max(0, Math.min(100, Math.round((team.spent / team.budget) * 100))) || 0;
    const totalSlots = 15;
    const filledSlots = Math.min(teamPlayers.length, totalSlots);
    const contrastColor = getContrastColor(team.color);
    const isDarkTheme = contrastColor === '#ffffff';
    const subTextColor = isDarkTheme ? 'rgba(255, 255, 255, 0.85)' : 'rgba(0, 0, 0, 0.75)';
    const trackColor = isDarkTheme ? 'rgba(255, 255, 255, 0.25)' : 'rgba(0, 0, 0, 0.15)';
    const badgeBg = isDarkTheme ? 'rgba(255, 255, 255, 0.18)' : 'rgba(0, 0, 0, 0.12)';

    return (
        <div
            onClick={() => onSelectTeam(team)}
            className="teams-setup__card"
            style={{
                backgroundColor: team.color,
                color: contrastColor,
                borderColor: team.color,
                borderWidth: '1px',
                boxShadow: `0 10px 28px ${team.color}45`,
                background: `linear-gradient(135deg, ${team.color} 0%, ${team.color}E6 100%)`
            }}
        >
            {/* Card Header: Avatar + Title + Subtitle Badge */}
            <div className="teams-setup__card-header">
                <div className="teams-setup__card-avatar" style={{ backgroundColor: badgeBg, color: contrastColor }}>
                    {team.logoText || team.name.split(' ').map(n => n[0]).join('').slice(0, 3).toUpperCase()}
                </div>
                <div className="teams-setup__card-details">
                    <h4 className="teams-setup__card-name" style={{ color: contrastColor }}>{team.name}</h4>
                    <div className="teams-setup__card-subrow">
                        <span className="teams-setup__card-role-text" style={{ color: subTextColor }}>Registered Team</span>
                        <span className="teams-setup__card-dot" style={{ color: subTextColor }}>•</span>
                        <span className="teams-setup__card-purse-text" style={{ color: contrastColor }}>
                            ₹{team.budget - team.spent}L Left
                        </span>
                    </div>
                </div>
                {onDeleteTeam && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDeleteTeam(team._id, team.name, teamPlayers.length);
                        }}
                        className="teams-setup__card-delete-btn"
                        style={{ backgroundColor: badgeBg, color: contrastColor }}
                        title={`Delete ${team.name}`}
                        aria-label={`Delete ${team.name}`}
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* 3 Gauges */}
            <div className="teams-setup__stats-row">
                {/* Purse Left */}
                <div className="teams-setup__stats-col">
                    <div className="teams-setup__stats-header">
                        <Wallet className="w-3.5 h-3.5 flex-shrink-0" style={{ color: contrastColor }} />
                        <span className="teams-setup__stats-label" style={{ color: subTextColor }}>Purse Left</span>
                    </div>
                    <div className="font-mono teams-setup__stats-value" style={{ color: contrastColor }}>
                        ₹{team.budget - team.spent}L
                    </div>
                    <span className="teams-setup__stats-max" style={{ color: subTextColor }}>of ₹{team.budget}L</span>

                    <svg viewBox="0 0 70 42" className="teams-setup__stats-gauge">
                        <path d="M 8 36 A 27 27 0 0 1 62 36" fill="none" stroke={trackColor} strokeWidth="5" strokeLinecap="round" />
                        <path d="M 8 36 A 27 27 0 0 1 62 36" fill="none" stroke={contrastColor} strokeWidth="5" strokeLinecap="round" strokeDasharray="84.82" strokeDashoffset={84.82 * (1 - pursePercent / 100)} style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }} />
                        <text x="35" y="34" textAnchor="middle" className="teams-setup__stats-gauge-text" style={{ fill: contrastColor }}>{pursePercent}%</text>
                    </svg>
                </div>

                {/* Spent */}
                <div className="teams-setup__stats-col teams-setup__stats-col--border" style={{ borderColor: trackColor }}>
                    <div className="teams-setup__stats-header">
                        <TrendingUp className="w-3.5 h-3.5 flex-shrink-0" style={{ color: contrastColor }} />
                        <span className="teams-setup__stats-label" style={{ color: subTextColor }}>Amt Spent</span>
                    </div>
                    <div className="font-mono teams-setup__stats-value" style={{ color: contrastColor }}>
                        ₹{team.spent}L
                    </div>
                    <span className="teams-setup__stats-max" style={{ color: subTextColor }}>of ₹{team.budget}L</span>

                    <svg viewBox="0 0 70 42" className="teams-setup__stats-gauge">
                        <path d="M 8 36 A 27 27 0 0 1 62 36" fill="none" stroke={trackColor} strokeWidth="5" strokeLinecap="round" />
                        <path d="M 8 36 A 27 27 0 0 1 62 36" fill="none" stroke={contrastColor} strokeWidth="5" strokeLinecap="round" strokeDasharray="84.82" strokeDashoffset={84.82 * (1 - spentPercent / 100)} style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }} />
                        <text x="35" y="34" textAnchor="middle" className="teams-setup__stats-gauge-text" style={{ fill: contrastColor }}>{spentPercent}%</text>
                    </svg>
                </div>

                {/* Slots */}
                <div className="teams-setup__stats-col teams-setup__stats-col--border" style={{ borderColor: trackColor }}>
                    <div className="teams-setup__stats-header">
                        <Users className="w-3.5 h-3.5 flex-shrink-0" style={{ color: contrastColor }} />
                        <span className="teams-setup__stats-label" style={{ color: subTextColor }}>Squad Size</span>
                    </div>
                    <div className="teams-setup__stats-value" style={{ color: contrastColor }}>
                        {teamPlayers.length}
                    </div>
                    <span className="teams-setup__stats-max" style={{ color: subTextColor }}>of 15 Players</span>

                    <svg viewBox="0 0 70 42" className="teams-setup__stats-gauge">
                        <path d="M 8 36 A 27 27 0 0 1 62 36" fill="none" stroke={trackColor} strokeWidth="5" strokeLinecap="round" />
                        <path d="M 8 36 A 27 27 0 0 1 62 36" fill="none" stroke={contrastColor} strokeWidth="5" strokeLinecap="round" strokeDasharray="84.82" strokeDashoffset={84.82 * (1 - (filledSlots / totalSlots))} style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }} />
                        <text x="35" y="34" textAnchor="middle" className="teams-setup__stats-gauge-text" style={{ fill: contrastColor }}>{Math.round((filledSlots / totalSlots) * 100)}%</text>
                    </svg>
                </div>
            </div>

            {/* Dots */}
            <div className="teams-setup__squad-row">
                <span className="teams-setup__squad-label" style={{ color: subTextColor }}>Slots filled</span>
                <div className="teams-setup__squad-dots">
                    {Array.from({ length: totalSlots }).map((_, i) => (
                        <div
                            key={i}
                            className="teams-setup__squad-dot-item"
                            style={{
                                backgroundColor: i < teamPlayers.length ? contrastColor : trackColor
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Footer Info & View Squad Link */}
            <div className="teams-setup__card-footer" style={{ borderTopColor: trackColor }}>
                <div className="teams-setup__card-footer-left" style={{ color: subTextColor }}>
                    <Clock className="w-4 h-4" style={{ opacity: 0.8 }} />
                    <span>Registered Team</span>
                </div>
                <span className="teams-setup__card-footer-link" style={{ color: contrastColor, fontWeight: '800' }}>
                    View Team <ArrowRight className="w-4 h-4" />
                </span>
            </div>
        </div>
    );
}
