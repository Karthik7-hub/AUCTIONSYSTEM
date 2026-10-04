import { useNavigate } from 'react-router-dom';
import {
    createAuction,
    updateAuction,
    archiveAuction,
    restoreAuction,
    deleteAuction
} from '../api/auctionService';
import {
    clearSuperAdminTokens,
    impersonateHostAsSuperAdmin,
    setTokens
} from '@domains/authentication';

/**
 * Hook managing tournament CRUD, lifecycle, archiving, and authentication navigation for SuperAdmin
 */
export function useSuperAdminTournamentActions({
    newAuction,
    setNewAuction,
    setShowCreate,
    editingAuction,
    setEditingAuction,
    fetchAuctions,
    fetchArchivedAuctions,
    showConfirm,
    showAlert
}) {
    const navigate = useNavigate();

    const handleCreate = async () => {
        if (!newAuction.name || !newAuction.accessCode) {
            showAlert('Validation Error', 'Please enter both tournament name and host password.', 'warning');
            return;
        }

        const categoriesArr = newAuction.categories.split(',').map(c => c.trim()).filter(Boolean);
        const rolesArr = newAuction.roles.split(',').map(r => r.trim()).filter(Boolean);

        try {
            await createAuction({
                name: newAuction.name,
                accessCode: newAuction.accessCode,
                categories: categoriesArr,
                roles: rolesArr,
                isStrictRandom: newAuction.isStrictRandom
            });
            setShowCreate(false);
            setNewAuction({
                name: '',
                accessCode: '',
                categories: 'Marquee, Set 1, Set 2, Set 3, Set 4',
                roles: 'Batsman, Bowler, All Rounder, Wicket Keeper',
                isStrictRandom: false
            });
            fetchAuctions();
            showAlert('Success', 'Tournament created successfully!', 'success');
        } catch (err) {
            console.error('Create tournament failed:', err);
            showAlert('Error', err.response?.data?.message || 'Failed to create tournament.', 'error');
        }
    };

    const handleUpdate = async () => {
        if (!editingAuction.name) {
            showAlert('Validation Error', 'Tournament name cannot be empty.', 'warning');
            return;
        }

        const categoriesArr = typeof editingAuction.categories === 'string'
            ? editingAuction.categories.split(',').map(c => c.trim()).filter(Boolean)
            : editingAuction.categories;

        const rolesArr = typeof editingAuction.roles === 'string'
            ? editingAuction.roles.split(',').map(r => r.trim()).filter(Boolean)
            : editingAuction.roles;

        const payload = {
            name: editingAuction.name,
            categories: categoriesArr,
            roles: rolesArr,
            status: editingAuction.status,
            isActive: editingAuction.isActive,
            isStrictRandom: editingAuction.isStrictRandom
        };

        if (editingAuction.newPassword) {
            payload.accessCode = editingAuction.newPassword;
        }

        try {
            await updateAuction(editingAuction._id, payload);
            setEditingAuction(null);
            fetchAuctions();
            fetchArchivedAuctions();
            showAlert('Success', 'Tournament updated successfully!', 'success');
        } catch (err) {
            console.error('Update tournament failed:', err);
            showAlert('Error', err.response?.data?.message || 'Failed to update tournament.', 'error');
        }
    };

    const toggleStatus = async (auction) => {
        try {
            await updateAuction(auction._id, { isActive: !auction.isActive });
            fetchAuctions();
        } catch (err) {
            console.error('Toggle status failed:', err);
            showAlert('Error', 'Failed to toggle tournament status.', 'error');
        }
    };

    const handleArchive = (auction) => {
        showConfirm({
            title: 'Archive Tournament',
            message: `Are you sure you want to archive "${auction.name}"? It will be moved to the Archived tab.`,
            type: 'warning',
            confirmText: 'Archive',
            onConfirm: async () => {
                try {
                    await archiveAuction(auction._id);
                    fetchAuctions();
                    fetchArchivedAuctions();
                    showAlert('Success', 'Tournament archived successfully.', 'success');
                } catch (err) {
                    showAlert('Error', 'Failed to archive tournament.', 'error');
                }
            }
        });
    };

    const handleRestore = async (auction) => {
        try {
            await restoreAuction(auction._id);
            fetchAuctions();
            fetchArchivedAuctions();
            showAlert('Success', 'Tournament restored successfully.', 'success');
        } catch (err) {
            showAlert('Error', 'Failed to restore tournament.', 'error');
        }
    };

    const handlePermanentDelete = (auction) => {
        showConfirm({
            title: 'Delete Tournament Permanently',
            message: `Are you sure you want to permanently delete "${auction.name}"? This action cannot be undone!`,
            type: 'danger',
            confirmText: 'Delete Permanently',
            onConfirm: async () => {
                try {
                    await deleteAuction(auction._id);
                    fetchArchivedAuctions();
                    showAlert('Success', 'Tournament permanently deleted.', 'success');
                } catch (err) {
                    showAlert('Error', 'Failed to delete tournament.', 'error');
                }
            }
        });
    };

    const handleNavigateAuction = async (auction, target = 'setup') => {
        try {
            const res = await impersonateHostAsSuperAdmin(auction._id);
            if (res.data?.accessToken) {
                setTokens(res.data.auctionId || auction._id, res.data.accessToken, res.data.refreshToken);
            }
        } catch (err) {
            console.error('Super Admin impersonation failed:', err);
        }
        navigate(`/auction/${auction.slug || auction._id}/${target}`);
    };

    const handleLogout = () => {
        clearSuperAdminTokens();
        navigate('/super-admin/login');
    };

    return {
        handleCreate,
        handleUpdate,
        toggleStatus,
        handleArchive,
        handleRestore,
        handlePermanentDelete,
        handleNavigateAuction,
        handleLogout
    };
}
