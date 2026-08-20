import React from 'react';
import { Clock, Shuffle, Play } from 'lucide-react';
import Button from '@shared/components/Button';
import Badge from '@shared/components/Badge';
import './IdleDashboard.css';

export default function IdleDashboard({
    data,
    soldPlayers,
    unsoldPlayers,
    queuePlayers,
    setStatusList,
    drawNextRandomPlayer,
    startPlayer
}) {
    return (
        <div className="live-console-workspace">
            <div className="live-player-header-card">
                <div className="idle-header-flex">
                    <div className="idle-header-icon-box">
                        <Clock className="w-6 h-6 idle-header-clock" />
                    </div>
                    <div>
                        <h1 className="brand-title idle-header-title">Live Auction Control Center</h1>
                        <p className="brand-subtitle idle-header-subtitle">Ready to run live bidding operations.</p>
                    </div>
                </div>
            </div>

            <div className="idle-dashboard-grid">
                {/* Bidding Launchpad / Recall Phase */}
                {!setStatusList.allCompleted ? (
                    <div className="card idle-card">
                        <div className="idle-card-header">
                            <h3 className="idle-card-title">
                                Current Set: <span className="idle-accent-text">{setStatusList.activeSet}</span>
                            </h3>
                            <Badge variant="info">IN PROGRESS</Badge>
                        </div>
                        <p className="idle-card-desc">
                            The active set must be fully processed before moving to the next. Remaining sets are locked to ensure fairness.
                        </p>

                        <div className="idle-set-box">
                            <span>Set Players Left:</span>
                            <span>{setStatusList.setPlayersCount}</span>
                        </div>

                        <div className="idle-action-footer">
                            <Button
                                onClick={drawNextRandomPlayer}
                                variant="primary"
                                className="btn-w-full idle-draw-btn"
                                disabled={setStatusList.setPlayersCount === 0}
                            >
                                <Shuffle className="w-5 h-5" /> Draw Next Random Player
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="card idle-card">
                        <div className="idle-card-header">
                            <h3 className="idle-card-title idle-danger-title">
                                Unsold Recall Phase
                            </h3>
                            <Badge variant="danger">RECALL OPEN</Badge>
                        </div>
                        <p className="idle-card-desc">
                            All regular sets completed. Click any unsold player below to start a final bidding round.
                        </p>

                        <div className="idle-unsold-scroll">
                            {unsoldPlayers.map(player => (
                                <div
                                    key={player._id}
                                    onClick={() => startPlayer(player)}
                                    className="idle-unsold-item"
                                >
                                    <div className="idle-unsold-info">
                                        <div className="idle-unsold-name">{player.name}</div>
                                        <div className="idle-unsold-meta">{player.role} • ₹{player.basePrice}L</div>
                                    </div>
                                    <div className="idle-unsold-play-badge">
                                        <Play className="w-4 h-4 text-danger fill-current" />
                                    </div>
                                </div>
                            ))}
                            {unsoldPlayers.length === 0 && (
                                <div className="idle-unsold-empty">
                                    No unsold players remaining to recall.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Telemetry */}
                <div className="card idle-card">
                    <h3 className="idle-card-title">Auction Status Summary</h3>
                    <div className="idle-telemetry-grid">
                        <div className="stats-matrix-card idle-telemetry-card">
                            <div className="stats-matrix-label idle-telemetry-label">Teams</div>
                            <div className="stats-matrix-value idle-telemetry-val">{data.teams.length}</div>
                        </div>
                        <div className="stats-matrix-card idle-telemetry-card">
                            <div className="stats-matrix-label idle-telemetry-label">Sold</div>
                            <div className="stats-matrix-value idle-telemetry-val text-success">{soldPlayers.length}</div>
                        </div>
                        <div className="stats-matrix-card idle-telemetry-card">
                            <div className="stats-matrix-label idle-telemetry-label">Unsold</div>
                            <div className="stats-matrix-value idle-telemetry-val text-danger">{unsoldPlayers.length}</div>
                        </div>
                        <div className="stats-matrix-card idle-telemetry-card">
                            <div className="stats-matrix-label idle-telemetry-label">Pool Left</div>
                            <div className="stats-matrix-value idle-telemetry-val">{queuePlayers.length}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
