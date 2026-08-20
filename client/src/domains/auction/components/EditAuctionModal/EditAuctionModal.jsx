import React from 'react';
import { Edit2, Save } from 'lucide-react';
import Modal from '@shared/components/Modal';
import Button from '@shared/components/Button';
import Input from '@shared/components/Input';

export default function EditAuctionModal({
    editingAuction,
    setEditingAuction,
    onClose,
    onUpdate
}) {
    if (!editingAuction) return null;

    return (
        <Modal
            isOpen={!!editingAuction}
            onClose={onClose}
            title="Edit Tournament"
            headerGlowIcon={Edit2}
            maxWidth="42rem"
            footer={
                <>
                    <Button onClick={onClose} variant="secondary">Cancel</Button>
                    <Button onClick={onUpdate} variant="primary">
                        <Save className="w-4 h-4" /> Save Changes
                    </Button>
                </>
            }
        >
            <div className="form-layout">
                <div className="form-row form-row-2">
                    <Input
                        label="Tournament Name"
                        value={editingAuction.name}
                        onChange={e => setEditingAuction({ ...editingAuction, name: e.target.value })}
                    />
                    <Input
                        label="Reset Host Password"
                        placeholder="Enter new password (optional)"
                        className="font-mono"
                        value={editingAuction.newAccessCode || ''}
                        onChange={e => setEditingAuction({ ...editingAuction, newAccessCode: e.target.value })}
                    />
                </div>
                <div className="input-group">
                    <label className="input-label">Status</label>
                    <div className="super-edit-modal-btn-row" style={{ display: 'flex', gap: '8px' }}>
                        <Button
                            onClick={() => setEditingAuction({ ...editingAuction, status: 'draft', isActive: true })}
                            variant={(editingAuction.status === 'draft' || (!editingAuction.status && editingAuction.isActive)) ? 'info' : 'secondary'}
                            style={(editingAuction.status === 'draft') ? { backgroundColor: 'var(--blue-600)', color: '#ffffff' } : null}
                        >
                            Draft
                        </Button>
                        <Button
                            onClick={() => setEditingAuction({ ...editingAuction, status: 'live', isActive: true })}
                            variant={(editingAuction.status === 'live') ? 'success' : 'secondary'}
                        >
                            Live
                        </Button>
                        <Button
                            onClick={() => setEditingAuction({ ...editingAuction, status: 'completed', isActive: false })}
                            variant={(editingAuction.status === 'completed' || (!editingAuction.status && !editingAuction.isActive)) ? 'danger' : 'secondary'}
                        >
                            Completed
                        </Button>
                    </div>
                </div>
                <div className="input-group">
                    <label className="input-label">Categories (Comma Separated)</label>
                    <textarea
                        className="input-field"
                        value={Array.isArray(editingAuction.categories) ? editingAuction.categories.join(', ') : editingAuction.categories}
                        onChange={e => setEditingAuction({ ...editingAuction, categories: e.target.value })}
                    />
                </div>
                <div className="input-group">
                    <label className="input-label">Roles (Comma Separated)</label>
                    <textarea
                        className="input-field"
                        value={Array.isArray(editingAuction.roles) ? editingAuction.roles.join(', ') : editingAuction.roles}
                        onChange={e => setEditingAuction({ ...editingAuction, roles: e.target.value })}
                    />
                </div>
                <div className="input-group">
                    <div className="toggle-group">
                        <div className="toggle-control">
                            <input
                                type="checkbox"
                                id="edit_strict_random"
                                className="toggle-checkbox"
                                checked={editingAuction.isStrictRandom || false}
                                onChange={e => setEditingAuction({ ...editingAuction, isStrictRandom: e.target.checked })}
                            />
                            <label htmlFor="edit_strict_random" className="toggle-switch"></label>
                        </div>
                        <label htmlFor="edit_strict_random" className="toggle-label">
                            Strict Random Picking (Auctioneer cannot pick specific players in live queue)
                        </label>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
