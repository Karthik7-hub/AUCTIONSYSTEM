import React from 'react';
import { Zap, CheckCircle, Archive, Search } from 'lucide-react';
import Input from '@shared/components/Input';
import AuctionCard from '../AuctionCard/AuctionCard';
import './AuctionCardList.css';

export default function AuctionCardList({
    auctions = [],
    archivedAuctions = [],
    filteredAuctions = [],
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    onToggleStatus,
    onEdit,
    onOpenImport,
    onExportPlayers,
    onExportTeams,
    onNavigate,
    onArchive,
    onRestore,
    onDelete
}) {
    const activeCount = auctions.filter(a => a.isActive !== false && a.status !== 'completed').length;
    const completedCount = auctions.filter(a => a.isActive === false || a.status === 'completed').length;
    const archivedCount = archivedAuctions.length;

    return (
        <>
            {/* Navigation Tabs & Search */}
            <div className="super-nav-bar">
                <div className="nav-tabs">
                    <button
                        onClick={() => setActiveTab('active')}
                        className={`nav-tab-btn ${activeTab === 'active' ? 'nav-tab-btn-active' : ''}`}
                    >
                        <Zap className="w-4 h-4" /> Active ({activeCount})
                    </button>
                    <button
                        onClick={() => setActiveTab('completed')}
                        className={`nav-tab-btn ${activeTab === 'completed' ? 'nav-tab-btn-active' : ''}`}
                    >
                        <CheckCircle className="w-4 h-4" /> Completed ({completedCount})
                    </button>
                    <button
                        onClick={() => setActiveTab('archived')}
                        className={`nav-tab-btn ${activeTab === 'archived' ? 'nav-tab-btn-active' : ''}`}
                    >
                        <Archive className="w-4 h-4" /> Archived ({archivedCount})
                    </button>
                </div>

                <Input
                    placeholder="Search tournaments..."
                    icon={Search}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* Auction Cards Grid */}
            <div className="super-dashboard-grid">
                {filteredAuctions.map(auction => (
                    <AuctionCard
                        key={auction._id}
                        auction={auction}
                        activeTab={activeTab}
                        onToggleStatus={onToggleStatus}
                        onEdit={onEdit}
                        onOpenImport={onOpenImport}
                        onExportPlayers={onExportPlayers}
                        onExportTeams={onExportTeams}
                        onNavigate={onNavigate}
                        onArchive={onArchive}
                        onRestore={onRestore}
                        onDelete={onDelete}
                    />
                ))}

                {filteredAuctions.length === 0 && (
                    <div className="empty-table-state super-empty-border">
                        {searchQuery
                            ? 'No matching tournaments found.'
                            : activeTab === 'active'
                                ? 'No active tournaments found. Create one above.'
                                : activeTab === 'completed'
                                    ? 'No completed tournaments found.'
                                    : 'No archived tournaments found.'}
                    </div>
                )}
            </div>
        </>
    );
}
