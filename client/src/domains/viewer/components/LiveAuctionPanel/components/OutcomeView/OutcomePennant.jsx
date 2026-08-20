import React from 'react';

/**
 * OutcomePennant - Role pennant badge attached to top right corner of Player Outcome Card
 */
export default function OutcomePennant({ role }) {
    const uppercaseRole = role?.toUpperCase() || 'ALL ROUNDER';
    let lines = ['ALL', 'ROUNDER'];
    
    if (uppercaseRole.includes('WICKET') || uppercaseRole.includes('KEEPER')) {
        lines = ['WICKET', 'KEEPER'];
    } else if (uppercaseRole.includes('BAT')) {
        lines = ['BATTER'];
    } else if (uppercaseRole.includes('BOWL')) {
        lines = ['BOWLER'];
    } else if (!uppercaseRole.includes('ALL')) {
        const parts = uppercaseRole.split(/\s+/);
        lines = parts.length > 1 ? [parts[0], parts.slice(1).join(' ')] : [uppercaseRole];
    }

    return (
        <div className="live-auction__outcome-pennant-badge">
            <div className="live-auction__outcome-pennant-content">
                <span className="pennant-line">{lines[0]}</span>
                {lines[1] && <span className="pennant-line">{lines[1]}</span>}
                <div className="pennant-cyan-glow-line"></div>
            </div>
        </div>
    );
}
