import React, { useState, useMemo } from 'react';
import { Trophy, ChevronUp, ChevronDown, Users, Target, Activity, Shield, UserCheck } from 'lucide-react';
import Modal from '@shared/components/Modal';
import './ViewerTeamModal.css';

const ROLE_ICONS = {
    'BATSMAN': <Target className="w-4 h-4 text-blue-400" />,
    'BOWLER': <Activity className="w-4 h-4 text-emerald-400" />,
    'ALL ROUNDER': <Shield className="w-4 h-4 text-purple-400" />,
    'WICKET KEEPER': <UserCheck className="w-4 h-4 text-amber-400" />,
    'Batsman': <Target className="w-4 h-4 text-blue-400" />,
    'Bowler': <Activity className="w-4 h-4 text-emerald-400" />,
    'All Rounder': <Shield className="w-4 h-4 text-purple-400" />,
    'Wicket Keeper': <UserCheck className="w-4 h-4 text-amber-400" />,
    'default': <Users className="w-4 h-4 text-slate-400" />
};

const getRoleIcon = (role) => {
    if (!role) return ROLE_ICONS['default'];
    return ROLE_ICONS[role] || ROLE_ICONS[role.toUpperCase()] || ROLE_ICONS['default'];
};

export default function ViewerTeamModal({ team, squad = [], config, onClose }) {
    // Default stats to HIDDEN per user specification for maximum player space
    const [isStatsExpanded, setIsStatsExpanded] = useState(false);

    if (!team) return null;

    const realSpent = useMemo(() => {
        return (squad || []).reduce((total, p) => total + (p.soldPrice || 0), 0);
    }, [squad]);

    const realRemaining = (team.budget || 0) - realSpent;

    // Define configured roles in uppercase
    const configuredRoles = useMemo(() => {
        if (config?.roles?.length) {
            return config.roles.map(r => r.toUpperCase());
        }
        return ['BATSMAN', 'BOWLER', 'ALL ROUNDER', 'WICKET KEEPER'];
    }, [config]);

    // Build role display labels preserving casing
    const roleLabels = useMemo(() => {
        const labels = {};
        configuredRoles.forEach(r => {
            const orig = config?.roles?.find(cr => cr.toUpperCase() === r);
            labels[r] = orig || r.charAt(0) + r.slice(1).toLowerCase();
        });
        return labels;
    }, [configuredRoles, config]);

    const composition = useMemo(() => {
        const counts = {};
        configuredRoles.forEach(r => {
            counts[r] = 0;
        });

        (squad || []).forEach(p => {
            if (p.role) {
                const key = p.role.toUpperCase();
                if (counts[key] === undefined) {
                    counts[key] = 0;
                }
                counts[key]++;
            }
        });
        return counts;
    }, [squad, configuredRoles]);

    return (
        <Modal
            isOpen={true}
            onClose={onClose}
            maxWidth="35rem"
            bannerColor={team.color}
            forceTheme="dark"
            className="viewer-team-modal-container"
            title={
                <div className="team-modal__title-row">
                    <div className="team-modal__title-icon-wrapper">
                        <Trophy className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="team-modal__title">{team.name}</h2>
                        <div className="team-modal__subtitle">Team Overview</div>
                    </div>
                </div>
            }
        >
            <div className="team-modal__content">
                
                {/* Collapsible Top Stats Section (Hidden by default) */}
                {isStatsExpanded && (
                    <div className="team-modal__content animate-fade-in" style={{ padding: 0 }}>
                        {/* Stats Row */}
                        <div className="team-modal__stats-grid">
                            <div className="team-modal__stats-card">
                                <div className="team-modal__stats-label">Players</div>
                                <div className="team-modal__stats-value">{squad.length}</div>
                            </div>
                            <div className="team-modal__stats-card">
                                <div className="team-modal__stats-label">Purse Left</div>
                                <div className="team-modal__stats-value font-mono" style={{ color: realRemaining < 0 ? '#ef4444' : '#10b981' }}>
                                    ₹{realRemaining}L
                                </div>
                            </div>
                            <div className="team-modal__stats-card">
                                <div className="team-modal__stats-label">Spent</div>
                                <div className="team-modal__stats-value font-mono" style={{ color: '#6366f1' }}>
                                    ₹{realSpent}L
                                </div>
                            </div>
                        </div>

                        {/* Composition progress bars */}
                        <div className="team-modal__progress-grid">
                            {Object.entries(composition).map(([role, count]) => {
                                const colorMap = {
                                    'BATSMAN': '#3b82f6',
                                    'BOWLER': '#10b981',
                                    'ALL ROUNDER': '#8b5cf6',
                                    'WICKET KEEPER': '#eab308'
                                };
                                const limitMap = {
                                    'BATSMAN': 8,
                                    'BOWLER': 8,
                                    'ALL ROUNDER': 8,
                                    'WICKET KEEPER': 2
                                };
                                const limit = limitMap[role] || 8;
                                const displayLabel = roleLabels[role] || role;
                                return (
                                    <div key={role} className="team-modal__progress-col">
                                        <div className="team-modal__progress-header">
                                            <span>{displayLabel}</span>
                                            <span>{count} / {limit}</span>
                                        </div>
                                        <div className="team-modal__progress-bar">
                                            <div
                                                className="team-modal__progress-fill"
                                                style={{
                                                    width: `${Math.min(100, (count / limit) * 100)}%`,
                                                    backgroundColor: colorMap[role] || '#64748b'
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Squad List */}
                <div className="team-modal__squad-section">
                    <div className="team-modal__squad-header">
                        <span>Acquired Players ({squad.length})</span>
                        <button 
                            onClick={() => setIsStatsExpanded(!isStatsExpanded)}
                            className="team-modal__toggle-stats-btn"
                        >
                            {isStatsExpanded ? (
                                <>Hide Stats <ChevronUp className="w-3.5 h-3.5" /></>
                            ) : (
                                <>Show Stats <ChevronDown className="w-3.5 h-3.5" /></>
                            )}
                        </button>
                    </div>

                    {squad.length === 0 ? (
                        <div className="team-modal__empty-state">
                            <Users className="w-7 h-7 mb-2 opacity-40 text-slate-400" />
                            <div className="team-modal__empty-title">No players acquired yet.</div>
                            <div className="team-modal__empty-subtitle">Players purchased during the auction will appear here.</div>
                        </div>
                    ) : (
                        <div 
                            className="team-modal__squad-list" 
                            style={{ maxHeight: isStatsExpanded ? 'min(380px, calc(88vh - 360px))' : 'min(680px, calc(88vh - 160px))' }}
                        >
                            {squad.map((p, idx) => (
                                <div key={p._id || idx} className="team-modal__player-card">
                                    <div className="team-modal__player-left">
                                        <div className="team-modal__player-avatar-circle">
                                            {getRoleIcon(p.role)}
                                        </div>
                                        <div className="team-modal__player-details">
                                            <div className="team-modal__player-name">{p.name}</div>
                                            <div className="team-modal__player-meta">{p.role}</div>
                                        </div>
                                    </div>
                                    <div className="team-modal__player-price">
                                        ₹{p.soldPrice || 0}L
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </Modal>
    );
}
