import React, { useState } from 'react';
import { LogOut } from 'lucide-react';
import Button from '@shared/components/Button';
import ConfirmDialog from '@shared/components/ConfirmDialog/ConfirmDialog';
import SidebarTabNav from './components/SidebarTabNav/SidebarTabNav';
import QueueView from './components/QueueView/QueueView';
import UnsoldView from './components/UnsoldView/UnsoldView';
import SoldView from './components/SoldView/SoldView';
import TeamsView from './components/TeamsView/TeamsView';
import './ControlsSidebar.css';

/**
 * ControlsSidebar - Orchestrator for the Auctioneer Controls drawer
 */
export default function ControlsSidebar({
    isSidebarOpen,
    setIsSidebarOpen,
    sidebarTab,
    setSidebarTab,
    queuePlayers,
    categoryOrder,
    groupedQueue,
    setStatusList,
    unsoldPlayers,
    soldPlayers,
    teams,
    isCompleted,
    startPlayer,
    navigate,
    config,
    theme = 'light',
    onRequestExit
}) {
    const [showExitConfirm, setShowExitConfirm] = useState(false);

    const handleExitClick = () => {
        if (typeof onRequestExit === 'function') {
            onRequestExit();
            return;
        }
        setShowExitConfirm(true);
    };

    return (
        <aside className={`sidebar ${isSidebarOpen ? 'sidebar--open' : 'sidebar--closed'}`} aria-label="Auction Controls">
            {/* 1. Header & Tab Navigation */}
            <SidebarTabNav
                sidebarTab={sidebarTab}
                setSidebarTab={setSidebarTab}
                onClose={() => setIsSidebarOpen(false)}
            />

            {/* 2. Sidebar Scrollable Content Area */}
            <div className="sidebar__content">
                {sidebarTab === 'queue' && (
                    <QueueView
                        queuePlayers={queuePlayers}
                        categoryOrder={categoryOrder}
                        groupedQueue={groupedQueue}
                        setStatusList={setStatusList}
                        config={config}
                        startPlayer={startPlayer}
                    />
                )}

                {sidebarTab === 'unsold' && (
                    <UnsoldView
                        unsoldPlayers={unsoldPlayers}
                        startPlayer={startPlayer}
                    />
                )}

                {sidebarTab === 'sold' && (
                    <SoldView
                        soldPlayers={soldPlayers}
                        teams={teams}
                    />
                )}

                {sidebarTab === 'teams' && (
                    <TeamsView
                        teams={teams}
                    />
                )}
            </div>

            {/* 3. Footer Action: Exit Console */}
            <div className="sidebar__footer">
                <Button
                    onClick={handleExitClick}
                    variant="danger"
                    className="sidebar__exit-btn"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Exit Console</span>
                </Button>
            </div>

            {/* Fallback Exit Confirmation Dialog if not handled by parent */}
            {!onRequestExit && (
                <ConfirmDialog
                    isOpen={showExitConfirm}
                    onClose={() => setShowExitConfirm(false)}
                    title="Exit Auction Console"
                    message="Are you sure you want to leave the live console? You can return anytime from the tournament dashboard."
                    confirmText="Exit to Dashboard"
                    cancelText="Stay Here"
                    type="warning"
                    theme={theme}
                    onConfirm={() => {
                        setShowExitConfirm(false);
                        navigate(`/auction/${config?.slug || config?._id || ''}/setup`);
                    }}
                />
            )}
        </aside>
    );
}
