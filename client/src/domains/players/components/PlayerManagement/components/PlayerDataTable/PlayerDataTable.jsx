import React, { useState, useMemo } from 'react';
import { Search, Edit2, Trash2, UserPlus, Check, X, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import Button from '@shared/components/Button';
import Badge from '@shared/components/Badge';
import { updatePlayer } from '@domains/players';
import './PlayerDataTable.css';

/**
 * PlayerDataTable - Filterable, searchable player pool table & mobile cards with inline editing
 */
export default function PlayerDataTable({
    players,
    roles = ['Batsman', 'Bowler', 'All Rounder', 'Wicket Keeper'],
    categories = ['Marquee', 'Set 1', 'Set 2', 'Set 3', 'Set 4'],
    filterCategory,
    setFilterCategory,
    searchQuery,
    setSearchQuery,
    editingPlayer,
    setEditingPlayer,
    setIsAddPlayerOpen,
    handleDeletePlayerLocal,
    isCompleted,
    onRefresh,
    showAlert
}) {
    // Desktop Inline Row Editing State
    const [inlineEditingId, setInlineEditingId] = useState(null);
    const [inlineData, setInlineData] = useState({ name: '', role: '', category: '', basePrice: 20 });
    const [isInlineSaving, setIsInlineSaving] = useState(false);

    // Sorting State (Single active column sorting without interfering with other filters)
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

    const handleSort = (key) => {
        setSortConfig(prev => {
            if (prev.key === key) {
                if (prev.direction === 'asc') return { key, direction: 'desc' };
                if (prev.direction === 'desc') return { key: null, direction: 'asc' }; // Reset to natural order
            }
            return { key, direction: 'asc' };
        });
    };

    const handleStartInlineEdit = (player) => {
        setInlineEditingId(player._id);
        setInlineData({
            name: player.name,
            role: player.role,
            category: player.category,
            basePrice: player.basePrice
        });
    };

    const handleCancelInlineEdit = () => {
        setInlineEditingId(null);
    };

    const handleSaveInlineEdit = async (playerId) => {
        if (!inlineData.name.trim()) {
            if (showAlert) showAlert("Validation Error", "Player name cannot be empty.", "warning");
            return;
        }
        if (inlineData.basePrice === undefined || isNaN(Number(inlineData.basePrice)) || Number(inlineData.basePrice) < 0) {
            if (showAlert) showAlert("Validation Error", "Base price cannot be negative.", "warning");
            return;
        }

        setIsInlineSaving(true);
        try {
            await updatePlayer(playerId, inlineData);
            setInlineEditingId(null);
            if (onRefresh) onRefresh();
        } catch (err) {
            console.error("Inline edit save failed:", err);
            if (showAlert) showAlert("Save Error", err.response?.data?.error || "Failed to update player.", "error");
        } finally {
            setIsInlineSaving(false);
        }
    };

    const sortedAndFiltered = useMemo(() => {
        let result = players
            .filter(p => filterCategory === 'All' || p.category === filterCategory)
            .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

        if (sortConfig.key) {
            result = [...result].sort((a, b) => {
                let aVal, bVal;
                if (sortConfig.key === 'name') {
                    aVal = (a.name || '').toLowerCase();
                    bVal = (b.name || '').toLowerCase();
                    return sortConfig.direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
                }
                if (sortConfig.key === 'role') {
                    aVal = (a.role || '').toLowerCase();
                    bVal = (b.role || '').toLowerCase();
                    return sortConfig.direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
                }
                if (sortConfig.key === 'category') {
                    aVal = (a.category || '').toLowerCase();
                    bVal = (b.category || '').toLowerCase();
                    return sortConfig.direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
                }
                if (sortConfig.key === 'basePrice') {
                    aVal = Number(a.basePrice) || 0;
                    bVal = Number(b.basePrice) || 0;
                    return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
                }
                if (sortConfig.key === 'status') {
                    const getStatusStr = (p) => p.isSold ? 'Sold' : (p.isUnsold ? 'Unsold' : 'Available');
                    aVal = getStatusStr(a);
                    bVal = getStatusStr(b);
                    return sortConfig.direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
                }
                return 0;
            });
        }

        return result;
    }, [players, filterCategory, searchQuery, sortConfig]);

    const renderSortHeader = (label, key) => {
        const isActive = sortConfig.key === key;
        return (
            <th 
                onClick={() => handleSort(key)} 
                className="players-setup__sortable-th"
                title={`Sort by ${label} (${isActive ? (sortConfig.direction === 'asc' ? 'Ascending → Click for Descending' : 'Descending → Click to Clear') : 'Click to Sort'})`}
            >
                <div className="players-setup__th-content">
                    <span>{label}</span>
                    {isActive ? (
                        sortConfig.direction === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-accent" />
                        ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-accent" />
                        )
                    ) : (
                        <ArrowUpDown className="w-3.5 h-3.5 players-setup__sort-icon--neutral" />
                    )}
                </div>
            </th>
        );
    };

    return (
        <div className="players-setup__content">
            <div className="players-setup__content-card">
                <div className="players-setup__header">
                    <h3 className="players-setup__header-title">Player Pool ({players.length})</h3>
                    
                    {/* Mobile Add Trigger */}
                    {!isCompleted && (
                        <Button 
                            onClick={() => { setEditingPlayer(null); setIsAddPlayerOpen(true); }} 
                            variant="primary" 
                            className="mobile-only"
                        >
                            <UserPlus className="w-4 h-4" /> Add Player
                        </Button>
                    )}
                </div>

                {/* Dynamic Filters Bar */}
                <div className="players-setup__filters-bar">
                    <div className="players-setup__filters-strip">
                        <button 
                            onClick={() => setFilterCategory('All')} 
                            className={`filter-btn ${filterCategory === 'All' ? 'filter-btn-active' : ''} players-setup__filter-btn`}
                        >
                            All
                        </button>
                        {categories.map(cat => (
                            <button 
                                key={cat} 
                                onClick={() => setFilterCategory(cat)} 
                                className={`filter-btn ${filterCategory === cat ? 'filter-btn-active' : ''} players-setup__filter-btn`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                    <div className="players-setup__search-wrapper">
                        <Search className="players-setup__search-icon" />
                        <input
                            type="text"
                            placeholder="Search name..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="input-field players-setup__search-input"
                        />
                    </div>
                </div>

                {sortedAndFiltered.length === 0 ? (
                    <div className="empty-table-state">No players found matching filter criteria.</div>
                ) : (
                    <>
                        {/* DESKTOP TABLE WITH INLINE EDIT SUPPORT */}
                        <div className="desktop-only players-setup__table-wrapper">
                            <table className="players-setup__table">
                                <thead>
                                    <tr>
                                        {renderSortHeader('Name', 'name')}
                                        {renderSortHeader('Role', 'role')}
                                        {renderSortHeader('Category', 'category')}
                                        {renderSortHeader('Base Price', 'basePrice')}
                                        {renderSortHeader('Status', 'status')}
                                        {!isCompleted && <th className="players-setup__action-col">Actions</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedAndFiltered.map(player => {
                                        const isInlineEditing = inlineEditingId === player._id;

                                        if (isInlineEditing) {
                                            return (
                                                <tr key={player._id} className="tr-inline-editing">
                                                    <td>
                                                        <input
                                                            type="text"
                                                            value={inlineData.name}
                                                            onChange={e => setInlineData({ ...inlineData, name: e.target.value })}
                                                            className="inline-edit-input"
                                                            placeholder="Player Name"
                                                            autoFocus
                                                            onKeyDown={e => {
                                                                if (e.key === 'Enter') handleSaveInlineEdit(player._id);
                                                                if (e.key === 'Escape') handleCancelInlineEdit();
                                                            }}
                                                        />
                                                    </td>
                                                    <td>
                                                        <select
                                                            value={inlineData.role}
                                                            onChange={e => setInlineData({ ...inlineData, role: e.target.value })}
                                                            className="inline-edit-select"
                                                        >
                                                            {roles.map(r => (
                                                                <option key={r} value={r}>{r}</option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                    <td>
                                                        <select
                                                            value={inlineData.category}
                                                            onChange={e => setInlineData({ ...inlineData, category: e.target.value })}
                                                            className="inline-edit-select"
                                                        >
                                                            {categories.map(c => (
                                                                <option key={c} value={c}>{c}</option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                    <td>
                                                        <div className="inline-edit-price-wrapper">
                                                            <span className="inline-edit-currency">₹</span>
                                                            <input
                                                                type="number"
                                                                value={inlineData.basePrice}
                                                                onChange={e => setInlineData({ ...inlineData, basePrice: Number(e.target.value) })}
                                                                className="inline-edit-input inline-edit-price"
                                                                onKeyDown={e => {
                                                                    if (e.key === 'Enter') handleSaveInlineEdit(player._id);
                                                                    if (e.key === 'Escape') handleCancelInlineEdit();
                                                                }}
                                                            />
                                                            <span className="inline-edit-currency">L</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        {player.isSold ? (
                                                            <Badge variant="success">SOLD</Badge>
                                                        ) : player.isUnsold ? (
                                                            <Badge variant="danger">UNSOLD</Badge>
                                                        ) : (
                                                            <Badge variant="info">OPEN</Badge>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <div className="players-setup__action-group">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleSaveInlineEdit(player._id)}
                                                                disabled={isInlineSaving}
                                                                className="inline-action-btn inline-action-btn--save"
                                                                title="Save Inline Edit"
                                                            >
                                                                <Check className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={handleCancelInlineEdit}
                                                                className="inline-action-btn inline-action-btn--cancel"
                                                                title="Cancel"
                                                            >
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        }

                                        return (
                                            <tr key={player._id} className="tr-hover">
                                                <td style={{ fontWeight: 'bold' }}>{player.name}</td>
                                                <td><Badge>{player.role}</Badge></td>
                                                <td><Badge>{player.category}</Badge></td>
                                                <td className="font-mono" style={{ fontWeight: 'bold' }}>₹{player.basePrice}L</td>
                                                <td>
                                                    {player.isSold ? (
                                                        <Badge variant="success">SOLD</Badge>
                                                    ) : player.isUnsold ? (
                                                        <Badge variant="danger">UNSOLD</Badge>
                                                    ) : (
                                                        <Badge variant="info">OPEN</Badge>
                                                    )}
                                                </td>
                                                {!isCompleted && (
                                                    <td>
                                                        <div className="players-setup__action-group">
                                                            <Button 
                                                                onClick={() => handleStartInlineEdit(player)} 
                                                                className="btn-icon" 
                                                                variant="secondary" 
                                                                style={{ color: 'var(--accent-light)', padding: 'var(--sp-1)' }} 
                                                                title="Inline Edit Player"
                                                            >
                                                                <Edit2 className="w-4 h-4" />
                                                            </Button>
                                                            <Button 
                                                                onClick={() => handleDeletePlayerLocal(player._id)} 
                                                                className="btn-icon" 
                                                                variant="secondary" 
                                                                style={{ color: 'var(--danger)', padding: 'var(--sp-1)' }} 
                                                                title="Delete Player"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* MOBILE CARDS WITH SLEEK ACTION BUTTONS */}
                        <div className="mobile-only players-setup__mobile-list">
                            {sortedAndFiltered.map(player => (
                                <div key={player._id} className="players-setup__mobile-card">
                                    <div className="players-setup__mobile-row">
                                        <div className="players-setup__mobile-left">
                                            <div className="players-setup__mobile-name">{player.name}</div>
                                            <div className="players-setup__mobile-meta">
                                                <span>{player.role}</span>
                                                <span className="meta-dot">•</span>
                                                <span>{player.category}</span>
                                            </div>
                                        </div>
                                        <div className="players-setup__mobile-right">
                                            <span className="players-setup__mobile-price font-mono">₹{player.basePrice}L</span>
                                            {!isCompleted && (
                                                <div className="players-setup__mobile-actions">
                                                    <button 
                                                        type="button"
                                                        onClick={() => {
                                                            setEditingPlayer(player);
                                                            setIsAddPlayerOpen(true);
                                                        }} 
                                                        className="mobile-action-btn mobile-action-btn--edit"
                                                        title="Edit Player"
                                                    >
                                                        <Edit2 className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button 
                                                        type="button"
                                                        onClick={() => handleDeletePlayerLocal(player._id)} 
                                                        className="mobile-action-btn mobile-action-btn--delete"
                                                        title="Delete Player"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
