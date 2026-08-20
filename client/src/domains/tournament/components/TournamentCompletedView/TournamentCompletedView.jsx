import React from 'react';
import { Trophy, ArrowLeft } from 'lucide-react';
import Button from '@shared/components/Button';
import './TournamentCompletedView.css';

export default function TournamentCompletedView({ onBackToDashboard }) {
    return (
        <div className="completed-view-workspace">
            <div className="completed-view-icon-wrapper">
                <Trophy className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="completed-view-title">Tournament Completed</h2>
            <p className="completed-view-desc">
                Auction has officially ended.<br />All players have been processed.<br />This session is now read-only.
            </p>
            <Button onClick={onBackToDashboard} variant="secondary" className="completed-view-btn">
                <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Button>
        </div>
    );
}
