import React from 'react';
import TeamCard from './TeamCard';
import './TeamCardGrid.css';

/**
 * TeamCardGrid - Renders registered teams grid with responsive column layout & empty state
 */
export default function TeamCardGrid({
    teams,
    onSelectTeam,
    onDeleteTeam,
    isCompleted
}) {
    return (
        <div className="teams-setup__col-grid">
            <div className="teams-setup__list-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h3 className="teams-setup__list-title" style={{ margin: 0 }}>
                        Registered Teams ({teams.length})
                    </h3>
                </div>

                <div className="teams-setup__grid">
                    {teams.map(team => (
                        <TeamCard 
                            key={team._id} 
                            team={team} 
                            onSelectTeam={onSelectTeam} 
                            onDeleteTeam={!isCompleted ? onDeleteTeam : undefined}
                        />
                    ))}

                    {teams.length === 0 && (
                        <div className="empty-table-state" style={{ width: '100%', gridColumn: '1/-1' }}>
                            <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>No Teams Added Yet</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Use the form on the left to add your first team.</div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
