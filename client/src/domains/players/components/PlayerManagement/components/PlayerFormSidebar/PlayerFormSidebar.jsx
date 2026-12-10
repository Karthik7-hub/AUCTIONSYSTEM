import React, { useState } from 'react';
import { UserPlus, ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '@shared/components/Button';
import Input from '@shared/components/Input';
import CustomSelect from '@shared/components/Select/CustomSelect';
import { PlayerPhotoInput } from '@domains/players';
import './PlayerFormSidebar.css';

/**
 * PlayerFormSidebar - Desktop sidebar form for adding players with collapse/expand capability
 */
export default function PlayerFormSidebar({
    isCompleted,
    newPlayer,
    setNewPlayer,
    roles,
    categories,
    handleSavePlayer,
    isSaving
}) {
    const [isCollapsed, setIsCollapsed] = useState(false);

    if (isCollapsed) {
        return (
            <div className="players-setup__sidebar players-setup__sidebar--collapsed desktop-only">
                <div className="players-setup__sidebar-card players-setup__sidebar-card--collapsed">
                    <button
                        type="button"
                        onClick={() => setIsCollapsed(false)}
                        className="sidebar-toggle-btn sidebar-toggle-btn--expand"
                        title="Expand Add Player Form"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                    <span className="sidebar-collapsed-label">Add Player</span>
                </div>
            </div>
        );
    }

    return (
        <div className="players-setup__sidebar desktop-only">
            {isCompleted ? (
                <div className="players-setup__sidebar-card players-setup__archive-card">
                    <svg className="w-10 h-10 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                    </svg>
                    <h3 className="players-setup__archive-title">Tournament Completed</h3>
                    <p className="players-setup__archive-text">
                        This tournament has been completed. Editing has been disabled. Only historical data is available.
                    </p>
                </div>
            ) : (
                <div className="players-setup__sidebar-card">
                    <div className="players-setup__sidebar-header">
                        <h3 className="players-setup__sidebar-title">Add Player to Pool</h3>
                        <button
                            type="button"
                            onClick={() => setIsCollapsed(true)}
                            className="sidebar-toggle-btn"
                            title="Collapse form"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="players-setup__form">
                        <Input 
                            label="Full Name" 
                            value={newPlayer.name} 
                            onChange={e => setNewPlayer({ ...newPlayer, name: e.target.value })} 
                            placeholder="e.g. Sachin Tendulkar" 
                        />
                        <Input 
                            label="Base Bid (₹ Lakhs)" 
                            type="number" 
                            className="font-mono" 
                            value={newPlayer.basePrice} 
                            onChange={e => setNewPlayer({ ...newPlayer, basePrice: Number(e.target.value) })} 
                        />

                        <CustomSelect
                            label="Playing Role"
                            options={roles}
                            value={newPlayer.role}
                            onChange={val => setNewPlayer({ ...newPlayer, role: val })}
                        />
                        <CustomSelect
                            label="Set / Category"
                            options={categories}
                            value={newPlayer.category}
                            onChange={val => setNewPlayer({ ...newPlayer, category: val })}
                        />
                        <PlayerPhotoInput
                            value={newPlayer.photoUrl || ''}
                            onChange={val => setNewPlayer({ ...newPlayer, photoUrl: val })}
                            playerName={newPlayer.name}
                            showPlaceholderHint={true}
                        />

                        <Button onClick={handleSavePlayer} loading={isSaving} variant="primary" className="players-setup__submit-btn">
                            <UserPlus className="w-4 h-4" /> Add Player
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
