import React from 'react';
import { LogOut } from 'lucide-react';
import CustomSelect from '@shared/components/Select/CustomSelect';
import Button from '@shared/components/Button';
import { localStore, STORAGE_KEYS } from '@services/storage';

/**
 * AppearanceSessionSettings - Handles workspace theme customization and session termination
 */
export default function AppearanceSessionSettings({ theme, setTheme, onLogout }) {
    return (
        <>
            {/* Appearance Settings */}
            <div className="settings-card">
                <h3 className="settings-card__title">Appearance & Theme</h3>
                <p className="settings-card__desc">
                    Customize your workspace contrast and aesthetic mode.
                </p>
                <div style={{ maxWidth: '280px', marginTop: '1rem' }}>
                    <CustomSelect
                        label="Interface Theme"
                        options={['dark', 'light']}
                        value={theme}
                        onChange={val => {
                            setTheme(val);
                            localStore.set(STORAGE_KEYS.THEME, val);
                        }}
                    />
                </div>
            </div>

            {/* Session Management */}
            <div className="settings-card">
                <h3 className="settings-card__title" style={{ color: 'var(--danger)' }}>Session Management</h3>
                <p className="settings-card__desc">
                    Securely disconnect your current session on this console.
                </p>
                <div style={{ marginTop: '1rem' }}>
                    <Button
                        onClick={onLogout}
                        variant="secondary"
                        style={{
                            color: 'var(--danger)',
                            borderColor: 'var(--danger-border, #fca5a5)',
                            backgroundColor: 'var(--danger-muted, #fef2f2)',
                            borderRadius: '9999px',
                            padding: '10px 20px',
                            fontWeight: '700'
                        }}
                    >
                        <LogOut className="w-4 h-4" /> Disconnect Session
                    </Button>
                </div>
            </div>
        </>
    );
}
