import React from 'react';
import Loader from '@shared/components/Loader';
import ConfirmDialog from '@shared/components/ConfirmDialog';
import AlertDialog from '@shared/components/AlertDialog';
import useDialogs from '@shared/hooks/useDialogs';

import SuperAdminHeader from '../SuperAdminHeader/SuperAdminHeader';
import AuctionCardList from '../AuctionCardList/AuctionCardList';
import CreateAuctionModal from '../CreateAuctionModal/CreateAuctionModal';
import EditAuctionModal from '../EditAuctionModal/EditAuctionModal';
import CsvImportModal from '../CsvImportModal/CsvImportModal';

import useSuperAdminWorkspace from '../../hooks/useSuperAdminWorkspace';
import './SuperAdminWorkspace.css';

export default function SuperAdminWorkspace() {
    const {
        confirmDialog,
        alertDialog,
        showConfirm,
        showAlert,
        closeConfirm,
        closeAlert
    } = useDialogs();

    const {
        auctions,
        archivedAuctions,
        loading,
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        activeAuctionsCount,
        filteredAuctions,
        showCreate,
        setShowCreate,
        editingAuction,
        setEditingAuction,
        newAuction,
        setNewAuction,
        csvModal,
        setCsvModal,
        handleCreate,
        handleUpdate,
        toggleStatus,
        handleArchive,
        handleRestore,
        handlePermanentDelete,
        openImportModal,
        handleCSVFileChange,
        executeBulkImport,
        handleExportPlayers,
        handleExportTeams,
        handleNavigateAuction,
        handleLogout
    } = useSuperAdminWorkspace({ showConfirm, showAlert });

    if (loading) return <Loader fullScreen message="Loading control center..." />;

    return (
        <div className="super-admin-page theme-dark no-scrollbar">
            <div className="container">
                <SuperAdminHeader
                    activeAuctionsCount={activeAuctionsCount}
                    onOpenCreate={() => setShowCreate(true)}
                    onLogout={handleLogout}
                />

                <AuctionCardList
                    auctions={auctions}
                    archivedAuctions={archivedAuctions}
                    filteredAuctions={filteredAuctions}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    onToggleStatus={toggleStatus}
                    onEdit={(auction) => setEditingAuction(auction)}
                    onOpenImport={openImportModal}
                    onExportPlayers={handleExportPlayers}
                    onExportTeams={handleExportTeams}
                    onNavigate={handleNavigateAuction}
                    onArchive={handleArchive}
                    onRestore={handleRestore}
                    onDelete={handlePermanentDelete}
                />
            </div>

            <CreateAuctionModal
                isOpen={showCreate}
                onClose={() => setShowCreate(false)}
                newAuction={newAuction}
                setNewAuction={setNewAuction}
                onCreate={handleCreate}
            />

            <EditAuctionModal
                editingAuction={editingAuction}
                setEditingAuction={setEditingAuction}
                onClose={() => setEditingAuction(null)}
                onUpdate={handleUpdate}
            />

            <CsvImportModal
                isOpen={csvModal.isOpen}
                onClose={() => setCsvModal(prev => ({ ...prev, isOpen: false }))}
                csvModal={csvModal}
                onFileChange={handleCSVFileChange}
                onExecuteImport={executeBulkImport}
            />

            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                onClose={closeConfirm}
                onConfirm={confirmDialog.onConfirm}
                title={confirmDialog.title}
                message={confirmDialog.message}
                confirmText={confirmDialog.confirmText}
                type={confirmDialog.type}
            />

            <AlertDialog
                isOpen={alertDialog.isOpen}
                onClose={closeAlert}
                title={alertDialog.title}
                message={alertDialog.message}
                type={alertDialog.type}
            />
        </div>
    );
}
