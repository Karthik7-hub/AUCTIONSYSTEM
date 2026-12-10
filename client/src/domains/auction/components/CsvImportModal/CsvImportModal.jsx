import React from 'react';
import { Upload, Download, AlertTriangle, CheckCircle } from 'lucide-react';
import Modal from '@shared/components/Modal';
import Button from '@shared/components/Button';
import { downloadSampleCSV } from '../../utils/csvParser';
import './CsvImportModal.css';

export default function CsvImportModal({
    isOpen,
    onClose,
    csvModal,
    onFileChange,
    onExecuteImport,
    theme = 'dark'
}) {
    if (!isOpen || !csvModal) return null;

    const parsedRows = csvModal.parsedRows || [];
    const validationErrors = csvModal.validationErrors || [];

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Bulk Import ${csvModal.type === 'players' ? 'Players' : 'Teams'} via CSV`}
            headerGlowIcon={Upload}
            maxWidth="48rem"
            theme={theme}
            footer={
                csvModal.importSummary ? (
                    <Button onClick={onClose} variant="primary">Done</Button>
                ) : (
                    <>
                        <Button onClick={onClose} variant="secondary">Cancel</Button>
                        <Button
                            onClick={onExecuteImport}
                            variant="primary"
                            disabled={parsedRows.length === 0 || csvModal.isUploading}
                        >
                            {csvModal.isUploading ? 'Importing...' : `Import ${parsedRows.length} Valid Rows`}
                        </Button>
                    </>
                )
            }
        >
            <div className="csv-modal-content">
                {/* Top Template Action Bar */}
                <div className="csv-actions-top">
                    <div>
                        <p style={{ margin: 0, fontWeight: 'bold' }}>Need a template?</p>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {csvModal.type === 'players'
                                ? 'Columns: Name, Role, Category, Base Price, PhotoUrl (optional)'
                                : 'Columns: Team Name, Budget, Color, LogoText, PhotoUrl (optional)'}
                        </p>
                    </div>
                    <Button onClick={() => downloadSampleCSV(csvModal.type)} variant="secondary" style={{ fontSize: '0.85rem' }}>
                        <Download className="w-4 h-4" /> Download Sample CSV
                    </Button>
                </div>

                {!csvModal.importSummary && (
                    <>
                        {/* Dropzone */}
                        <label className="csv-dropzone">
                            <Upload className="w-8 h-8 text-blue-400" style={{ margin: '0 auto var(--sp-2)' }} />
                            <p style={{ margin: 0, fontWeight: 'bold' }}>
                                {csvModal.fileName ? `Selected: ${csvModal.fileName}` : 'Click or Drag CSV File Here'}
                            </p>
                            <p style={{ margin: 'var(--sp-1) 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                Supports .csv files
                            </p>
                            <input type="file" accept=".csv" onChange={onFileChange} style={{ display: 'none' }} />
                        </label>

                        {/* Row Errors Box if any */}
                        {validationErrors.length > 0 && (
                            <div className="csv-errors-list">
                                <p style={{ margin: '0 0 var(--sp-1)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <AlertTriangle className="w-4 h-4" /> {validationErrors.length} Row Validation Errors (Skipped):
                                </p>
                                <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                                    {validationErrors.map((err, idx) => (
                                        <li key={idx}>Row {err.row}: {err.error}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Parsed Rows Preview Table */}
                        {parsedRows.length > 0 && (
                            <div>
                                <p style={{ margin: '0 0 var(--sp-2)', fontWeight: 'bold', color: 'var(--success)' }}>
                                    ✓ Previewing {parsedRows.length} Valid Rows Ready for Import:
                                </p>
                                <div className="csv-preview-table-wrapper">
                                    <table className="csv-preview-table">
                                        <thead>
                                            {csvModal.type === 'players' ? (
                                                <tr>
                                                    <th>Row #</th>
                                                    <th>Name</th>
                                                    <th>Role</th>
                                                    <th>Category</th>
                                                    <th>Base Price</th>
                                                    <th>Photo URL</th>
                                                </tr>
                                            ) : (
                                                <tr>
                                                    <th>Row #</th>
                                                    <th>Team Name</th>
                                                    <th>Budget</th>
                                                    <th>Color</th>
                                                    <th>Logo Text</th>
                                                    <th>Photo URL</th>
                                                </tr>
                                            )}
                                        </thead>
                                        <tbody>
                                            {parsedRows.map((row, idx) => (
                                                <tr key={idx}>
                                                    <td>{row.rowNumber}</td>
                                                    <td>{row.name}</td>
                                                    {csvModal.type === 'players' ? (
                                                        <>
                                                            <td>{row.role}</td>
                                                            <td>{row.category}</td>
                                                            <td>{row.basePrice}</td>
                                                            <td className="csv-preview-photo-cell" title={row.photoUrl || ''}>
                                                                {row.photoUrl || '—'}
                                                            </td>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <td>{row.budget}</td>
                                                            <td>
                                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                                                    <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: row.color || '#3B82F6' }}></span>
                                                                    {row.color}
                                                                </span>
                                                            </td>
                                                            <td>{row.logoText || '-'}</td>
                                                            <td className="csv-preview-photo-cell" title={row.photoUrl || ''}>
                                                                {row.photoUrl || '—'}
                                                            </td>
                                                        </>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Import Summary Results View */}
                {csvModal.importSummary && (
                    <div className="csv-summary-box">
                        <h3 style={{ margin: '0 0 var(--sp-2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <CheckCircle className="w-5 h-5" /> Import Results Summary
                        </h3>
                        <p style={{ margin: '0 0 var(--sp-1)', fontSize: '1rem', fontWeight: 'bold' }}>
                            ✓ {csvModal.importSummary.importedCount} {csvModal.type === 'players' ? 'Players' : 'Teams'} Successfully Imported
                        </p>
                        {csvModal.importSummary.failedCount > 0 && (
                            <div style={{ marginTop: 'var(--sp-2)' }}>
                                <p style={{ margin: '0 0 var(--sp-1)', color: 'var(--danger)' }}>
                                    ✗ {csvModal.importSummary.failedCount} Failed / Skipped Rows
                                </p>
                                {Array.isArray(csvModal.importSummary.errors) && csvModal.importSummary.errors.length > 0 && (
                                    <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.85rem', color: 'var(--danger)' }}>
                                        {csvModal.importSummary.errors.map((err, idx) => (
                                            <li key={idx}>Row {err.row}: {err.error}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </Modal>
    );
}
