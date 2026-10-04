import React, { useState } from 'react';
import { createPlayer, deletePlayer, updatePlayer } from '@domains/players';
import PlayerFormSidebar from './components/PlayerFormSidebar/PlayerFormSidebar';
import PlayerDataTable from './components/PlayerDataTable/PlayerDataTable';
import PlayerAddEditModal from './components/PlayerModal/PlayerAddEditModal';
import './Players.css';

/**
 * PlayerManagement - Orchestrator for Player Management tab in Tournament Setup
 */
export default function PlayerManagement({
    data,
    config,
    isCompleted,
    onRefresh,
    roles,
    categories,
    showConfirm,
    showAlert,
    theme,
    onOpenImport
}) {
    // Local Filter States
    const [filterCategory, setFilterCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddPlayerOpen, setIsAddPlayerOpen] = useState(false);

    // Local Form States
    const [newPlayer, setNewPlayer] = useState({
        name: '', role: roles[0] || 'Batsman', category: categories[0] || 'Marquee', basePrice: 20
    });
    const [editingPlayer, setEditingPlayer] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    const handleSavePlayer = async () => {
        setIsSaving(true);
        const target = editingPlayer || newPlayer;
        if (target.basePrice === undefined || isNaN(Number(target.basePrice)) || Number(target.basePrice) < 0) {
            showAlert("Validation Error", "Base price cannot be negative.", "warning");
            setIsSaving(false);
            return;
        }

        if (editingPlayer) {
            if (!editingPlayer.name) {
                setIsSaving(false);
                return;
            }
            try {
                await updatePlayer(editingPlayer._id, editingPlayer);
                setEditingPlayer(null);
                setIsAddPlayerOpen(false);
                if (onRefresh) onRefresh();
            } catch (error) {
                console.error("Error saving player:", error);
                showAlert("Error", error.response?.data?.error || "Failed to update player.", "error");
            } finally {
                setIsSaving(false);
            }
        } else {
            if (!newPlayer.name) {
                setIsSaving(false);
                return;
            }
            const targetAuctionId = config?._id || config?.id;
            if (!targetAuctionId) {
                showAlert?.("Error", "Auction context is not loaded yet.", "error");
                setIsSaving(false);
                return;
            }
            try {
                await createPlayer({ ...newPlayer, auctionId: targetAuctionId });
                setNewPlayer({ ...newPlayer, name: '', basePrice: 20 });
                setIsAddPlayerOpen(false);
                if (onRefresh) onRefresh();
            } catch (error) {
                console.error("Error adding player:", error);
                showAlert?.("Error", error.response?.data?.error || "Failed to add player.", "error");
            } finally {
                setIsSaving(false);
            }
        }
    };

    const handleDeletePlayerLocal = async (id) => {
        showConfirm(
            "Delete Player",
            "Are you sure you want to delete this player? This will remove them from the tournament.",
            "danger",
            "Delete Player",
            async () => {
                try {
                    await deletePlayer(id);
                    if (onRefresh) onRefresh();
                } catch (error) {
                    console.error("Error deleting player:", error);
                    showAlert("Error", "Error deleting player", "error");
                }
            }
        );
    };

    return (
        <div className="animate-fade-in players-setup">
            {/* 1. Left Sticky Management Sidebar (Desktop) */}
            <PlayerFormSidebar 
                isCompleted={isCompleted}
                editingPlayer={editingPlayer}
                setEditingPlayer={setEditingPlayer}
                newPlayer={newPlayer}
                setNewPlayer={setNewPlayer}
                roles={roles}
                categories={categories}
                handleSavePlayer={handleSavePlayer}
                isSaving={isSaving}
                onOpenImport={onOpenImport}
                theme={theme}
            />

            {/* 2. Right Primary Content Area (List + Table) */}
            <PlayerDataTable 
                players={data.players}
                categories={categories}
                filterCategory={filterCategory}
                setFilterCategory={setFilterCategory}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                editingPlayer={editingPlayer}
                setEditingPlayer={setEditingPlayer}
                setIsAddPlayerOpen={setIsAddPlayerOpen}
                handleDeletePlayerLocal={handleDeletePlayerLocal}
                isCompleted={isCompleted}
                onOpenImport={onOpenImport}
                theme={theme}
                showAlert={showAlert}
            />

            {/* 3. Mobile Bottom Sheet Modal (Add & Edit) */}
            <PlayerAddEditModal 
                isOpen={isAddPlayerOpen}
                onClose={() => { setIsAddPlayerOpen(false); setEditingPlayer(null); }}
                editingPlayer={editingPlayer}
                setEditingPlayer={setEditingPlayer}
                newPlayer={newPlayer}
                setNewPlayer={setNewPlayer}
                roles={roles}
                categories={categories}
                handleSavePlayer={handleSavePlayer}
                isSaving={isSaving}
                theme={theme}
            />
        </div>
    );
}
