import { useState, useEffect, useCallback } from 'react';
import { SOCKET_EVENTS } from '@services/socket';
import { getAccessToken, getSuperAdminAccessToken } from '@domains/authentication';

/**
 * Custom hook for managing Auctioneer socket actions and event handlers
 */
export function useAuctioneerSocketActions({
    socket,
    auctionId,
    data,
    liveState,
    currentPlayer,
    setStatusList,
    setIsSidebarOpen,
    showConfirm,
    showAlert
}) {
    const [isPending, setIsPending] = useState(false);

    const getToken = useCallback(() => {
        return getAccessToken(auctionId) || getSuperAdminAccessToken();
    }, [auctionId]);

    // Socket error listener
    useEffect(() => {
        if (!socket) return;
        const handleSocketError = (errMessage) => {
            showAlert("Auction Error", errMessage || "An error occurred", "error");
        };
        socket.on(SOCKET_EVENTS.ERROR, handleSocketError);
        return () => {
            socket.off(SOCKET_EVENTS.ERROR, handleSocketError);
        };
    }, [socket, showAlert]);

    const startPlayer = useCallback((player) => {
        if (setIsSidebarOpen) setIsSidebarOpen(false);
        socket?.emit(SOCKET_EVENTS.START_PLAYER, { auctionId, playerId: player._id, token: getToken() });
    }, [socket, auctionId, getToken, setIsSidebarOpen]);

    const drawNextRandomPlayer = useCallback(() => {
        const activeSet = setStatusList.activeSet;
        if (!activeSet) {
            showAlert("Completed", "All normal sets are complete! Please pick players manually from the Unsold list.", "info");
            return;
        }
        const pool = setStatusList.remainingByCat[activeSet] || [];
        if (pool.length > 0) {
            const randomIndex = Math.floor(Math.random() * pool.length);
            startPlayer(pool[randomIndex]);
        } else {
            showAlert("No Players", "No players left in the active set!", "warning");
        }
    }, [setStatusList, showAlert, startPlayer]);

    const sellPlayer = useCallback(() => {
        const biddingTeam = data.teams.find(t => t._id === liveState.leadingTeamId);
        showConfirm(
            "Sell Player",
            `Are you sure you want to sell ${currentPlayer?.name} to ${biddingTeam?.name || 'highest bidder'} for ₹${liveState.currentBid}L?`,
            "success",
            "Confirm Sale",
            () => socket?.emit(SOCKET_EVENTS.SELL_PLAYER, { auctionId, token: getToken() })
        );
    }, [data.teams, liveState, currentPlayer, showConfirm, socket, auctionId, getToken]);

    const unsellPlayer = useCallback(() => {
        showConfirm(
            "Mark Unsold",
            `Are you sure you want to mark ${currentPlayer?.name} as UNSOLD?`,
            "warning",
            "Mark Unsold",
            () => socket?.emit(SOCKET_EVENTS.UNSELL_PLAYER, { auctionId, token: getToken() })
        );
    }, [currentPlayer, showConfirm, socket, auctionId, getToken]);

    const resetRound = useCallback(() => {
        socket?.emit(SOCKET_EVENTS.RESET_ROUND, { auctionId, token: getToken() });
    }, [socket, auctionId, getToken]);

    const togglePause = useCallback(() => {
        socket?.emit(SOCKET_EVENTS.TOGGLE_PAUSE, { auctionId, token: getToken() });
    }, [socket, auctionId, getToken]);

    const undoBid = useCallback(() => {
        socket?.emit(SOCKET_EVENTS.UNDO_BID, { auctionId, token: getToken() });
    }, [socket, auctionId, getToken]);

    const placeBid = useCallback((teamId, nextBid) => {
        if (isPending) return;
        setIsPending(true);

        const timeout = setTimeout(() => {
            setIsPending(false);
        }, 5000);

        socket?.emit(
            SOCKET_EVENTS.PLACE_BID,
            { auctionId, teamId, amount: nextBid, token: getToken() },
            (response) => {
                clearTimeout(timeout);
                setIsPending(false);
                if (response && !response.success && response.error) {
                    showAlert?.("Bid Rejected", response.error, "error");
                }
            }
        );
    }, [isPending, socket, auctionId, getToken, showAlert]);

    return {
        isPending,
        startPlayer,
        drawNextRandomPlayer,
        sellPlayer,
        unsellPlayer,
        resetRound,
        togglePause,
        undoBid,
        placeBid
    };
}

export default useAuctioneerSocketActions;
