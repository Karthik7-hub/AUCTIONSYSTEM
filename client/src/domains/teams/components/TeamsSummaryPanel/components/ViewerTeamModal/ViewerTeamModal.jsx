import React, { useState, useMemo } from 'react';
import { Trophy, X, ChevronUp, ChevronDown, Users, Target, Activity, Shield, UserCheck } from 'lucide-react';
import Modal from '@shared/components/Modal';
import { PlayerAvatar, PlayerPhoto, isBase64ImageUrl } from '@domains/players';
import { getTeamCardTheme } from '../../../../utils/teamUtils';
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
    // Default stats to HIDDEN for maximum player space
    const [isStatsExpanded, setIsStatsExpanded] = useState(false);

    const realSpent = useMemo(() => {
        return (squad || []).reduce((total, p) => total + (p.soldPrice || 0), 0);
    }, [squad]);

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

    if (!team) return null;

    const realRemaining = (team.budget || 0) - realSpent;
    const headerThemeVars = getTeamCardTheme(team.color);
    const hasCaptainPhoto = Boolean(team.photoUrl && !isBase64ImageUrl(team.photoUrl));

    const midPoint = Math.ceil((squad || []).length / 2);
    const leftSquad = (squad || []).slice(0, midPoint);
    const rightSquad = (squad || []).slice(midPoint);

    const renderPlayerRow = (p, idx) => (
        <div key={p._id || idx} className="team-modal__player-row">
            <div className="team-modal__player-left">
                <PlayerAvatar
                    player={p}
                    size="modal"
                    ring="subtle"
                    fallbackMode="role-icon"
                    fallbackIcon={getRoleIcon(p.role)}
                    enablePreview={true}
                />
                <div className="team-modal__player-details">
                    <div className="team-modal__player-name">{p.name}</div>
                    <div className="team-modal__player-meta">{p.role}</div>
                </div>
            </div>
            <div className="team-modal__player-price">
                ₹{p.soldPrice || 0}L
            </div>
        </div>
    );

    const customHeader = (
        <div className="team-modal__hero-header" style={headerThemeVars}>
            <div className="team-modal__hero-left">
                <div className="team-modal__title-icon-wrapper">
                    <Trophy className="team-modal__trophy-icon" />
                </div>
                <div className="team-modal__hero-divider" aria-hidden="true" />
                <div className="team-modal__hero-title-group">
                    <div className="team-modal__subtitle">Team Overview</div>
                    <h2 className="team-modal__title" title={team.name}>{team.name}</h2>
                </div>
            </div>

            <div className="team-modal__hero-right">
                {hasCaptainPhoto && (
                    <div className="team-modal__captain-stage" aria-hidden="true">
                        <PlayerPhoto
                            photoUrl={team.photoUrl || ''}
                            playerName={team.name}
                            variant="team-modal"
                            allowExpand={false}
                            className="team-modal__captain-photo"
                            fallback={null}
                        />
                    </div>
                )}
                <button
                    type="button"
                    onClick={onClose}
                    className="modal-close-btn team-modal__close-btn"
                    aria-label="Close"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
        </div>
    );

    return (
        <Modal
            isOpen={true}
            onClose={onClose}
            maxWidth="66rem"
            customHeader={customHeader}
            theme="dark"
            className="viewer-team-modal-container"
            overlayClassName="viewer-team-modal-overlay"
        >
            <div className="team-modal__layout">
                {/* Sticky Squad Controls & Optional Expandable Stats */}
                <div className="team-modal__controls-bar">
                    <div className="team-modal__squad-header">
                        <span>Acquired Players ({squad.length})</span>
                        <button
                            type="button"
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

                    {isStatsExpanded && (
                        <div className="team-modal__stats-panel animate-fade-in">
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
                </div>

                {/* Scrollable Squad Rows Area (2 Equal Columns on Desktop, 1 Column on Mobile) */}
                <div className="team-modal__squad-scroll">
                    {squad.length === 0 ? (
                        <div className="team-modal__empty-state">
                            <Users className="w-7 h-7 mb-2 opacity-40 text-slate-400" />
                            <div className="team-modal__empty-title">No players acquired yet.</div>
                            <div className="team-modal__empty-subtitle">Players purchased during the auction will appear here.</div>
                        </div>
                    ) : (
                        <div className={`team-modal__columns ${rightSquad.length === 0 ? 'team-modal__columns--single' : ''}`}>
                            <div className={`team-modal__col team-modal__col--left ${rightSquad.length > 0 ? 'team-modal__col--has-next' : ''}`}>
                                {leftSquad.map((p, idx) => renderPlayerRow(p, idx))}
                            </div>
                            {rightSquad.length > 0 && (
                                <div className="team-modal__col team-modal__col--right">
                                    {rightSquad.map((p, idx) => renderPlayerRow(p, midPoint + idx))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    );
}
