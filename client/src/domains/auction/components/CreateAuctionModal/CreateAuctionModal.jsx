import React from 'react';
import { Zap } from 'lucide-react';
import Modal from '@shared/components/Modal';
import Button from '@shared/components/Button';
import Input from '@shared/components/Input';

export default function CreateAuctionModal({
    isOpen,
    onClose,
    newAuction,
    setNewAuction,
    onCreate
}) {
    if (!isOpen) return null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Create Tournament"
            headerGlowIcon={Zap}
            maxWidth="42rem"
            footer={
                <>
                    <Button onClick={onClose} variant="secondary">Cancel</Button>
                    <Button onClick={onCreate} variant="primary">Deploy</Button>
                </>
            }
        >
            <div className="form-layout">
                <div className="form-row form-row-2">
                    <Input
                        label="Tournament Name"
                        value={newAuction.name}
                        onChange={e => setNewAuction({ ...newAuction, name: e.target.value })}
                        placeholder="e.g. SPL Season 5"
                    />
                    <Input
                        label="Host Password"
                        className="font-mono"
                        value={newAuction.accessCode}
                        onChange={e => setNewAuction({ ...newAuction, accessCode: e.target.value })}
                        placeholder="Secret123"
                    />
                </div>
                <div className="input-group">
                    <label className="input-label">Categories (Comma Separated)</label>
                    <textarea
                        className="input-field"
                        value={newAuction.categories}
                        onChange={e => setNewAuction({ ...newAuction, categories: e.target.value })}
                        placeholder="e.g. Marquee, Set 1, Set 2, Set 3, Set 4"
                    />
                </div>
                <div className="input-group">
                    <label className="input-label">Roles (Comma Separated)</label>
                    <textarea
                        className="input-field"
                        value={newAuction.roles}
                        onChange={e => setNewAuction({ ...newAuction, roles: e.target.value })}
                        placeholder="e.g. Batsman, Bowler, All Rounder, Wicket Keeper"
                    />
                </div>
                <div className="input-group">
                    <div className="toggle-group">
                        <div className="toggle-control">
                            <input
                                type="checkbox"
                                id="create_strict_random"
                                className="toggle-checkbox"
                                checked={newAuction.isStrictRandom || false}
                                onChange={e => setNewAuction({ ...newAuction, isStrictRandom: e.target.checked })}
                            />
                            <label htmlFor="create_strict_random" className="toggle-switch"></label>
                        </div>
                        <label htmlFor="create_strict_random" className="toggle-label">
                            Strict Random Picking (Auctioneer cannot pick specific players in live queue)
                        </label>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
