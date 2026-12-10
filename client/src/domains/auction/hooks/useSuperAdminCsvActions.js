import { useState } from 'react';
import { bulkImportPlayers } from '@domains/players';
import { bulkImportTeams } from '@domains/teams';
import { getAuctionInit } from '../api/auctionService';
import { parseAndValidateCSV, toCsvCell } from '../utils/csvParser';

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

    const isCompletedAuction = (auction) => Boolean(auction && (auction.status === 'completed' || auction.isActive === false));

    const openImportModal = (auction, type = 'players') => {
        if (isCompletedAuction(auction)) {
            showAlert('Tournament Completed', 'CSV import is disabled for completed tournaments.', 'warning');
            return;
        }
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
        if (!csvModal.parsedRows.length || !csvModal.auction) return;
        if (isCompletedAuction(csvModal.auction)) {
            showAlert('Tournament Completed', 'CSV import is disabled for completed tournaments.', 'warning');
            return;
        }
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
                importSummary: result.data || { importedCount: csvModal.parsedRows.length, failedCount: 0, errors: [] }
            }));
            fetchAuctions();
        } catch (err) {
            setCsvModal(prev => ({ ...prev, isUploading: false }));
            showAlert('Import Failed', err.response?.data?.error || err.response?.data?.message || 'Failed to import CSV data.', 'error');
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
            const csv = 'Name,Role,Category,BasePrice,PhotoUrl\n' + players.map(p => [
                toCsvCell(p.name),
                toCsvCell(p.role),
                toCsvCell(p.category),
                p.basePrice ?? 0,
                toCsvCell(p.photoUrl)
            ].join(',')).join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${auction.name}_players.csv`;
            a.click();
            window.URL.revokeObjectURL(url);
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
            const csv = 'Name,Budget,Color,LogoText,PhotoUrl\n' + teams.map(t => [
                toCsvCell(t.name),
                t.budget ?? 0,
                toCsvCell(t.color),
                toCsvCell(t.logoText),
                toCsvCell(t.photoUrl)
            ].join(',')).join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${auction.name}_teams.csv`;
            a.click();
            window.URL.revokeObjectURL(url);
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
