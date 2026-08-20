import React from 'react';
import { Play, AlertCircle, CheckCircle, Users, X } from 'lucide-react';
import './SidebarTabNav.css';

/**
 * SidebarTabNav - Header and 4-way tab navigation for the Auctioneer Controls Sidebar
 */
export default function SidebarTabNav({
    sidebarTab,
    setSidebarTab,
    onClose
}) {
    const tabs = [
        { id: 'queue', icon: Play, label: 'Queue' },
        { id: 'unsold', icon: AlertCircle, label: 'Unsold' },
        { id: 'sold', icon: CheckCircle, label: 'Sold' },
        { id: 'teams', icon: Users, label: 'Teams' }
    ];

    return (
        <>
            <div className="sidebar__header">
                <div className="sidebar__header-title">
                    {sidebarTab === 'teams' ? 'Team Standings' : 'Player Lists'}
                </div>
                <button onClick={onClose} className="sidebar__close-btn" title="Close Menu">
                    <X className="w-4 h-4" />
                </button>
            </div>

            <div className="sidebar__tabs">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setSidebarTab(tab.id)}
                        className={`sidebar__tab-btn ${sidebarTab === tab.id ? 'sidebar__tab-btn--active' : ''}`}
                    >
                        <tab.icon />
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>
        </>
    );
}
