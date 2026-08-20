import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTeam, deleteTeam, updateTeam, bulkImportTeams } from '@domains/teams';
import { bulkImportPlayers } from '@domains/players';
import { parseAndValidateCSV } from '@domains/auction';
import { clearTokens } from '@domains/authentication';
import { localStore, STORAGE_KEYS } from '@services/storage';
import { useTournamentMetrics } from './useTournamentMetrics';

/**
 * Custom hook orchestrating Tournament Setup workspace state, theme, team CRUD, and metrics
 */
export default function useTournamentSetup({ data, auctionId, onRefresh, config, onLogout, showConfirm, showAlert }) {
    const navigate = useNavigate();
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
    const [activeTab, setActiveTab] = useState('overview');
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
    const [newTeam, setNewTeam] = useState({ name: '', budget: 1000, color: '#3B82F6', logoText: '' });
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [isEditingSelectedTeam, setIsEditingSelectedTeam] = useState(false);
    const [editTeamData, setEditTeamData] = useState({ name: '', budget: 1000, color: '#3B82F6', logoText: '' });

    useEffect(() => {
        if (config) {
            setAuctionName(config.name || 'Tournament');
        }
    }, [config]);

    // Calculate Real-Time Tournament KPI Metrics
    const metrics = useTournamentMetrics({ data, config });

    // Clipboard Invite Link
    const copyInviteLink = () => {
        const slugOrId = config?.slug || auctionId;
        const link = `${window.location.origin}/auction/${slugOrId}`;
        const setCopySuccess = () => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        };

        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(link)
                .then(setCopySuccess)
                .catch(() => fallbackCopy(link, setCopySuccess));
        } else {
            fallbackCopy(link, setCopySuccess);
        }
    };

    const fallbackCopy = (text, callback) => {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            callback();
        } catch (err) {
            showAlert('Action Required', 'Please manually copy the link from the URL bar.', 'info');
        }
        document.body.removeChild(textArea);
    };

    // Team Operations
    const handleCreateTeam = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (!newTeam.name.trim()) return;
        try {
            await createTeam({ ...newTeam, auctionId: config?._id || auctionId });
            setNewTeam({ name: '', budget: 1000, color: '#3B82F6', logoText: '' });
            setIsAddingTeam(false);
            if (onRefresh) onRefresh();
        } catch (err) {
            showAlert('Team Creation Error', err.response?.data?.error || err.response?.data?.message || err.message, 'danger');
        }
    };

    const handleUpdateTeam = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (!editTeamData.name.trim() || !selectedTeam) return;
        try {
            await updateTeam(selectedTeam._id, editTeamData);
            setIsEditingSelectedTeam(false);
            if (onRefresh) onRefresh();
        } catch (err) {
            showAlert('Team Update Error', err.response?.data?.error || err.response?.data?.message || err.message, 'danger');
        }
    };

    const handleDeleteTeam = (teamId, teamName) => {
        showConfirm({
            title: 'Delete Team',
            message: `Are you sure you want to permanently delete team "${teamName}"? All team settings will be lost.`,
            type: 'danger',
            confirmText: 'Delete Team',
            onConfirm: async () => {
                try {
                    await deleteTeam(teamId);
                    setSelectedTeam(null);
                    if (onRefresh) onRefresh();
                } catch (err) {
                    showAlert('Deletion Error', err.response?.data?.error || err.response?.data?.message || err.message, 'danger');
                }
            }
        });
    };

    // CSV Import Handlers
    const openImportModal = (type = 'teams') => {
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
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const text = evt.target.result;
            const { parsedRows, validationErrors } = parseAndValidateCSV(text, csvModal.type);
            setCsvModal(prev => ({
                ...prev,
                fileName: file.name,
                parsedRows: parsedRows || [],
                validationErrors: validationErrors || []
            }));
        };
        reader.readAsText(file);
    };

    const executeBulkImport = async () => {
        if (!csvModal.parsedRows.length) return;
        setCsvModal(prev => ({ ...prev, isUploading: true }));

        try {
            let result;
            if (csvModal.type === 'players') {
                result = await bulkImportPlayers(auctionId, csvModal.parsedRows);
            } else {
                result = await bulkImportTeams(auctionId, csvModal.parsedRows);
            }
            setCsvModal(prev => ({
                ...prev,
                isUploading: false,
                importSummary: result.data || { count: csvModal.parsedRows.length }
            }));
            onRefresh();
        } catch (err) {
            setCsvModal(prev => ({ ...prev, isUploading: false }));
            showAlert('Import Error', err.response?.data?.message || 'Failed to import CSV data.', 'danger');
        }
    };

    const handleEnterLiveAuction = () => {
        navigate(`/auction/${config?.slug || auctionId}/live`);
    };

    const handleLocalLogout = () => {
        clearTokens(auctionId);
        if (onLogout) onLogout();
        navigate('/');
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
        selectedTeam,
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
