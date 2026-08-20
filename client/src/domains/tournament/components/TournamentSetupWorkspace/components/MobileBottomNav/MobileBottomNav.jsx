import React from 'react';
import './MobileBottomNav.css';

/**
 * MobileBottomNav - Sticky 4-tab bottom navigation bar for mobile devices
 */
export default function MobileBottomNav({ navTabs, activeTab, setActiveTab }) {
    return (
        <nav className="setup-mobile-bottom-nav">
            {navTabs.map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`setup-mobile-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
                >
                    <tab.icon />
                    <span>{tab.id.charAt(0).toUpperCase() + tab.id.slice(1)}</span>
                </button>
            ))}
        </nav>
    );
}
