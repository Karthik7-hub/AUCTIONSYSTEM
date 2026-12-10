import React, { useState } from 'react';
import { Trophy, ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '@shared/components/Button';
import Input from '@shared/components/Input';
import { PlayerPhotoInput } from '@domains/players';
import './TeamCreationForm.css';

/**
 * TeamCreationForm - Sidebar form for registering a new team with collapse/expand capability
 */
export default function TeamCreationForm({
    isCompleted,
    newTeam,
    setNewTeam,
    handleCreateTeam,
    isAddingTeam,
    onOpenImport,
    theme
}) {
    const handleSubmit = handleCreateTeam;
    const [isCollapsed, setIsCollapsed] = useState(false);

    if (isCollapsed) {
        return (
            <div className="teams-setup__col-form teams-setup__col-form--collapsed">
                <div className="teams-setup__form-card teams-setup__form-card--collapsed">
                    <button
                        type="button"
                        onClick={() => setIsCollapsed(false)}
                        className="sidebar-toggle-btn sidebar-toggle-btn--expand"
                        title="Expand Create Team Form"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                    <span className="sidebar-collapsed-label">Create Team</span>
                </div>
            </div>
        );
    }

    return (
        <div className="teams-setup__col-form">
            {isCompleted ? (
                <div className="teams-setup__form-card teams-setup__archive-card">
                    <Trophy className="w-10 h-10 text-green-600" />
                    <h3 className="teams-setup__archive-title">Tournament Completed</h3>
                    <p className="teams-setup__archive-text">
                        This tournament has been archived. No further auction operations are available.
                    </p>
                </div>
            ) : (
                <div className="teams-setup__form-card">
                    <div className="teams-setup__form-header">
                        <h3 className="teams-setup__form-title">Create New Team</h3>
                        <button
                            type="button"
                            onClick={() => setIsCollapsed(true)}
                            className="sidebar-toggle-btn"
                            title="Collapse form"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="teams-setup__form">
                        <Input 
                            label="Team Title" 
                            value={newTeam.name} 
                            onChange={e => setNewTeam({ ...newTeam, name: e.target.value })} 
                            placeholder="e.g. Mumbai Giants" 
                        />
                        <Input 
                            label="Logo Initials" 
                            value={newTeam.logoText || ''} 
                            onChange={e => setNewTeam({ ...newTeam, logoText: e.target.value.toUpperCase().slice(0, 3) })} 
                            placeholder="e.g. MI" 
                        />
                        <Input 
                            label="Purse (₹ Lakhs)" 
                            type="number" 
                            className="font-mono" 
                            value={newTeam.budget} 
                            onChange={e => setNewTeam({ ...newTeam, budget: Number(e.target.value) })} 
                        />

                        <div className="teams-setup__input-group">
                            <label className="teams-setup__input-label">Theme Color</label>
                            <div className="teams-setup__color-input-wrapper">
                                <input 
                                    className="teams-setup__input-field-inside" 
                                    type="text" 
                                    value={newTeam.color} 
                                    onChange={e => setNewTeam({ ...newTeam, color: e.target.value })} 
                                    placeholder="#3B82F6"
                                />
                                <div className="teams-setup__color-swatch-inside" style={{ backgroundColor: newTeam.color || '#3B82F6' }}>
                                    <input 
                                        type="color" 
                                        value={newTeam.color || '#3B82F6'} 
                                        onChange={e => setNewTeam({ ...newTeam, color: e.target.value })} 
                                        className="teams-setup__color-picker" 
                                    />
                                </div>
                            </div>
                        </div>

                        <PlayerPhotoInput
                            label="Captain Photo URL (Optional)"
                            value={newTeam.photoUrl || ''}
                            onChange={val => setNewTeam({ ...newTeam, photoUrl: val })}
                            playerName={newTeam.name || 'Captain'}
                        />

                        <Button
                            type="button"
                            onClick={handleSubmit}
                            loading={isAddingTeam}
                            variant="primary"
                            className="w-full mt-4 teams-setup__add-btn"
                        >
                            + Add Team
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
