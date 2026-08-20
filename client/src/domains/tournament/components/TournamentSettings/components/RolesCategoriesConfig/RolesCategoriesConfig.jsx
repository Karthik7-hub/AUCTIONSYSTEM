import React from 'react';
import { Plus, X, Save } from 'lucide-react';
import Input from '@shared/components/Input';
import Button from '@shared/components/Button';
import './RolesCategoriesConfig.css';

/**
 * RolesCategoriesConfig - Editor for customizable player roles and set categories
 */
export default function RolesCategoriesConfig({
    localRoles,
    newRoleText,
    setNewRoleText,
    handleAddRole,
    handleRemoveRole,
    localCategories,
    newCategoryText,
    setNewCategoryText,
    handleAddCategory,
    handleRemoveCategory,
    handleSaveConfigurations,
    isSavingConfig
}) {
    return (
        <div className="settings-card">
            <h3 className="settings-card__title">Tournament Configurations</h3>
            <p className="settings-card__desc">
                Customize playing roles and sets/categories available when registering players.
            </p>

            <div className="settings-section" style={{ marginBottom: '1.5rem' }}>
                <label className="settings-label">Player Playing Roles</label>
                <div className="settings-tags-list">
                    {localRoles.map(role => (
                        <span key={role} className="settings-tag">
                            {role}
                            <button 
                                type="button" 
                                onClick={() => handleRemoveRole(role)} 
                                className="settings-tag__remove"
                                title={`Remove ${role}`}
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </span>
                    ))}
                </div>
                <div className="settings-tag-add-row">
                    <Input 
                        value={newRoleText} 
                        onChange={e => setNewRoleText(e.target.value)} 
                        placeholder="Add new role (e.g. Wicketkeeper)..." 
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddRole(); } }}
                    />
                    <Button onClick={handleAddRole} variant="secondary" size="md" className="settings-tag-add-btn">
                        <Plus className="w-4 h-4" /> Add
                    </Button>
                </div>
            </div>

            <div className="settings-section">
                <label className="settings-label">Player Sets / Categories</label>
                <div className="settings-tags-list">
                    {localCategories.map(cat => (
                        <span key={cat} className="settings-tag">
                            {cat}
                            <button 
                                type="button" 
                                onClick={() => handleRemoveCategory(cat)} 
                                className="settings-tag__remove"
                                title={`Remove ${cat}`}
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </span>
                    ))}
                </div>
                <div className="settings-tag-add-row">
                    <Input 
                        value={newCategoryText} 
                        onChange={e => setNewCategoryText(e.target.value)} 
                        placeholder="Add new category (e.g. Set 5)..." 
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddCategory(); } }}
                    />
                    <Button onClick={handleAddCategory} variant="secondary" size="md" className="settings-tag-add-btn">
                        <Plus className="w-4 h-4" /> Add
                    </Button>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
                <Button
                    onClick={handleSaveConfigurations}
                    variant="primary"
                    size="md"
                    disabled={isSavingConfig}
                    style={{ borderRadius: '9999px', padding: '10px 24px', fontWeight: '700' }}
                >
                    <Save className="w-4 h-4" />
                    <span>{isSavingConfig ? 'Saving...' : 'Save Configurations'}</span>
                </Button>
            </div>
        </div>
    );
}
