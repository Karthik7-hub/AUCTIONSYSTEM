import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuctions, getArchivedAuctions } from '../api/auctionService';
import { verifyStoredSuperAdminToken, clearSuperAdminTokens } from '@domains/authentication';
import { useSuperAdminCsvActions } from './useSuperAdminCsvActions';
import { useSuperAdminTournamentActions } from './useSuperAdminTournamentActions';

/**
 * Custom hook orchestrating SuperAdmin workspace state, data feeds, and sub-actions
 */
export default function useSuperAdminWorkspace({ showConfirm, showAlert }) {
    const navigate = useNavigate();
    const [auctions, setAuctions] = useState([]);
    const [archivedAuctions, setArchivedAuctions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('active');
    const [searchQuery, setSearchQuery] = useState('');

    // Modal States
    const [showCreate, setShowCreate] = useState(false);
    const [editingAuction, setEditingAuction] = useState(null);
    const [newAuction, setNewAuction] = useState({
        name: '',
        accessCode: '',
        categories: 'Marquee, Set 1, Set 2, Set 3, Set 4',
        roles: 'Batsman, Bowler, All Rounder, Wicket Keeper',
        isStrictRandom: false
    });

    const fetchAuctions = useCallback(async () => {
        try {
            const res = await getAuctions();
            setAuctions(res.data || []);
        } catch (err) {
            console.error('Fetch auctions failed:', err);
            showAlert('Error', 'Failed to fetch active tournaments.', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [showAlert]);

    const fetchArchivedAuctions = useCallback(async () => {
        try {
            const res = await getArchivedAuctions();
            setArchivedAuctions(res.data || []);
        } catch (err) {
            console.error('Fetch archived failed:', err);
        }
    }, []);

    // Auth verification and initial data fetch
    useEffect(() => {
        verifyStoredSuperAdminToken()
            .then(() => {
                fetchAuctions();
                fetchArchivedAuctions();
            })
            .catch(() => {
                clearSuperAdminTokens();
                navigate('/super-admin/login');
            });
    }, [navigate, fetchAuctions, fetchArchivedAuctions]);

    // CSV Bulk Import/Export Actions
    const {
        csvModal,
        setCsvModal,
        openImportModal,
        handleCSVFileChange,
        executeBulkImport,
        handleExportPlayers,
        handleExportTeams
    } = useSuperAdminCsvActions({ showAlert, fetchAuctions });

    // Tournament Management & Lifecycle Actions
    const {
        handleCreate,
        handleUpdate,
        toggleStatus,
        handleArchive,
        handleRestore,
        handlePermanentDelete,
        handleNavigateAuction,
        handleLogout
    } = useSuperAdminTournamentActions({
        newAuction,
        setNewAuction,
        setShowCreate,
        editingAuction,
        setEditingAuction,
        fetchAuctions,
        fetchArchivedAuctions,
        showConfirm,
        showAlert
    });

    const activeAuctionsCount = auctions.filter(a => a.isActive !== false && a.status !== 'completed').length;

    const sourceList = activeTab === 'archived' ? archivedAuctions : auctions;
    const filteredAuctions = sourceList.filter(auction => {
        const matchesSearch = auction.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (auction.slug && auction.slug.toLowerCase().includes(searchQuery.toLowerCase()));

        if (!matchesSearch) return false;
        if (activeTab === 'active') return auction.isActive !== false && auction.status !== 'completed';
        if (activeTab === 'completed') return auction.isActive === false || auction.status === 'completed';
        return true;
    });

    return {
        auctions,
        archivedAuctions,
        isLoading,
        loading: isLoading,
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
    };
}
