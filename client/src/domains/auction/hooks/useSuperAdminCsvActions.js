import { useState } from 'react';
import { bulkImportPlayers } from '@domains/players';
import { bulkImportTeams } from '@domains/teams';
import { getAuctionInit } from '../api/auctionService';
import { parseAndValidateCSV } from '../utils/csvParser';

/**
 * Hook managing CSV bulk importing and exporting for SuperAdmin
 */
export function useSuperAdminCsvActions({ showAlert, fetchAuctions }) {
    const [csvModal, setCsvModal] = useState({
        isOpen: false,
        auction: null,
        type: 'players',
        fileName: '',
        parsedRows: [],
        validationErrors: [],
        isUploading: false,
        importSummary: null
    });

    const openImportModal = (auction, type = 'players') => {
        setCsvModal({
            isOpen: true,
            auction,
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
        if (!csvModal.parsedRows.length || !csvModal.auction) return;
        setCsvModal(prev => ({ ...prev, isUploading: true }));

        try {
            const auctionId = csvModal.auction._id;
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
            fetchAuctions();
        } catch (err) {
            setCsvModal(prev => ({ ...prev, isUploading: false }));
            showAlert('Import Failed', err.response?.data?.message || 'Failed to import CSV data.', 'error');
        }
    };

    const handleExportPlayers = async (auction) => {
        try {
            const res = await getAuctionInit(auction._id);
            const players = res.data?.players || [];
            if (!players.length) {
                showAlert('No Data', 'No players found to export.', 'info');
                return;
            }
            const csv = 'Name,Role,Category,BasePrice\n' + players.map(p =>
                `"${p.name}","${p.role}","${p.category || ''}",${p.basePrice}`
            ).join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${auction.name}_players.csv`;
            a.click();
        } catch (err) {
            showAlert('Export Failed', 'Failed to export players.', 'error');
        }
    };

    const handleExportTeams = async (auction) => {
        try {
            const res = await getAuctionInit(auction._id);
            const teams = res.data?.teams || [];
            if (!teams.length) {
                showAlert('No Data', 'No teams found to export.', 'info');
                return;
            }
            const csv = 'Name,Budget,Color,LogoText\n' + teams.map(t =>
                `"${t.name}",${t.budget},"${t.color}","${t.logoText || ''}"`
            ).join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${auction.name}_teams.csv`;
            a.click();
        } catch (err) {
            showAlert('Export Failed', 'Failed to export teams.', 'error');
        }
    };

    return {
        csvModal,
        setCsvModal,
        openImportModal,
        handleCSVFileChange,
        executeBulkImport,
        handleExportPlayers,
        handleExportTeams
    };
}
