import React from 'react';
import { UserPlus, Check } from 'lucide-react';
import Modal from '@shared/components/Modal';
import Button from '@shared/components/Button';
import Input from '@shared/components/Input';
import './PlayerModal.css';

/**
 * PlayerAddEditModal - Mobile modal for adding or editing a player
 */
export default function PlayerAddEditModal({
    isOpen,
    onClose,
    editingPlayer,
    setEditingPlayer,
    newPlayer,
    setNewPlayer,
    roles,
    categories,
    handleSavePlayer,
    isSaving,
    theme
}) {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={editingPlayer ? "Edit Player" : "Add Player to Pool"}
            maxWidth="28rem"
            theme={theme}
        >
            <div className="players-setup__modal-content">
                {editingPlayer ? (
                    <>
                        <Input 
                            label="Full Name" 
                            value={editingPlayer.name} 
                            onChange={e => setEditingPlayer({ ...editingPlayer, name: e.target.value })} 
                        />
                        <Input 
                            label="Base Bid (₹ Lakhs)" 
                            type="number" 
                            className="font-mono" 
                            value={editingPlayer.basePrice} 
                            onChange={e => setEditingPlayer({ ...editingPlayer, basePrice: Number(e.target.value) })} 
                        />

                        <div className="players-setup__input-group">
                            <label className="players-setup__input-label">Playing Role</label>
                            <select 
                                className="players-setup__input-field" 
                                value={editingPlayer.role} 
                                onChange={e => setEditingPlayer({ ...editingPlayer, role: e.target.value })}
                            >
                                {roles.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                        <div className="players-setup__input-group">
                            <label className="players-setup__input-label">Set / Category</label>
                            <select 
                                className="players-setup__input-field" 
                                value={editingPlayer.category} 
                                onChange={e => setEditingPlayer({ ...editingPlayer, category: e.target.value })}
                            >
                                {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        <Button 
                            onClick={handleSavePlayer} 
                            loading={isSaving}
                            variant="primary" 
                            className="players-setup__submit-btn"
                        >
                            <Check className="w-4 h-4" /> Save Changes
                        </Button>
                    </>
                ) : (
                    <>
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

                        <div className="players-setup__input-group">
                            <label className="players-setup__input-label">Playing Role</label>
                            <select 
                                className="players-setup__input-field" 
                                value={newPlayer.role} 
                                onChange={e => setNewPlayer({ ...newPlayer, role: e.target.value })}
                            >
                                {roles.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                        <div className="players-setup__input-group">
                            <label className="players-setup__input-label">Set / Category</label>
                            <select 
                                className="players-setup__input-field" 
                                value={newPlayer.category} 
                                onChange={e => setNewPlayer({ ...newPlayer, category: e.target.value })}
                            >
                                {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        <Button 
                            onClick={handleSavePlayer} 
                            loading={isSaving} 
                            variant="primary" 
                            className="players-setup__submit-btn"
                        >
                            <UserPlus className="w-4 h-4" /> Add Player
                        </Button>
                    </>
                )}
            </div>
        </Modal>
    );
}
