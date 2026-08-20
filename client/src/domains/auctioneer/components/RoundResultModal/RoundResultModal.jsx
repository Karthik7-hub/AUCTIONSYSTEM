import React from 'react';
import { Trophy, AlertCircle, RefreshCcw } from 'lucide-react';
import Modal from '@shared/components/Modal';
import Button from '@shared/components/Button';
import './RoundResultModal.css';

export default function RoundResultModal({
    isOpen,
    status,
    currentPlayer,
    leadingTeam,
    currentBid,
    onNextPlayer,
    theme
}) {
    if (!isOpen || !currentPlayer) return null;

    const isSold = status === 'SOLD';

    return (
        <Modal
            isOpen={isOpen}
            onClose={onNextPlayer}
            maxWidth="28rem"
            theme={theme}
            title={isSold ? "Player Sold!" : "Player Passed"}
            footer={
                <Button
                    onClick={onNextPlayer}
                    variant="primary"
                    className="btn-w-full btn-lg result-modal-next-btn"
                >
                    <RefreshCcw className="w-5 h-5" /> Next Player
                </Button>
            }
        >
            <div className="result-modal-body">
                {isSold ? (
                    <>
                        <div className="result-modal-icon-sold">
                            <Trophy className="w-8 h-8 text-success animate-bounce" />
                        </div>
                        <h2 className="result-modal-title">{currentPlayer.name} Sold!</h2>
                        <div className="result-modal-buyer-box">
                            <div className="result-modal-buyer-label">Buyer</div>
                            <div className="result-modal-buyer-name">{leadingTeam?.name}</div>
                            <div className="result-modal-buyer-price">₹{currentBid}L</div>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="result-modal-icon-unsold">
                            <AlertCircle className="w-8 h-8 text-danger" />
                        </div>
                        <h2 className="result-modal-title">Unsold</h2>
                        <p className="result-modal-unsold-desc">Player passed to next round.</p>
                    </>
                )}
            </div>
        </Modal>
    );
}
