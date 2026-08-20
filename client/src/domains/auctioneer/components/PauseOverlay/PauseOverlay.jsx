import React from 'react';
import { Pause, PlayCircle } from 'lucide-react';
import Button from '@shared/components/Button';
import './PauseOverlay.css';

export default function PauseOverlay({ isPaused, onResume }) {
    if (!isPaused) return null;

    return (
        <div className="pause-overlay animate-fade-in">
            <Pause className="pause-overlay-icon" />
            <h2>AUCTION PAUSED</h2>
            <Button onClick={onResume} variant="secondary" className="pause-overlay-btn">
                <PlayCircle className="w-5 h-5" /> Resume Auction
            </Button>
        </div>
    );
}
