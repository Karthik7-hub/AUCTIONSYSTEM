import React from 'react';
import { Shield, Plus, LogOut } from 'lucide-react';
import Button from '@shared/components/Button';
import './SuperAdminHeader.css';

/**
 * SuperAdminHeader - Top control center banner for Super Admin dashboard
 */
export default function SuperAdminHeader({ activeAuctionsCount, onOpenCreate, onLogout }) {
    return (
        <div className="super-dashboard-header">
            <div className="super-dashboard-title-row">
                <div className="super-title-row-icon-bg">
                    <Shield className="w-6 h-6" />
                </div>
                <div>
                    <h1 className="super-dashboard-title">System Control Center</h1>
                    <p className="super-dashboard-subtitle">
                        {activeAuctionsCount} active tournament instances running
                    </p>
                </div>
            </div>

            <div className="super-header-btn-row">
                <Button onClick={onOpenCreate} variant="primary">
                    <Plus className="w-4 h-4" /> Create Tournament
                </Button>
                <Button onClick={onLogout} variant="secondary" className="btn-icon" title="Sign out">
                    <LogOut className="w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}
