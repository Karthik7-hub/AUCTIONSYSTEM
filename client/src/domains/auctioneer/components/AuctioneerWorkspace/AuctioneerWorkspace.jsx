import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Button from '@shared/components/Button';
import ConfirmDialog from '@shared/components/ConfirmDialog';
import AlertDialog from '@shared/components/AlertDialog';
import useDialogs from '@shared/hooks/useDialogs';

import { CurrentPlayerCard } from '@domains/players';
import { BidConsole } from '@domains/bidding';
import { TournamentCompletedView } from '@domains/tournament';

import ControlsSidebar from '../ControlsSidebar/ControlsSidebar';
import IdleDashboard from '../IdleDashboard/IdleDashboard';
import PauseOverlay from '../PauseOverlay/PauseOverlay';
import RoundResultModal from '../RoundResultModal/RoundResultModal';

import useAuctioneerQueue from '../../hooks/useAuctioneerQueue';
import useAuctioneerSocketActions from '../../hooks/useAuctioneerSocketActions';
import { localStore, STORAGE_KEYS } from '@services/storage';
import './AuctioneerWorkspace.css';

export default function AuctioneerWorkspace({ data, socket, liveState, auctionId, config }) {
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [sidebarTab, setSidebarTab] = useState('queue');
    const [theme, setTheme] = useState(() => localStore.get(STORAGE_KEYS.THEME, 'light'));

    const {
        confirmDialog,
        alertDialog,
        showConfirm,
        showAlert,
        closeConfirm,
        closeAlert
    } = useDialogs();

    const {
        currentPlayer,
        soldPlayers,
        unsoldPlayers,
        queuePlayers,
        groupedQueue,
        categoryOrder,
        setStatusList
    } = useAuctioneerQueue(data, liveState, config);

    const {
        isPending,
        startPlayer,
        drawNextRandomPlayer,
        sellPlayer,
        unsellPlayer,
        resetRound,
        togglePause,
        undoBid,
        placeBid
    } = useAuctioneerSocketActions({
        socket,
        auctionId,
        data,
        liveState,
        currentPlayer,
        setStatusList,
        setIsSidebarOpen,
        showConfirm,
        showAlert
    });

    const isCompleted = config?.status === 'completed' || config?.isActive === false;
    const isRoundOver = (liveState?.status === 'SOLD' || liveState?.status === 'UNSOLD') && !!currentPlayer;
    const leadingTeam = data.teams.find(t => t._id === liveState?.leadingTeamId);

    return (
        <div className={`admin-live-page ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}>
            {/* PAUSE OVERLAY */}
            <PauseOverlay
                isPaused={liveState?.status === 'PAUSED'}
                onResume={togglePause}
            />

            {/* SIDEBAR BACKDROP */}
            {isSidebarOpen && (
                <div className="sidebar-backdrop" onClick={() => setIsSidebarOpen(false)} />
            )}

            {/* FLOATING MENU TOGGLE */}
            {!isSidebarOpen && (
                <div className="admin-live-page__menu-toggle animate-fade-in">
                    <Button
                        onClick={() => setIsSidebarOpen(true)}
                        className="btn-icon"
                        variant="secondary"
                        title="Open Controls Menu"
                    >
                        <Menu className="w-5 h-5" />
                    </Button>
                </div>
            )}

            {/* 1. SIDEBAR */}
            <ControlsSidebar
                isSidebarOpen={isSidebarOpen}
                setIsSidebarOpen={setIsSidebarOpen}
                sidebarTab={sidebarTab}
                setSidebarTab={setSidebarTab}
                queuePlayers={queuePlayers}
                categoryOrder={categoryOrder}
                groupedQueue={groupedQueue}
                setStatusList={setStatusList}
                unsoldPlayers={unsoldPlayers}
                soldPlayers={soldPlayers}
                teams={data.teams}
                isCompleted={isCompleted}
                startPlayer={startPlayer}
                navigate={navigate}
                config={config}
            />

            {/* 2. MAIN CONTENT AREA */}
            <main className="admin-live-page__main-content">
                {isCompleted ? (
                    <TournamentCompletedView
                        onBackToDashboard={() => navigate(`/auction/${config?.slug || auctionId}/setup`)}
                    />
                ) : (
                    <>
                        {/* IDLE SCREEN (Mission Control Dashboard) */}
                        {!currentPlayer && (
                            <IdleDashboard
                                data={data}
                                soldPlayers={soldPlayers}
                                unsoldPlayers={unsoldPlayers}
                                queuePlayers={queuePlayers}
                                setStatusList={setStatusList}
                                drawNextRandomPlayer={drawNextRandomPlayer}
                                startPlayer={startPlayer}
                            />
                        )}

                        {/* ACTIVE AUCTION SCREEN */}
                        {currentPlayer && (
                            <div className="live-console-workspace">
                                <CurrentPlayerCard
                                    currentPlayer={currentPlayer}
                                    liveState={liveState}
                                    teams={data.teams}
                                />
                                {!isRoundOver && (
                                    <BidConsole
                                        teams={data.teams}
                                        liveState={liveState}
                                        currentPlayer={currentPlayer}
                                        placeBid={placeBid}
                                        undoBid={undoBid}
                                        sellPlayer={sellPlayer}
                                        unsellPlayer={unsellPlayer}
                                        isPending={isPending}
                                        showAlert={showAlert}
                                    />
                                )}
                            </div>
                        )}

                        {/* ROUND RESULT MODAL (Fixed prop signature & theme) */}
                        {isRoundOver && (
                            <RoundResultModal
                                isOpen={isRoundOver}
                                status={liveState?.status}
                                currentPlayer={currentPlayer}
                                leadingTeam={leadingTeam}
                                currentBid={liveState?.currentBid}
                                onNextPlayer={resetRound}
                                theme={theme}
                            />
                        )}
                    </>
                )}
            </main>

            {/* CONFIRM & ALERT DIALOGS (Theme Synced) */}
            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                onClose={closeConfirm}
                onConfirm={confirmDialog.onConfirm}
                title={confirmDialog.title}
                message={confirmDialog.message}
                type={confirmDialog.type}
                confirmText={confirmDialog.confirmText}
                theme={theme}
            />

            <AlertDialog
                isOpen={alertDialog.isOpen}
                onClose={closeAlert}
                title={alertDialog.title}
                message={alertDialog.message}
                type={alertDialog.type}
                theme={theme}
            />
        </div>
    );
}
