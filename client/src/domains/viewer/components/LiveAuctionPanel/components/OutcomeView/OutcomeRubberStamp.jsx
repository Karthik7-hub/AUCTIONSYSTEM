import React from 'react';

/**
 * OutcomeRubberStamp - Giant Broadcast-grade Stencil Rubber Stamp Badge (SOLD / UNSOLD).
 * 
 * Features:
 * - Large, dominant proportions (3.6rem - 4.2rem) with double-bordered distressed ink frame.
 * - High-impact slam animation on Hit 3 (stage >= 3).
 * - Emerald (#22c55e) for SOLD, Crimson Red (#ef4444) for UNSOLD.
 */
export default function OutcomeRubberStamp({ isSold, stage = 5 }) {
    const isSlammed = stage >= 3;

    return (
        <div className={`live-auction__rubber-stamp-container ${isSlammed ? 'stamp-slammed' : ''} ${isSold ? 'rubber-stamp--sold' : 'rubber-stamp--unsold'}`}>
            <div className="live-auction__rubber-stamp-outer-box">
                <div className="live-auction__rubber-stamp-inner-box">
                    <span className="live-auction__rubber-stamp-title">
                        {isSold ? 'SOLD' : 'UNSOLD'}
                    </span>
                </div>
            </div>
        </div>
    );
}
