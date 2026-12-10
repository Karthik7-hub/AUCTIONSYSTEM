import React, { useState, useEffect } from 'react';
import { updateAuction, toCsvCell } from '@domains/auction';
import RolesCategoriesConfig from './components/RolesCategoriesConfig/RolesCategoriesConfig';
import CsvDataTools from './components/CsvDataTools/CsvDataTools';
import AppearanceSessionSettings from './components/AppearanceSessionSettings/AppearanceSessionSettings';
import './Settings.css';

/**
 * TournamentSettings - Orchestrator for Tournament Settings tab
 */
export default function TournamentSettings({
    auctionName,
    config,
    data,
    roles = [],
    categories = [],
    theme,
    setTheme,
    onRefresh,
    showAlert,
    onLogout,
    onOpenImport,
    isCompleted = false
}) {
    const tournamentCompleted = Boolean(isCompleted || config?.status === 'completed' || config?.isActive === false);
    // Local Editable Configurations
    const [localRoles, setLocalRoles] = useState(roles);
    const [localCategories, setLocalCategories] = useState(categories);
    const [newRoleText, setNewRoleText] = useState('');
    const [newCategoryText, setNewCategoryText] = useState('');
    const [isSavingConfig, setIsSavingConfig] = useState(false);

    useEffect(() => {
        setLocalRoles(roles);
    }, [roles]);

    useEffect(() => {
        setLocalCategories(categories);
    }, [categories]);

    // Role Handlers
    const handleAddRole = () => {
        const trimmed = newRoleText.trim();
        if (!trimmed) return;
        if (localRoles.some(r => r.toLowerCase() === trimmed.toLowerCase())) {
            if (showAlert) showAlert("Duplicate Role", `Role "${trimmed}" already exists.`, "warning");
            return;
        }
        setLocalRoles([...localRoles, trimmed]);
        setNewRoleText('');
    };

    const handleRemoveRole = (roleToRemove) => {
        if (localRoles.length <= 1) {
            if (showAlert) showAlert("Action Not Allowed", "You must keep at least one role configured.", "warning");
            return;
        }
        setLocalRoles(localRoles.filter(r => r !== roleToRemove));
    };

    // Category Handlers
    const handleAddCategory = () => {
        const trimmed = newCategoryText.trim();
        if (!trimmed) return;
        if (localCategories.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
            if (showAlert) showAlert("Duplicate Category", `Category "${trimmed}" already exists.`, "warning");
            return;
        }
        setLocalCategories([...localCategories, trimmed]);
        setNewCategoryText('');
    };

    const handleRemoveCategory = (catToRemove) => {
        if (localCategories.length <= 1) {
            if (showAlert) showAlert("Action Not Allowed", "You must keep at least one category configured.", "warning");
            return;
        }
        setLocalCategories(localCategories.filter(c => c !== catToRemove));
    };

    const handleReorderCategory = (fromIndex, toIndex) => {
        if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= localCategories.length || toIndex >= localCategories.length) {
            return;
        }
        const reordered = [...localCategories];
        const [moved] = reordered.splice(fromIndex, 1);
        reordered.splice(toIndex, 0, moved);
        setLocalCategories(reordered);
    };

    const handleMoveCategory = (index, direction) => {
        handleReorderCategory(index, index + direction);
    };

    // Save Configurations
    const handleSaveConfigurations = async () => {
        const auctionId = config?._id || config?.id;
        if (!auctionId) return;

        setIsSavingConfig(true);
        try {
            await updateAuction(auctionId, {
                roles: localRoles,
                categories: localCategories
            });
            if (showAlert) showAlert("Success", "Roles and categories updated successfully!", "success");
            if (onRefresh) onRefresh();
        } catch (err) {
            console.error("Error updating auction settings:", err);
            if (showAlert) showAlert("Error", err.response?.data?.error || "Failed to update configurations.", "error");
        } finally {
            setIsSavingConfig(false);
        }
    };

    // Export Players to CSV
    const handleExportPlayersCSV = () => {
        const playersList = data?.players || [];
        if (playersList.length === 0) {
            if (showAlert) showAlert("No Players", "There are no players in the pool to export.", "info");
            return;
        }

        const teamMap = new Map((data?.teams || []).map(t => [t._id, t.name]));
        const headers = ['Name', 'Role', 'Category', 'Base Price (Lakhs)', 'Status', 'Sold To Team', 'Sold Price (Lakhs)', 'PhotoUrl'];

        const rows = playersList.map(p => {
            const teamName = p.soldTo ? (teamMap.get(p.soldTo) || p.soldTo) : '';
            const status = p.isSold ? 'SOLD' : (p.isUnsold ? 'UNSOLD' : 'OPEN');
            return [
                toCsvCell(p.name),
                toCsvCell(p.role),
                toCsvCell(p.category),
                p.basePrice ?? 0,
                status,
                toCsvCell(teamName),
                p.isSold ? (p.soldPrice ?? 0) : 0,
                toCsvCell(p.photoUrl)
            ].join(',');
        });

        const csvContent = [headers.join(','), ...rows].join('\n');
        downloadCSVFile(`auction_players_${(auctionName || 'tournament').replace(/\s+/g, '_')}_${Date.now()}.csv`, csvContent);
    };

    // Helper: Clean Blob-based CSV File Downloader
    const downloadCSVFile = (fileName, content) => {
        const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    // Export Teams to CSV
    const handleExportTeamsCSV = () => {
        const teamsList = data?.teams || [];
        if (teamsList.length === 0) {
            if (showAlert) showAlert("No Teams", "There are no teams registered to export.", "info");
            return;
        }

        const headers = ['Team Name', 'Budget (Lakhs)', 'Spent (Lakhs)', 'Purse Remaining (Lakhs)', 'Color', 'Logo Text', 'PhotoUrl'];

        const rows = teamsList.map(t => [
            toCsvCell(t.name),
            t.budget ?? 0,
            t.spent ?? 0,
            (t.budget ?? 0) - (t.spent ?? 0),
            toCsvCell(t.color || '#3B82F6'),
            toCsvCell(t.logoText),
            toCsvCell(t.photoUrl)
        ].join(','));

        const csvContent = [headers.join(','), ...rows].join('\n');
        downloadCSVFile(`auction_teams_${(auctionName || 'tournament').replace(/\s+/g, '_')}_${Date.now()}.csv`, csvContent);
    };

    // Download Sample Players CSV Template (uses only currently configured roles & categories, escaped cleanly)
    const handleDownloadPlayerTemplate = () => {
        const headers = ['Name', 'Role', 'Category', 'BasePrice', 'PhotoUrl'];
        const activeRoles = localRoles.length > 0 ? localRoles : (roles.length > 0 ? roles : ['Batsman']);
        const activeCategories = localCategories.length > 0 ? localCategories : (categories.length > 0 ? categories : ['Marquee']);
        const samplePlayers = [
            { name: 'Virat Kohli', price: '200' },
            { name: 'Jasprit Bumrah', price: '200' },
            { name: 'Hardik Pandya', price: '150' }
        ];
        const rowCount = Math.max(3, Math.min(Math.max(activeRoles.length, activeCategories.length), 6));
        const sampleRows = Array.from({ length: rowCount }, (_, idx) => {
            const preset = samplePlayers[idx];
            const playerName = preset ? preset.name : `Sample Player ${idx + 1}`;
            const basePrice = preset ? preset.price : '100';
            return [
                playerName,
                activeRoles[idx % activeRoles.length],
                activeCategories[idx % activeCategories.length],
                basePrice,
                ''
            ];
        });

        const csvContent = [headers.join(','), ...sampleRows.map(r => r.map(toCsvCell).join(','))].join('\n');
        downloadCSVFile('sample_players_template.csv', csvContent);
    };

    // Download Sample Teams CSV Template (escaped cleanly)
    const handleDownloadTeamTemplate = () => {
        const headers = ['Team Name', 'Budget', 'Color', 'LogoText', 'PhotoUrl'];
        const sampleRows = [
            ['Team Somesh', '10000', '#A855F7', 'TS', ''],
            ['Team Mukunda', '10000', '#3B82F6', 'TM', ''],
            ['Team Saptagiri', '10000', '#22C55E', 'TS', '']
        ];

        const csvContent = [headers.join(','), ...sampleRows.map(r => r.map(toCsvCell).join(','))].join('\n');
        downloadCSVFile('sample_teams_template.csv', csvContent);
    };

    return (
        <div className="animate-fade-in settings-container">
            {/* 1. Roles & Categories Config */}
            <RolesCategoriesConfig 
                localRoles={localRoles}
                newRoleText={newRoleText}
                setNewRoleText={setNewRoleText}
                handleAddRole={handleAddRole}
                handleRemoveRole={handleRemoveRole}
                localCategories={localCategories}
                newCategoryText={newCategoryText}
                setNewCategoryText={setNewCategoryText}
                handleAddCategory={handleAddCategory}
                handleRemoveCategory={handleRemoveCategory}
                handleMoveCategory={handleMoveCategory}
                handleReorderCategory={handleReorderCategory}
                handleSaveConfigurations={handleSaveConfigurations}
                isSavingConfig={isSavingConfig}
            />

            {/* 2. CSV Export & Import Tools (Players and Teams) */}
            <CsvDataTools 
                handleExportPlayersCSV={handleExportPlayersCSV}
                handleExportTeamsCSV={handleExportTeamsCSV}
                handleDownloadPlayerTemplate={handleDownloadPlayerTemplate}
                handleDownloadTeamTemplate={handleDownloadTeamTemplate}
                onOpenImport={onOpenImport}
                isCompleted={tournamentCompleted}
            />

            {/* 3. Appearance & Session Controls */}
            <AppearanceSessionSettings 
                theme={theme}
                setTheme={setTheme}
                onLogout={onLogout}
            />
        </div>
    );
}
