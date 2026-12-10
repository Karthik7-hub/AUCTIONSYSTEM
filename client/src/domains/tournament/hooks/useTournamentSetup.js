import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createTeam, deleteTeam, updateTeam, bulkImportTeams } from '@domains/teams';
import { bulkImportPlayers, isBase64ImageUrl } from '@domains/players';
import { parseAndValidateCSV } from '@domains/auction';
import { clearTokens } from '@domains/authentication';
import { localStore, STORAGE_KEYS } from '@services/storage';
import { copyToClipboard } from '@shared/utils/clipboard';
import { useTournamentMetrics } from './useTournamentMetrics';

const VALID_SETUP_TABS = new Set(['overview', 'teams', 'players', 'settings']);
const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/**
 * Custom hook orchestrating Tournament Setup workspace state, theme, team CRUD, and metrics
 */
export default function useTournamentSetup({ data, auctionId, onRefresh, config, onLogout, showConfirm, showAlert }) {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [theme, setTheme] = useState(() => localStore.get(STORAGE_KEYS.THEME, 'light'));

    const toggleTheme = () => {
        const next = theme === 'dark' ? 'light' : 'dark';
        setTheme(next);
        localStore.set(STORAGE_KEYS.THEME, next);
    };

    // Dynamic Configuration
    const categories = config?.categories?.length ? config.categories : ['Marquee', 'Set 1', 'Set 2', 'Set 3', 'Set 4'];
    const roles = config?.roles?.length ? config.roles : ['Batsman', 'Bowler', 'All Rounder', 'Wicket Keeper'];

    const [auctionName, setAuctionName] = useState('Tournament');
    const rawTab = searchParams.get('tab');
    const activeTab = VALID_SETUP_TABS.has(rawTab) ? rawTab : 'overview';
    const setActiveTab = (nextTab) => {
        const targetTab = VALID_SETUP_TABS.has(nextTab) ? nextTab : 'overview';
        const nextParams = new URLSearchParams(searchParams);
        nextParams.set('tab', targetTab);
        setSearchParams(nextParams, { replace: true });
    };
    const [isCopied, setIsCopied] = useState(false);

    // CSV Bulk Import State
    const [csvModal, setCsvModal] = useState({
        isOpen: false,
        type: 'teams',
        fileName: '',
        parsedRows: [],
        validationErrors: [],
        isUploading: false,
        importSummary: null
    });

    // Teams Form State
    const [isAddingTeam, setIsAddingTeam] = useState(false);
    const [newTeam, setNewTeam] = useState({ name: '', budget: 1000, color: '#3B82F6', logoText: '', photoUrl: '' });
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [isEditingSelectedTeam, setIsEditingSelectedTeam] = useState(false);
    const [editTeamData, setEditTeamData] = useState({ name: '', budget: 1000, color: '#3B82F6', logoText: '', photoUrl: '' });
    const deletingTeamIdsRef = useRef(new Set());

    useEffect(() => {
        if (config) {
            setAuctionName(config.name || 'Tournament');
        }
    }, [config]);

    const activeSelectedTeam = useMemo(() => {
        if (!selectedTeam) return null;
        return (data?.teams || []).find(t => t._id === selectedTeam._id) || null;
    }, [selectedTeam, data?.teams]);

    useEffect(() => {
        if (selectedTeam && !activeSelectedTeam) {
            setSelectedTeam(null);
            setIsEditingSelectedTeam(false);
        }
    }, [selectedTeam, activeSelectedTeam]);

    // Calculate Real-Time Tournament KPI Metrics
    const metrics = useTournamentMetrics({ data, config });

    // Clipboard Invite Link
    const copyInviteLink = async () => {
        const slugOrId = config?.slug || auctionId;
        const link = `${window.location.origin}/auction/${slugOrId}`;
        const success = await copyToClipboard(link);
        if (success) {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        } else {
            showAlert('Action Required', 'Please manually copy the link from the URL bar.', 'info');
        }
    };

    const canonicalAuctionId = config?._id || auctionId;

    // Team Operations
    const handleCreateTeam = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (!newTeam.name.trim()) {
            showAlert('Validation Error', 'Team name is required.', 'warning');
            return;
        }
        const budgetNum = Number(newTeam.budget);
        if (isNaN(budgetNum) || budgetNum <= 0) {
            showAlert('Invalid Budget', 'Team purse budget must be greater than 0.', 'warning');
            return;
        }
        const trimmedColor = String(newTeam.color ?? '').trim() || '#3B82F6';
        if (!HEX_COLOR_PATTERN.test(trimmedColor)) {
            showAlert('Invalid Color', 'Team color must be a valid hex code (e.g. #3B82F6).', 'warning');
            return;
        }
        if (isBase64ImageUrl(newTeam.photoUrl)) {
            showAlert('Invalid Captain Photo URL', 'Base64 images are not supported. Please provide a Google Drive link or image URL.', 'warning');
            return;
        }
        try {
            const trimmedPhotoUrl = String(newTeam.photoUrl ?? '').trim();
            const normalizedLogoText = String(newTeam.logoText ?? '').trim().toUpperCase().slice(0, 3);
            await createTeam({
                ...newTeam,
                budget: budgetNum,
                color: trimmedColor,
                logoText: normalizedLogoText,
                photoUrl: trimmedPhotoUrl,
                auctionId: canonicalAuctionId
            });
            setNewTeam({ name: '', budget: 1000, color: '#3B82F6', logoText: '', photoUrl: '' });
            setIsAddingTeam(false);
            if (onRefresh) onRefresh();
        } catch (err) {
            showAlert('Team Creation Error', err.response?.data?.error || err.response?.data?.message || err.message, 'danger');
        }
    };

    const handleUpdateTeam = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (!selectedTeam) return;
        if (!editTeamData.name.trim()) {
            showAlert('Validation Error', 'Team name is required.', 'warning');
            return;
        }
        const budgetNum = Number(editTeamData.budget);
        if (isNaN(budgetNum) || budgetNum <= 0) {
            showAlert('Invalid Budget', 'Team purse budget must be greater than 0.', 'warning');
            return;
        }
        const trimmedColor = String(editTeamData.color ?? '').trim() || '#3B82F6';
        if (!HEX_COLOR_PATTERN.test(trimmedColor)) {
            showAlert('Invalid Color', 'Team color must be a valid hex code (e.g. #3B82F6).', 'warning');
            return;
        }
        if (isBase64ImageUrl(editTeamData.photoUrl)) {
            showAlert('Invalid Captain Photo URL', 'Base64 images are not supported. Please provide a Google Drive link or image URL.', 'warning');
            return;
        }
        try {
            const payload = {
                ...editTeamData,
                budget: budgetNum,
                color: trimmedColor,
                logoText: String(editTeamData.logoText ?? '').trim().toUpperCase().slice(0, 3),
                photoUrl: String(editTeamData.photoUrl ?? '').trim()
            };
            await updateTeam(selectedTeam._id, payload);
            setSelectedTeam(prev => prev ? { ...prev, ...payload } : null);
            setIsEditingSelectedTeam(false);
            if (onRefresh) onRefresh();
        } catch (err) {
            showAlert('Team Update Error', err.response?.data?.error || err.response?.data?.message || err.message, 'danger');
        }
    };

    const handleDeleteTeam = (teamId, teamName, playerCount) => {
        if (deletingTeamIdsRef.current.has(teamId)) return;
        const teamObj = data?.teams?.find(t => t._id === teamId);
        const acquiredCount = typeof playerCount === 'number' ? playerCount : (teamObj?.players?.length || 0);
        const message = acquiredCount > 0
            ? `Are you sure you want to permanently delete "${teamName}"? All team settings will be lost and its ${acquiredCount} acquired player${acquiredCount === 1 ? '' : 's'} will return to the pool.`
            : `Are you sure you want to permanently delete team "${teamName}"? All team settings will be lost.`;

        showConfirm({
            title: 'Delete Team',
            message,
            type: 'danger',
            confirmText: 'Delete Team',
            onConfirm: async () => {
                if (deletingTeamIdsRef.current.has(teamId)) return;
                deletingTeamIdsRef.current.add(teamId);
                try {
                    await deleteTeam(teamId);
                    setSelectedTeam(prev => (prev?._id === teamId ? null : prev));
                    setIsEditingSelectedTeam(false);
                    if (onRefresh) onRefresh();
                } catch (err) {
                    showAlert('Deletion Error', err.response?.data?.error || err.response?.data?.message || err.message, 'error');
                } finally {
                    deletingTeamIdsRef.current.delete(teamId);
                }
            }
        });
    };

    // CSV Import Handlers
    const isTournamentCompleted = config?.status === 'completed' || config?.isActive === false;
    const openImportModal = (type = 'teams') => {
        if (isTournamentCompleted) {
            showAlert('Tournament Completed', 'CSV import is disabled for completed tournaments.', 'warning');
            return;
        }
        setCsvModal({
            isOpen: true,
            type,
            fileName: '',
            parsedRows: [],
            validationErrors: [],
            isUploading: false,
            importSummary: null
        });
    };

    const handleCSVFileChange = (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const text = evt.target.result;
            setCsvModal(prev => {
                const { parsedRows, validationErrors } = parseAndValidateCSV(text, prev.type);
                return {
                    ...prev,
                    fileName: file.name,
                    parsedRows: parsedRows || [],
                    validationErrors: validationErrors || [],
                    importSummary: null
                };
            });
        };
        reader.readAsText(file);
    };

    const executeBulkImport = async () => {
        if (!csvModal.parsedRows.length) return;
        if (isTournamentCompleted) {
            showAlert('Tournament Completed', 'CSV import is disabled for completed tournaments.', 'warning');
            return;
        }
        setCsvModal(prev => ({ ...prev, isUploading: true }));

        try {
            let result;
            if (csvModal.type === 'players') {
                result = await bulkImportPlayers(canonicalAuctionId, csvModal.parsedRows);
            } else {
                result = await bulkImportTeams(canonicalAuctionId, csvModal.parsedRows);
            }
            setCsvModal(prev => ({
                ...prev,
                isUploading: false,
                importSummary: result.data || { importedCount: csvModal.parsedRows.length, failedCount: 0, errors: [] }
            }));
            if (onRefresh) onRefresh();
        } catch (err) {
            setCsvModal(prev => ({ ...prev, isUploading: false }));
            showAlert('Import Error', err.response?.data?.error || err.response?.data?.message || 'Failed to import CSV data.', 'danger');
        }
    };

    const handleEnterLiveAuction = () => {
        navigate(`/auction/${config?.slug || auctionId}/live`);
    };

    const handleLocalLogout = () => {
        if (onLogout) {
            onLogout();
        } else {
            clearTokens(canonicalAuctionId);
            navigate('/');
        }
    };

    return {
        theme,
        setTheme,
        toggleTheme,
        categories,
        roles,
        auctionName,
        activeTab,
        setActiveTab,
        isCopied,
        copied: isCopied,
        isAddingTeam,
        setIsAddingTeam,
        newTeam,
        setNewTeam,
        selectedTeam: activeSelectedTeam,
        setSelectedTeam,
        isEditingSelectedTeam,
        setIsEditingSelectedTeam,
        editTeamData,
        setEditTeamData,
        csvModal,
        setCsvModal,
        openImportModal,
        handleCSVFileChange,
        executeBulkImport,
        handleCreateTeam,
        handleUpdateTeam,
        handleDeleteTeam,
        handleEnterLiveAuction,
        handleLocalLogout,
        copyInviteLink,
        ...metrics
    };
}
