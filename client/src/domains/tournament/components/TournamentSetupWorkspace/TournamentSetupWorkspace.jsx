import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, Users, UserPlus, Settings } from 'lucide-react';
import { TeamManagement } from '@domains/teams';
import { PlayerManagement } from '@domains/players';
import { CsvImportModal } from '@domains/auction';
import ConfirmDialog from '@shared/components/ConfirmDialog';
import AlertDialog from '@shared/components/AlertDialog';
import useDialogs from '@shared/hooks/useDialogs';

import TournamentOverview from '../TournamentOverview';
import TournamentSettings from '../TournamentSettings';
import TournamentHeader from './components/TournamentHeader/TournamentHeader';
import MobileBottomNav from './components/MobileBottomNav/MobileBottomNav';
import useTournamentSetup from '../../hooks/useTournamentSetup';
import './TournamentSetupWorkspace.css';

/**
 * TournamentSetupWorkspace - Main container orchestrating tournament overview, teams, players, and settings
 */
export default function TournamentSetupWorkspace({ data, auctionId, onRefresh, config, onLogout }) {
    const navigate = useNavigate();
    const {
        confirmDialog,
        alertDialog,
        showConfirm,
        showAlert,
        closeConfirm,
        closeAlert
    } = useDialogs();

    const {
        theme,
        setTheme,
        toggleTheme,
        categories,
        roles,
        auctionName,
        activeTab,
        setActiveTab,
        copied,
        isAddingTeam,
        setIsAddingTeam,
        newTeam,
        setNewTeam,
        selectedTeam,
        setSelectedTeam,
        isEditingSelectedTeam,
        setIsEditingSelectedTeam,
        editTeamData,
        setEditTeamData,
        isCompleted,
        poolCount,
        soldCount,
        unsoldCount,
        totalBudget,
        totalSpent,
        remainingPurse,
        avgBid,
        highestBidPlayer,
        highestBidTeam,
        recentSoldPlayers,
        copyInviteLink,
        csvModal,
        setCsvModal,
        openImportModal,
        handleCSVFileChange,
        executeBulkImport,
        handleCreateTeam,
        handleUpdateTeam,
        handleDeleteTeam,
        handleEnterLiveAuction,
        handleLocalLogout
    } = useTournamentSetup({
        data,
        auctionId,
        onRefresh,
        config,
        onLogout,
        showConfirm,
        showAlert
    });

    // Reset scroll position to top whenever activeTab changes
    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
    }, [activeTab]);

    const navTabs = [
        { id: 'overview', label: 'Overview', icon: LayoutGrid },
        { id: 'teams', label: `Teams (${data?.teams?.length || 0})`, icon: Users },
        { id: 'players', label: `Players (${data?.players?.length || 0})`, icon: UserPlus },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    return (
        <div className={`setup-dashboard-root ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}>
            {/* 1. Desktop Sticky Topbar */}
            <TournamentHeader 
                auctionName={auctionName}
                navTabs={navTabs}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                isCompleted={isCompleted}
                handleEnterLiveAuction={handleEnterLiveAuction}
                theme={theme}
                toggleTheme={toggleTheme}
                handleLocalLogout={handleLocalLogout}
            />

            {/* 2. Main Content Workspace */}
            <main className="setup-main-content">
                {activeTab === 'overview' && (
                    <TournamentOverview
                        data={data}
                        config={config}
                        navigate={navigate}
                        onEnterLiveAuction={handleEnterLiveAuction}
                        totalBudget={totalBudget}
                        totalSpent={totalSpent}
                        remainingPurse={remainingPurse}
                        avgBid={avgBid}
                        soldCount={soldCount}
                        poolCount={poolCount}
                        unsoldCount={unsoldCount}
                        highestBidPlayer={highestBidPlayer}
                        highestBidTeam={highestBidTeam}
                        recentSoldPlayers={recentSoldPlayers}
                        copyInviteLink={copyInviteLink}
                        copied={copied}
                        isCompleted={isCompleted}
                        setActiveTab={setActiveTab}
                        setSelectedTeam={setSelectedTeam}
                    />
                )}

                {activeTab === 'teams' && (
                    <TeamManagement
                        data={data}
                        config={config}
                        isCompleted={isCompleted}
                        navigate={navigate}
                        handleCreateTeam={handleCreateTeam}
                        isAddingTeam={isAddingTeam}
                        newTeam={newTeam}
                        setNewTeam={setNewTeam}
                        handleSaveTeamEdit={handleUpdateTeam}
                        handleDeleteTeam={handleDeleteTeam}
                        editTeamData={editTeamData}
                        setEditTeamData={setEditTeamData}
                        isEditingSelectedTeam={isEditingSelectedTeam}
                        setIsEditingSelectedTeam={setIsEditingSelectedTeam}
                        selectedTeam={selectedTeam}
                        setSelectedTeam={setSelectedTeam}
                        theme={theme}
                        onOpenImport={openImportModal}
                    />
                )}

                {activeTab === 'players' && (
                    <PlayerManagement
                        data={data}
                        config={config}
                        isCompleted={isCompleted}
                        onRefresh={onRefresh}
                        roles={roles}
                        categories={categories}
                        showConfirm={showConfirm}
                        showAlert={showAlert}
                        theme={theme}
                        onOpenImport={openImportModal}
                    />
                )}

                {activeTab === 'settings' && (
                    <TournamentSettings
                        auctionName={auctionName}
                        config={config}
                        data={data}
                        roles={roles}
                        categories={categories}
                        theme={theme}
                        setTheme={setTheme}
                        onRefresh={onRefresh}
                        showAlert={showAlert}
                        showConfirm={showConfirm}
                        onLogout={onLogout}
                        onOpenImport={openImportModal}
                    />
                )}
            </main>

            {/* 3. Mobile Bottom Navigation */}
            <MobileBottomNav 
                navTabs={navTabs}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
            />

            {/* Global Dialogs & Modals */}
            <ConfirmDialog {...confirmDialog} onClose={closeConfirm} theme={theme} />
            <AlertDialog {...alertDialog} onClose={closeAlert} theme={theme} />

            <CsvImportModal
                isOpen={csvModal.isOpen}
                onClose={() => setCsvModal({ ...csvModal, isOpen: false })}
                type={csvModal.type}
                theme={theme}
                roles={roles}
                categories={categories}
                onFileChange={handleCSVFileChange}
                onImport={executeBulkImport}
                parsedData={csvModal.parsedData}
                isProcessing={csvModal.isProcessing}
                fileInputRef={csvModal.fileInputRef}
            />
        </div>
    );
}
