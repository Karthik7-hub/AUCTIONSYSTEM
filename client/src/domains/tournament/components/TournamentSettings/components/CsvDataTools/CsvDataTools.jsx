import React from 'react';
import { Download, Upload, FileSpreadsheet, Users } from 'lucide-react';
import Button from '@shared/components/Button';
import './CsvDataTools.css';

/**
 * CsvDataTools - Data export and sample template download cards for Players & Teams
 */
export default function CsvDataTools({
    handleExportPlayersCSV,
    handleExportTeamsCSV,
    handleDownloadPlayerTemplate,
    handleDownloadTeamTemplate,
    onOpenImport,
    isCompleted = false
}) {
    return (
        <div className="settings-card">
            <h3 className="settings-card__title">Data Management & CSV</h3>
            <p className="settings-card__desc">
                Export tournament player pools and team rosters or import bulk batches via structured CSV files.
            </p>

            <div className="settings-csv-grid">
                {/* 1. Export Players Card */}
                <div className="settings-csv-card">
                    <div className="settings-csv-card__header">
                        <div className="settings-csv-card__icon-box" style={{ backgroundColor: 'var(--accent-muted)', border: '1px solid var(--accent-border)' }}>
                            <Download className="w-5 h-5 text-accent" />
                        </div>
                        <div>
                            <h4 className="settings-csv-card__title">Export Players</h4>
                            <p className="settings-csv-card__desc">Download full roster with sales data.</p>
                        </div>
                    </div>
                    <Button onClick={handleExportPlayersCSV} variant="secondary" size="md" className="settings-csv-btn">
                        <Download className="w-4 h-4" /> Download Player CSV
                    </Button>
                </div>

                {/* 2. Player CSV Tools Card */}
                <div className="settings-csv-card">
                    <div className="settings-csv-card__header">
                        <div className="settings-csv-card__icon-box" style={{ backgroundColor: 'var(--success-muted)', border: '1px solid var(--success-border)' }}>
                            <FileSpreadsheet className="w-5 h-5 text-success" />
                        </div>
                        <div>
                            <h4 className="settings-csv-card__title">Player Import Tools</h4>
                            <p className="settings-csv-card__desc">Download template or import batch.</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.65rem' }}>
                        <Button onClick={handleDownloadPlayerTemplate} variant="secondary" size="md" className="settings-csv-btn" style={{ flex: 1 }}>
                            Template
                        </Button>
                        {onOpenImport && !isCompleted && (
                            <Button onClick={() => onOpenImport('players')} variant="primary" size="md" className="settings-csv-btn" style={{ flex: 1 }}>
                                <Upload className="w-4 h-4" /> Import Players
                            </Button>
                        )}
                    </div>
                </div>

                {/* 3. Export Teams Card */}
                <div className="settings-csv-card">
                    <div className="settings-csv-card__header">
                        <div className="settings-csv-card__icon-box" style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', border: '1px solid rgba(168, 85, 247, 0.3)' }}>
                            <Users className="w-5 h-5" style={{ color: '#a855f7' }} />
                        </div>
                        <div>
                            <h4 className="settings-csv-card__title">Export Teams</h4>
                            <p className="settings-csv-card__desc">Download team budgets and spend data.</p>
                        </div>
                    </div>
                    <Button onClick={handleExportTeamsCSV} variant="secondary" size="md" className="settings-csv-btn">
                        <Download className="w-4 h-4" /> Download Team CSV
                    </Button>
                </div>

                {/* 4. Team CSV Tools Card */}
                <div className="settings-csv-card">
                    <div className="settings-csv-card__header">
                        <div className="settings-csv-card__icon-box" style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                            <FileSpreadsheet className="w-5 h-5 text-warning" />
                        </div>
                        <div>
                            <h4 className="settings-csv-card__title">Team Import Tools</h4>
                            <p className="settings-csv-card__desc">Download template or import batch.</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.65rem' }}>
                        <Button onClick={handleDownloadTeamTemplate} variant="secondary" size="md" className="settings-csv-btn" style={{ flex: 1 }}>
                            Template
                        </Button>
                        {onOpenImport && !isCompleted && (
                            <Button onClick={() => onOpenImport('teams')} variant="primary" size="md" className="settings-csv-btn" style={{ flex: 1 }}>
                                <Upload className="w-4 h-4" /> Import Teams
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
