import React from 'react';
import { PlayerSilhouette, PlayerPhoto } from '@domains/players';
import './PlayerHeroCard.css';

/**
 * PlayerHeroCard - Displays prominent player name, role, set badge, silhouette watermark, optional photo, and base price
 */
export default function PlayerHeroCard({ currentPlayer }) {
    if (!currentPlayer) return null;

    return (
        <div className="live-auction__card-container">
            <div className="live-auction__card-silhouette-bg">
                <PlayerSilhouette role={currentPlayer.role} />
            </div>

            <div className="live-auction__card-main">
                <div className="live-auction__card-info">
                    <div className="live-auction__card-top-content">
                        <span className="live-auction__category-badge">
                            {currentPlayer.category}
                        </span>
                        <h1 className="live-auction__player-title">
                            {currentPlayer.name}
                        </h1>
                        <div className="live-auction__role-subtitle">
                            {currentPlayer.role}
                        </div>
                    </div>

                    <div className="live-auction__base-row">
                        <div className="live-auction__base-label">BASE PRICE</div>
                        <div className="font-mono live-auction__base-val">₹{currentPlayer.basePrice}L</div>
                    </div>
                </div>

                <PlayerPhoto player={currentPlayer} variant="desktop" />
            </div>
        </div>
    );
}

