import React from 'react';
import { Play, Check, Copy, Users, UserPlus, Zap } from 'lucide-react';
import Button from '@shared/components/Button';
import './QuickActions.css';

/**
 * QuickActions - Quick launch actions card for auction console & tournament setup shortcuts
 */
export default function QuickActions({ isCompleted, navigate, config, copyInviteLink, copied, setActiveTab }) {
    return (
        <div className="dashboard__card dashboard__quick-actions">
            <div className="dashboard__quick-header">
                <div>
                    <h3 className="dashboard__quick-title">Quick Launch Center</h3>
                    <p className="dashboard__quick-desc">
                        Manage your live auction session or copy tournament access links.
                    </p>
                </div>
                <div className="dashboard__status-pill">
                    <Zap className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} />
                    <span>{isCompleted ? 'Archived' : 'Ready'}</span>
                </div>
            </div>

            <div className="dashboard__quick-group">
                <Button
                    onClick={() => navigate(`/auction/${config.auctionId}/live`)}
                    variant="primary"
                    className="w-full flex justify-center py-3.5 font-bold shadow-lg dashboard__launch-btn"
                >
                    <Play className="w-4 h-4 fill-current mr-2" />
                    Enter Live Auction Console
                </Button>

                <div className="dashboard__quick-grid">
                    <Button
                        onClick={copyInviteLink}
                        variant="secondary"
                        className="w-full justify-center dashboard__action-btn"
                    >
                        {copied ? (
                            <Check className="w-4 h-4 mr-2" style={{ color: 'var(--success)' }} />
                        ) : (
                            <Copy className="w-4 h-4 mr-2" />
                        )}
                        {copied ? 'Link Copied!' : 'Copy Viewer Link'}
                    </Button>
                    <Button
                        onClick={() => setActiveTab('players')}
                        variant="secondary"
                        className="w-full justify-center dashboard__action-btn"
                    >
                        <UserPlus className="w-4 h-4 mr-2" />
                        Add Players
                    </Button>
                    <Button
                        onClick={() => setActiveTab('teams')}
                        variant="secondary"
                        className="w-full justify-center dashboard__action-btn"
                    >
                        <Users className="w-4 h-4 mr-2" />
                        Add Teams
                    </Button>
                </div>
            </div>
        </div>
    );
}
