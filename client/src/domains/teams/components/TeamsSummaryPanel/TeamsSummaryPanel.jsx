import React, { useState, useEffect } from 'react';
import { Users, ArrowRight } from 'lucide-react';
import { PlayerPhoto, DefaultPlayerAvatarIcon, warmPhotoCache } from '@domains/players';
import { getTeamCardTheme } from '@domains/teams';
import useTeamsPanel from './hooks/useTeamsPanel';
import ViewerTeamModal from './components/ViewerTeamModal/ViewerTeamModal';
import './TeamsPanel.css';

const formatLakhs = (value) => {
    const num = Number(value || 0);
    return `${num < 0 ? '-' : ''}₹${Math.abs(num).toLocaleString('en-IN')}L`;
};

export default function TeamsSummaryPanel({ teams, players, squadMap, config }) {
    const [selectedTeam, setSelectedTeam] = useState(null);
    const { calculatedTeams } = useTeamsPanel(teams, players, squadMap);

    useEffect(() => {
        const captainUrls = (Array.isArray(teams) ? teams : [])
            .map((t) => t?.photoUrl)
            .filter(Boolean);
        if (captainUrls.length > 0) {
            warmPhotoCache(captainUrls);
        }
    }, [teams]);

    return (
        <div className="team-grid">
            {calculatedTeams.map((team) => {
                const playerCount = team.squad.length;
                const themeVars = getTeamCardTheme(team.color);

                return (
                    <div
                        key={team._id}
                        onClick={() => setSelectedTeam(team)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedTeam(team);
                            }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-label={`View squad for ${team.name}`}
                        className="team-card"
                        style={themeVars}
                    >
                        {/* Top Hero Banner: Team-colored gradient, diagonal pattern, info on left, captain photo on right */}
                        <div className="team-card__hero">
                            <div className="team-card__hero-info">
                                <h3 className="team-card__title" title={team.name}>
                                    {team.name}
                                </h3>
                                <div className="team-card__player-count">
                                    <Users className="team-card__player-count-icon" aria-hidden="true" />
                                    <span>
                                        {playerCount} {playerCount === 1 ? 'Player' : 'Players'}
                                    </span>
                                </div>
                            </div>

                            <div className="team-card__captain-stage">
                                <PlayerPhoto
                                    photoUrl={team.photoUrl || ''}
                                    playerName={team.name}
                                    variant="team-banner"
                                    allowExpand={false}
                                    className="team-card__captain-photo"
                                    fallback={
                                        <div className="team-card__captain-fallback" aria-hidden="true">
                                            <DefaultPlayerAvatarIcon className="team-card__captain-fallback-icon" />
                                        </div>
                                    }
                                />
                            </div>
                        </div>

                        {/* Middle Purse & Spent Split Row */}
                        <div className="team-card__stats-row">
                            <div className="team-card__stat team-card__stat--purse">
                                <span className="team-card__stat-label">Purse:</span>
                                <span
                                    className={`team-card__stat-value ${
                                        team.remaining < 0
                                            ? 'team-card__stat-value--negative'
                                            : 'team-card__stat-value--purse'
                                    }`}
                                >
                                    {formatLakhs(team.remaining)}
                                </span>
                            </div>

                            <div className="team-card__stat team-card__stat--spent">
                                <span className="team-card__stat-label">Spent:</span>
                                <span className="team-card__stat-value team-card__stat-value--spent">
                                    {formatLakhs(team.spent)}
                                </span>
                            </div>
                        </div>

                        {/* Bottom Action Footer */}
                        <div className="team-card__footer">
                            <span>View Squad</span>
                            <ArrowRight className="team-card__footer-arrow" aria-hidden="true" />
                        </div>
                    </div>
                );
            })}

            {selectedTeam && (
                <ViewerTeamModal
                    team={selectedTeam}
                    squad={squadMap?.get?.(selectedTeam._id) || []}
                    config={config}
                    onClose={() => setSelectedTeam(null)}
                />
            )}
        </div>
    );
}
