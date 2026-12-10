import React, { useState } from 'react';
import { createPlayer, deletePlayer, updatePlayer, isBase64ImageUrl } from '@domains/players';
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
        name: '', role: roles[0] || 'Batsman', category: categories[0] || 'Marquee', basePrice: 20, photoUrl: ''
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
        if (isBase64ImageUrl(target.photoUrl)) {
            showAlert?.("Invalid Photo URL", "Base64 images are not supported. Please provide a Google Drive link or image URL.", "warning");
            setIsSaving(false);
            return;
        }

        if (editingPlayer) {
            if (!editingPlayer.name) {
                setIsSaving(false);
                return;
            }
            try {
                await updatePlayer(editingPlayer._id, {
                    ...editingPlayer,
                    photoUrl: String(editingPlayer.photoUrl ?? '').trim()
                });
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
                const { photoUrl, ...playerFields } = newPlayer;
                const payload = {
                    ...playerFields,
                    auctionId: targetAuctionId,
                    ...(photoUrl?.trim() ? { photoUrl: photoUrl.trim() } : {})
                };
                await createPlayer(payload);
                setNewPlayer({ ...newPlayer, name: '', basePrice: 20, photoUrl: '' });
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
            {/* 1. Left Sticky Add Player Sidebar (Desktop) */}
            <PlayerFormSidebar 
                isCompleted={isCompleted}
                newPlayer={newPlayer}
                setNewPlayer={setNewPlayer}
                roles={roles}
                categories={categories}
                handleSavePlayer={handleSavePlayer}
                isSaving={isSaving}
            />

            {/* 2. Right Primary Content Area (List + Table) */}
            <PlayerDataTable 
                players={data.players}
                categories={categories}
                filterCategory={filterCategory}
                setFilterCategory={setFilterCategory}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                setEditingPlayer={setEditingPlayer}
                setIsAddPlayerOpen={setIsAddPlayerOpen}
                handleDeletePlayerLocal={handleDeletePlayerLocal}
                isCompleted={isCompleted}
            />

            {/* 3. Shared Modal Popup (Edit on Desktop & Mobile, Add on Mobile) */}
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
