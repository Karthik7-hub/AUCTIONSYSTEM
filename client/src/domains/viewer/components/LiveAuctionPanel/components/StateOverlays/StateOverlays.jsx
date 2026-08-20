import React from 'react';
import { Pause, Mic2 } from 'lucide-react';
import './StateOverlays.css';

/**
 * PausedOverlay - Displayed when auction state is paused
 */
export function PausedOverlay() {
    return (
        <div className="live-auction__overlay-wrapper">
            <div className="live-auction__paused">
                <Pause className="pause-overlay-icon" style={{ opacity: 0.5 }} />
                <h2 className="live-auction__paused-title">Paused</h2>
            </div>
        </div>
    );
}

/**
 * IdleWaitingOverlay - Displayed when waiting for the auctioneer to start the next lot
 */
export function IdleWaitingOverlay() {
    return (
        <div className="live-auction__overlay-wrapper">
            <div className="live-auction__idle">
                <div className="live-auction__idle-icon">
                    <Mic2 className="w-9 h-9" />
                </div>
                <h2 className="live-auction__idle-title">Waiting for Auctioneer</h2>
                <p className="live-auction__idle-text">
                    The bidding screen will open automatically when the auctioneer activates the next player.
                </p>
            </div>
        </div>
    );
}
