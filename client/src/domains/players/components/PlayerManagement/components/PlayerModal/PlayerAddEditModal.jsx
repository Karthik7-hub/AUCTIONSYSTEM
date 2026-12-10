import React from 'react';
import { UserPlus, Check } from 'lucide-react';
import Modal from '@shared/components/Modal';
import Button from '@shared/components/Button';
import Input from '@shared/components/Input';
import CustomSelect from '@shared/components/Select/CustomSelect';
import { PlayerPhotoInput } from '@domains/players';
import './PlayerModal.css';

/**
 * PlayerAddEditModal - Modal popup for adding or editing a player on desktop and mobile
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
    const isEdit = Boolean(editingPlayer);
    const target = editingPlayer || newPlayer;
    const updateField = (patch) => {
        if (isEdit) {
            setEditingPlayer({ ...editingPlayer, ...patch });
        } else {
            setNewPlayer({ ...newPlayer, ...patch });
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? "Edit Player" : "Add Player to Pool"}
            maxWidth="28rem"
            theme={theme}
        >
            <div className="players-setup__modal-content">
                <Input 
                    label="Full Name" 
                    value={target.name} 
                    onChange={e => updateField({ name: e.target.value })} 
                    placeholder={isEdit ? undefined : "e.g. Sachin Tendulkar"} 
                />
                <Input 
                    label="Base Bid (₹ Lakhs)" 
                    type="number" 
                    className="font-mono" 
                    value={target.basePrice} 
                    onChange={e => updateField({ basePrice: Number(e.target.value) })} 
                />

                <CustomSelect
                    label="Playing Role"
                    options={roles}
                    value={target.role}
                    onChange={val => updateField({ role: val })}
                />
                <CustomSelect
                    label="Set / Category"
                    options={categories}
                    value={target.category}
                    onChange={val => updateField({ category: val })}
                />

                <PlayerPhotoInput
                    value={target.photoUrl || ''}
                    onChange={val => updateField({ photoUrl: val })}
                    playerName={target.name}
                    showPlaceholderHint={!isEdit}
                />

                <Button 
                    onClick={handleSavePlayer} 
                    loading={isSaving}
                    variant="primary" 
                    className="players-setup__submit-btn"
                >
                    {isEdit ? (
                        <><Check className="w-4 h-4" /> Save Changes</>
                    ) : (
                        <><UserPlus className="w-4 h-4" /> Add Player</>
                    )}
                </Button>
            </div>
        </Modal>
    );
}
