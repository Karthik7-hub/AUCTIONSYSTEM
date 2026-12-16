import React, { useMemo } from 'react';
import { Gavel, X, Check } from 'lucide-react';
import Modal from '@shared/components/Modal';
import { PlayerAvatar } from '@domains/players';
import { getTeamCardTheme } from '@domains/teams';
import { buildBidHistorySummary } from '../../utils/biddingUtils';
import './BidHistoryModal.css';

export default function BidHistoryModal({ historyPlayer, onClose, teamMap }) {
    const summary = useMemo(
        () => buildBidHistorySummary(historyPlayer, teamMap),
        [historyPlayer, teamMap]
    );

    const soldTheme = useMemo(
        () => (summary.isSold ? getTeamCardTheme(summary.winningTeam?.color || '#3B82F6') : {}),
        [summary.isSold, summary.winningTeam?.color]
    );

    if (!historyPlayer) return null;

    const subtitleParts = [historyPlayer.role, historyPlayer.category].filter(Boolean);

    const modalHeader = (
        <div className="history-modal__topbar">
            <div className="history-modal__topbar-left">
                <Gavel className="w-5 h-5 history-modal__topbar-icon" aria-hidden="true" />
                <span className="history-modal__topbar-divider" aria-hidden="true" />
                <h2 className="history-modal__topbar-title">Bidding History</h2>
            </div>
            <button onClick={onClose} className="modal-close-btn" aria-label="Close">
                <X className="w-5 h-5" />
            </button>
        </div>
    );

    return (
        <Modal
            isOpen={!!historyPlayer}
            onClose={onClose}
            title="Bidding History"
            maxWidth="35rem"
            customHeader={modalHeader}
            className="history-modal-container"
        >
            <div className="history-modal">
                {/* Player Header + Cached Rectangular Players-Tab Thumbnail */}
                <div className="history-modal__player-hero">
                    <PlayerAvatar
                        player={historyPlayer}
                        size="history-rect"
                        shape="rect"
                        ring="soft"
                        fallbackMode="silhouette"
                        enablePreview={true}
                    />
                    <div className="history-modal__details">
                        <div className="history-modal__player-name">{historyPlayer.name}</div>
                        {subtitleParts.length > 0 && (
                            <div className="history-modal__player-sub">{subtitleParts.join(' • ')}</div>
                        )}
                    </div>
                </div>

                {/* Dynamic Winning-Team Sold To Banner */}
                {summary.isSold && (
                    <div className="history-modal__sold-banner" style={soldTheme}>
                        <div className="history-modal__sold-inner">
                            <div className="history-modal__sold-team-col">
                                <span className="history-modal__sold-label">SOLD TO</span>
                                <span className="history-modal__sold-team">
                                    {summary.winningTeam?.name || 'Unassigned'}
                                </span>
                            </div>
                            <span className="history-modal__sold-divider" aria-hidden="true" />
                            <div className="history-modal__sold-price-col">
                                <span className="history-modal__final-label">FINAL PRICE</span>
                                <span className="history-modal__final-price font-mono">
                                    ₹{summary.finalPrice}L
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Complete Bid Ledger */}
                <div className="history-modal__section">
                    <h3 className="history-modal__section-title">Bid history</h3>

                    <div className="history-modal__ledger">
                        {summary.winningBid && (
                            <div className="history-modal__win-row">
                                <div className="history-modal__team-col">
                                    <span className="history-modal__win-check" aria-hidden="true">
                                        <Check size={12} strokeWidth={3} />
                                    </span>
                                    <span className="history-modal__win-team-name">
                                        {summary.winningBid.team?.name || 'Sold'}
                                    </span>
                                    <span className="history-modal__win-badge">WINNING BID</span>
                                </div>
                                <span className="history-modal__win-amount font-mono">
                                    ₹{summary.winningBid.amount}L
                                </span>
                            </div>
                        )}

                        {summary.previousBids.length > 0 && (
                            <div className="history-modal__prev-scroll">
                                {summary.previousBids.map((bid, idx) => (
                                    <div key={`${bid.leader || 'team'}-${bid.amount}-${idx}`} className="history-modal__bid-row">
                                        <div className="history-modal__team-col">
                                            <span
                                                className="history-modal__team-dot"
                                                style={{ backgroundColor: bid.team?.color || '#64748b' }}
                                                aria-hidden="true"
                                            />
                                            <span className="history-modal__team-name">
                                                {bid.team?.name || 'Previous Bidder'}
                                            </span>
                                        </div>
                                        <span className="history-modal__bid-value font-mono">
                                            ₹{bid.amount}L
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div
                            className={`history-modal__base-row ${
                                summary.winningBid || summary.previousBids.length > 0
                                    ? 'history-modal__base-row--bordered'
                                    : ''
                            }`.trim()}
                        >
                            <span className="history-modal__base-label">Base price</span>
                            <span className="history-modal__base-value font-mono">
                                ₹{summary.basePrice}L
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
