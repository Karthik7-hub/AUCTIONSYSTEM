import React from 'react';
import {
    Power,
    Archive,
    Key,
    Edit2,
    Layers,
    Users,
    Clock,
    Upload,
    Download,
    Eye,
    Settings,
    Gavel,
    RotateCcw,
    Trash2
} from 'lucide-react';
import Button from '@shared/components/Button';
import Badge from '@shared/components/Badge';
import './AuctionCard.css';

export default function AuctionCard({
    auction,
    activeTab,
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
    const isArchived = activeTab === 'archived';
    const currentStatus = auction.status || (auction.isActive ? 'live' : 'completed');
    const variant = currentStatus === 'draft' ? 'info' : (currentStatus === 'completed' ? 'danger' : 'success');
    const label = currentStatus === 'draft' ? 'Draft' : (currentStatus === 'completed' ? 'Completed' : 'Live');

    return (
        <div className="super-auction-card">
            <div className="super-card-header-line">
                <div className="super-card-title-row">
                    {!isArchived ? (
                        <Badge
                            onClick={() => onToggleStatus(auction)}
                            variant={variant}
                            title="Click to Cycle Status (Draft → Live → Completed)"
                            style={{ cursor: 'pointer' }}
                        >
                            <Power className="w-3 h-3" style={{ marginRight: 'var(--space-1.5)' }} />
                            {label}
                        </Badge>
                    ) : (
                        <Badge variant="secondary">
                            <Archive className="w-3 h-3" style={{ marginRight: 'var(--space-1.5)' }} /> Archived
                        </Badge>
                    )}
                    <h2 className="super-auction-card-title">{auction.name}</h2>
                </div>

                <div className="super-card-badge-grid">
                    <div><Layers className="w-4 h-4 text-blue-400" /> {auction.categories?.length || 0} Cats</div>
                    <div><Users className="w-4 h-4 text-purple-400" /> {auction.roles?.length || 0} Roles</div>
                    <div><Clock className="w-4 h-4 text-amber-400" /> {new Date(auction.date).toLocaleDateString()}</div>
                </div>

                {/* CSV Actions Bar for Active / Completed Auctions */}
                {!isArchived && (
                    <div className="super-auction-csv-row">
                        {currentStatus !== 'completed' && (
                            <>
                                <Button onClick={() => onOpenImport(auction, 'players')} variant="secondary" style={{ fontSize: '0.75rem', padding: '4px 8px' }}>
                                    <Upload className="w-3 h-3" /> + Players CSV
                                </Button>
                                <Button onClick={() => onOpenImport(auction, 'teams')} variant="secondary" style={{ fontSize: '0.75rem', padding: '4px 8px' }}>
                                    <Upload className="w-3 h-3" /> + Teams CSV
                                </Button>
                            </>
                        )}
                        <Button onClick={() => onExportPlayers(auction)} variant="secondary" style={{ fontSize: '0.75rem', padding: '4px 8px' }}>
                            <Download className="w-3 h-3" /> Export Players
                        </Button>
                        <Button onClick={() => onExportTeams(auction)} variant="secondary" style={{ fontSize: '0.75rem', padding: '4px 8px' }}>
                            <Download className="w-3 h-3" /> Export Teams
                        </Button>
                    </div>
                )}
            </div>

            {/* Card Main Actions */}
            <div className="super-auction-actions">
                {!isArchived ? (
                    <>
                        <Button onClick={() => onNavigate(auction, 'viewer')} variant="secondary" title="View Public Arena">
                            <Eye className="w-4 h-4" /> Viewer
                        </Button>
                        <Button onClick={() => onNavigate(auction, 'setup')} variant="secondary" title="Host Setup Dashboard">
                            <Settings className="w-4 h-4" /> Setup
                        </Button>
                        <Button onClick={() => onNavigate(auction, 'live')} variant="primary" title="Auctioneer Bidding Console">
                            <Gavel className="w-4 h-4" /> Auctioneer
                        </Button>
                        <Button onClick={() => onEdit(auction)} variant="secondary" title="Edit Config">
                            <Edit2 className="w-4 h-4" /> Edit
                        </Button>
                        <Button onClick={() => onArchive(auction)} variant="secondary" title="Archive Tournament">
                            <Archive className="w-4 h-4" /> Archive
                        </Button>
                    </>
                ) : (
                    <>
                        <Button onClick={() => onRestore(auction)} variant="primary">
                            <RotateCcw className="w-4 h-4" /> Restore
                        </Button>
                        <Button onClick={() => onDelete(auction._id)} variant="danger">
                            <Trash2 className="w-4 h-4" /> Delete
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}
