import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Routes, Route, Navigate } from 'react-router-dom';

import Login from '@pages/Auctioneer/Login/Login';
import AuctioneerSetupPage from '@pages/Auctioneer/AuctioneerSetupPage';
import AuctioneerLivePage from '@pages/Auctioneer/AuctioneerLivePage';
import ViewerPage from '@pages/Viewer/ViewerPage';

import { getAuctionInit } from '@domains/auction';
import {
    verifyStoredToken,
    verifyStoredSuperAdminToken,
    getAccessToken,
    getSuperAdminAccessToken,
    clearTokens,
    setActiveAuctionId,
    setSlugMapping
} from '@domains/authentication';

import { createSocketClient, SOCKET_EVENTS } from '@services/socket';
import Loader from '@shared/components/Loader';

// Auth guard: redirects to login sub-route if not authenticated
function ProtectedRoute({ isAuthenticated, slug, children }) {
    if (!isAuthenticated) {
        return <Navigate to={`/auction/${slug}/login`} replace />;
    }
    return children;
}

export default function AuctionLayout() {
    const { auctionId } = useParams();
    const navigate = useNavigate();

    const [socket, setSocket] = useState(null);
    const [teamsById, setTeamsById] = useState({});
    const [playersById, setPlayersById] = useState({});
    const [orderedPlayerIds, setOrderedPlayerIds] = useState([]);
    const [liveState, setLiveState] = useState({ currentBid: 0, leadingTeamId: null, currentPlayerId: null, status: 'IDLE' });
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [config, setConfig] = useState({ categories: [], roles: [] });
    const [isLoading, setIsLoading] = useState(true);
    const [isNotFound, setIsNotFound] = useState(false);
    const [actualId, setActualId] = useState(null);
    const lastSeenVersion = useRef(0);

    // Memoize the array conversions so children get stable array references and only re-render when needed
    const teams = useMemo(() => Object.values(teamsById), [teamsById]);
    const players = useMemo(() =>
        orderedPlayerIds.map(id => playersById[id]).filter(Boolean),
        [orderedPlayerIds, playersById]
    );

    const data = useMemo(() => ({ teams, players }), [teams, players]);

    useEffect(() => {
        const newSocket = createSocketClient();
        setSocket(newSocket);

        const loadData = async () => {
            try {
                const res = await getAuctionInit(auctionId);
                const initTeams = res.data.teams || [];
                const initPlayers = res.data.players || [];

                // Normalize Teams
                const tMap = {};
                initTeams.forEach(t => { tMap[t._id] = t; });
                setTeamsById(tMap);

                // Normalize Players
                const pMap = {};
                initPlayers.forEach(p => { pMap[p._id] = p; });
                setPlayersById(pMap);
                setOrderedPlayerIds(initPlayers.map(p => p._id));

                if (res.data.liveState) {
                    setLiveState(res.data.liveState);
                    if (typeof res.data.liveState.version === 'number') {
                        lastSeenVersion.current = res.data.liveState.version;
                    }
                }
                if (res.data.config) {
                    setConfig(res.data.config);
                    const resolvedId = res.data.config._id;
                    setActualId(resolvedId);

                    setActiveAuctionId(resolvedId);
                    if (res.data.config.slug) {
                        setSlugMapping(res.data.config.slug, resolvedId);
                    }

                    // Verify session with server (Host token or Super Admin token)
                    let authenticated = false;
                    try {
                        await verifyStoredToken(resolvedId);
                        authenticated = true;
                    } catch (hostErr) {
                        // If no valid host token, check if user has an active super admin session
                        if (hostErr.response?.status === 401 || hostErr.message === 'No token') {
                            try {
                                await verifyStoredSuperAdminToken();
                                authenticated = true;
                            } catch {
                                clearTokens(resolvedId);
                                authenticated = false;
                            }
                        } else {
                            console.error('Session verification network/server failure:', hostErr);
                        }
                    }
                    setIsAuthenticated(authenticated);
                }
                setIsNotFound(false);
            } catch (err) {
                console.warn(`Auction "${auctionId}" not found or archived:`, err.response?.data?.error || err.message);
                setIsNotFound(true);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();

        // --- GRANULAR EVENT LISTENERS FOR O(1) INCREMENTAL SYNC ---
        newSocket.on(SOCKET_EVENTS.TEAM_UPDATED, ({ team }) => {
            setTeamsById(prev => ({ ...prev, [team._id]: team }));
        });

        newSocket.on(SOCKET_EVENTS.TEAM_DELETED, ({ teamId, resetPlayerIds }) => {
            setTeamsById(prev => {
                const copy = { ...prev };
                delete copy[teamId];
                return copy;
            });
            if (resetPlayerIds?.length) {
                setPlayersById(prev => {
                    const copy = { ...prev };
                    resetPlayerIds.forEach(id => {
                        if (copy[id]) {
                            copy[id] = { ...copy[id], isSold: false, isUnsold: false, soldTo: null, soldPrice: 0, soldAt: null, bidHistory: [] };
                        }
                    });
                    return copy;
                });
            }
        });

        newSocket.on(SOCKET_EVENTS.PLAYER_UPDATED, ({ player, roles, categories }) => {
            if (player) {
                setPlayersById(prev => ({ ...prev, [player._id]: player }));
                setOrderedPlayerIds(prev => prev.includes(player._id) ? prev : [...prev, player._id]);
            }
            if (roles || categories) {
                setConfig(prev => prev ? {
                    ...prev,
                    ...(Array.isArray(roles) ? { roles } : {}),
                    ...(Array.isArray(categories) ? { categories } : {})
                } : prev);
            }
        });

        newSocket.on(SOCKET_EVENTS.PLAYER_DELETED, ({ playerId, updatedTeam }) => {
            setPlayersById(prev => {
                const copy = { ...prev };
                delete copy[playerId];
                return copy;
            });
            setOrderedPlayerIds(prev => prev.filter(id => id !== playerId));
            if (updatedTeam) {
                setTeamsById(prev => ({ ...prev, [updatedTeam._id]: updatedTeam }));
            }
        });

        newSocket.on(SOCKET_EVENTS.AUCTION_STATE, (newLiveState) => {
            if (newLiveState) {
                if (typeof newLiveState.version === 'number') {
                    if (newLiveState.version < lastSeenVersion.current) {
                        return; // Drop stale or out-of-order event
                    }
                    lastSeenVersion.current = newLiveState.version;
                }
                setLiveState(newLiveState);
            }
        });

        newSocket.on(SOCKET_EVENTS.PRESENCE_UPDATE, ({ viewerCount }) => {
            setLiveState(prev => prev ? ({ ...prev, viewerCount }) : prev);
        });

        newSocket.on(SOCKET_EVENTS.PLAYER_SOLD, ({ player, team }) => {
            if (player) setPlayersById(prev => ({ ...prev, [player._id]: player }));
            if (team) setTeamsById(prev => ({ ...prev, [team._id]: team }));
        });

        newSocket.on(SOCKET_EVENTS.DATA_REFRESHED, ({ teams: refreshedTeams, players: refreshedPlayers, roles, categories, config: refreshedConfig } = {}) => {
            if (refreshedConfig || Array.isArray(roles) || Array.isArray(categories)) {
                setConfig(prev => prev ? {
                    ...prev,
                    ...(refreshedConfig || {}),
                    ...(Array.isArray(roles) ? { roles } : {}),
                    ...(Array.isArray(categories) ? { categories } : {})
                } : prev);
            }
            if (refreshedTeams && refreshedPlayers) {
                const tMap = {};
                refreshedTeams.forEach(t => { tMap[t._id] = t; });
                setTeamsById(tMap);

                const pMap = {};
                refreshedPlayers.forEach(p => { pMap[p._id] = p; });
                setPlayersById(pMap);
                setOrderedPlayerIds(refreshedPlayers.map(p => p._id));
            } else if (!refreshedConfig && !Array.isArray(roles) && !Array.isArray(categories)) {
                getAuctionInit(auctionId).then(res => {
                    if (res.data.teams) {
                        const tMap = {};
                        res.data.teams.forEach(t => { tMap[t._id] = t; });
                        setTeamsById(tMap);
                    }
                    if (res.data.players) {
                        const pMap = {};
                        res.data.players.forEach(p => { pMap[p._id] = p; });
                        setPlayersById(pMap);
                        setOrderedPlayerIds(res.data.players.map(p => p._id));
                    }
                }).catch(err => console.error("Error refreshing data:", err));
            }
        });

        return () => newSocket.disconnect();
    }, [auctionId]);

    // --- SOCKET ROOM RECONNECT GUARD ---
    // Automatically re-join the socket room if the connection drops and reconnects
    useEffect(() => {
        if (!socket || !actualId) return;

        const handleConnect = () => {
            if (actualId) {
                socket.emit(SOCKET_EVENTS.JOIN_AUCTION, actualId);
            }
        };

        if (socket.connected) {
            handleConnect();
        }

        socket.on(SOCKET_EVENTS.CONNECT, handleConnect);
        return () => {
            socket.off(SOCKET_EVENTS.CONNECT, handleConnect);
        };
    }, [socket, actualId]);

    // Still connecting / loading
    if (!socket || isLoading) return (
        <Loader fullScreen message="Entering Auction Arena..." />
    );

    // Invalid auction ID — redirect to landing and clear URL
    if (isNotFound) {
        return <Navigate to="/" replace />;
    }

    const displaySlug = config?.slug || auctionId;
    const targetId = actualId || auctionId;

    const handleLogout = () => {
        if (actualId) clearTokens(actualId);
        setActiveAuctionId(null);
        setIsAuthenticated(false);
        navigate(`/auction/${displaySlug}/login`);
    };

    const sharedProps = { data, liveState, auctionId: targetId, config };

    return (
        <Routes>
            <Route
                path="/"
                element={<ViewerPage {...sharedProps} isAuthenticated={isAuthenticated} />}
            />

            <Route path="login" element={<Login auctionId={targetId} isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated} config={config} />} />

            <Route
                path="setup"
                element={
                    <ProtectedRoute isAuthenticated={isAuthenticated} slug={displaySlug}>
                        <AuctioneerSetupPage {...sharedProps} onLogout={handleLogout} onRefresh={() => socket.emit(SOCKET_EVENTS.DATA_UPDATE, { auctionId: targetId, token: getAccessToken(targetId) || getSuperAdminAccessToken() })} />
                    </ProtectedRoute>
                }
            />

            <Route
                path="live"
                element={
                    <ProtectedRoute isAuthenticated={isAuthenticated} slug={displaySlug}>
                        <AuctioneerLivePage {...sharedProps} socket={socket} />
                    </ProtectedRoute>
                }
            />

            <Route path="*" element={<Navigate to={`/auction/${displaySlug}`} replace />} />
        </Routes>
    );
}
