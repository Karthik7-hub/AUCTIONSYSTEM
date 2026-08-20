import React from 'react';
import { Lock, Play, Gavel, Trophy } from 'lucide-react';
import Button from '@shared/components/Button';
import './TournamentHeader.css';

/**
 * TournamentHeader - Desktop topbar with premium logo brand mark, pill navigation tabs, and launch action
 */
export default function TournamentHeader({
    auctionName,
    navTabs,
    activeTab,
    setActiveTab,
    isCompleted,
    handleEnterLiveAuction
}) {
    return (
        <header className="setup-topbar">
            {/* Left: Premium Tournament Brand Logo Mark */}
            <div className="setup-topbar-left">
                <div className="setup-brand-logo-mark">
                    <div className="setup-brand-logo-icon-wrap">
                        <Gavel className="setup-brand-logo-icon" />
                    </div>
                </div>
                <div className="setup-brand-text-wrap">
                    <h1 className="setup-brand-title">{auctionName || 'Auction System'}</h1>
                    <span className="setup-brand-subtitle">TOURNAMENT</span>
                </div>
            </div>

            {/* Center: Rounded Pill Navigation Tabs */}
            <div className="setup-nav-tabs">
                {navTabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`setup-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                    >
                        <tab.icon className="setup-tab-icon" />
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* Right: Live Console Launch Button */}
            <div className="setup-topbar-right">
                {isCompleted && (
                    <Button
                        variant="secondary"
                        size="sm"
                        disabled
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', opacity: 0.7 }}
                    >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Archived</span>
                    </Button>
                )}

                <Button
                    onClick={handleEnterLiveAuction}
                    variant={isCompleted ? "secondary" : "success"}
                    size="md"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', borderRadius: '9999px', padding: '8px 20px' }}
                >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{isCompleted ? 'View Archive' : 'Live Console'}</span>
                </Button>
            </div>
        </header>
    );
}
