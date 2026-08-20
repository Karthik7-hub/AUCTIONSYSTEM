import React from 'react';
import Badge from '@shared/components/Badge';
import './QueueView.css';

/**
 * QueueView - Displays upcoming lot queue grouped by sets with active/locked category headers
 */
export default function QueueView({
    queuePlayers,
    categoryOrder,
    groupedQueue,
    setStatusList,
    config,
    startPlayer
}) {
    if (queuePlayers.length === 0) {
        return <div className="sidebar__empty-state">Queue Empty</div>;
    }

    return (
        <div className="sidebar__list">
            {categoryOrder.map(category => {
                const players = groupedQueue[category];
                if (!players || players.length === 0) return null;

                const setStatus = setStatusList?.statuses?.[category];

                return (
                    <div key={category} className="sidebar__category-group animate-slide-in-left">
                        <div
                            className={`sidebar__category-side ${setStatus === 'active' ? 'sidebar__category-side--active' : ''} ${setStatus === 'locked' ? 'sidebar__category-side--locked' : ''}`}
                        >
                            <span className={`sidebar__category-text ${setStatus === 'active' ? 'sidebar__category-text--active' : ''}`}>
                                {category} ({players.length})
                            </span>
                        </div>

                        <div className="sidebar__category-list">
                            {players.map(p => {
                                const isClickable = !config?.isStrictRandom && setStatus === 'active';
                                return (
                                    <div
                                        key={p._id}
                                        onClick={isClickable ? () => startPlayer(p) : null}
                                        className={`sidebar__card ${setStatus === 'locked' ? 'sidebar__card--locked' : ''} ${setStatus === 'active' ? 'sidebar__card--active' : ''} ${isClickable ? 'sidebar__card--clickable' : ''}`}
                                    >
                                        <div className="sidebar__card-row">
                                            <div className={`sidebar__card-title ${setStatus === 'locked' ? 'sidebar__card-title--locked' : ''}`}>{p.name}</div>
                                            {setStatus === 'locked' && (
                                                <span className="sidebar__card-status sidebar__card-status--locked">Locked</span>
                                            )}
                                            {setStatus === 'active' && (
                                                <span className="sidebar__card-status sidebar__card-status--active">
                                                    {config?.isStrictRandom ? 'Draw Pool' : 'Pick Player'}
                                                </span>
                                            )}
                                        </div>
                                        <div className="sidebar__card-sub">
                                            <Badge variant={setStatus === 'locked' ? 'secondary' : 'primary'}>{p.role}</Badge>
                                            <span className={`sidebar__card-value ${setStatus === 'locked' ? 'sidebar__card-value--locked' : ''}`}>₹{p.basePrice}L</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
