import React from 'react';
import { Trash2 } from 'lucide-react';
import Button from '@shared/components/Button';
import Input from '@shared/components/Input';
import { PlayerPhotoInput } from '@domains/players';

/**
 * TeamEditForm - Form for editing team details (name, logoText, purse, color, captain photoUrl)
 */
export default function TeamEditForm({
    editTeamData,
    setEditTeamData,
    handleSaveTeamEdit,
    onCancel,
    onDelete
}) {
    return (
        <div className="teams-setup__form team-edit-modal__edit-form">
            <Input 
                label="Team Name" 
                value={editTeamData.name} 
                onChange={e => setEditTeamData({ ...editTeamData, name: e.target.value })} 
            />
            <Input 
                label="Logo Initials" 
                value={editTeamData.logoText || ''} 
                onChange={e => setEditTeamData({ ...editTeamData, logoText: e.target.value.toUpperCase().slice(0, 3) })} 
                placeholder="e.g. MI" 
            />
            <Input 
                label="Purse (₹ Lakhs)" 
                type="number" 
                value={editTeamData.budget} 
                onChange={e => setEditTeamData({ ...editTeamData, budget: Number(e.target.value) })} 
            />
            <div className="teams-setup__input-group">
                <label className="teams-setup__input-label">Theme Color</label>
                <div className="teams-setup__color-input-wrapper">
                    <input 
                        className="teams-setup__input-field-inside" 
                        type="text" 
                        value={editTeamData.color || '#3B82F6'} 
                        onChange={e => setEditTeamData({ ...editTeamData, color: e.target.value })} 
                    />
                    <div className="teams-setup__color-swatch-inside" style={{ backgroundColor: editTeamData.color || '#3B82F6' }}>
                        <input 
                            type="color" 
                            value={editTeamData.color || '#3B82F6'} 
                            onChange={e => setEditTeamData({ ...editTeamData, color: e.target.value })} 
                            className="teams-setup__color-picker" 
                        />
                    </div>
                </div>
            </div>

            <PlayerPhotoInput
                label="Captain Photo URL (Optional)"
                value={editTeamData.photoUrl || ''}
                onChange={val => setEditTeamData({ ...editTeamData, photoUrl: val })}
                playerName={editTeamData.name || 'Captain'}
            />
            
            <div className="team-edit-modal__form-actions">
                {onDelete && (
                    <Button onClick={onDelete} variant="danger" style={{ marginRight: 'auto' }}>
                        <Trash2 className="w-4 h-4" /> Delete Team
                    </Button>
                )}
                <Button onClick={onCancel} variant="secondary">Cancel</Button>
                <Button onClick={handleSaveTeamEdit} variant="primary">Save Changes</Button>
            </div>
        </div>
    );
}
