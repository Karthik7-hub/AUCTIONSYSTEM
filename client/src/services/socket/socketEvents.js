/**
 * Socket.IO Event Constants
 * Centralized list of all client and server realtime event names.
 */

export const SOCKET_EVENTS = {
    // Lifecycle
    CONNECT: 'connect',
    DISCONNECT: 'disconnect',
    ERROR: 'error',

    // Client -> Server (Emitters)
    JOIN_AUCTION: 'join_auction',
    START_PLAYER: 'start_player',
    SELL_PLAYER: 'sell_player',
    UNSELL_PLAYER: 'unsell_player',
    RESET_ROUND: 'reset_round',
    TOGGLE_PAUSE: 'toggle_pause',
    UNDO_BID: 'undo_bid',
    PLACE_BID: 'place_bid',
    DATA_UPDATE: 'data_update',

    // Server -> Client (Listeners)
    TEAM_UPDATED: 'team_updated',
    TEAM_DELETED: 'team_deleted',
    PLAYER_UPDATED: 'player_updated',
    PLAYER_DELETED: 'player_deleted',
    AUCTION_STATE: 'auction_state',
    PLAYER_SOLD: 'player_sold',
    DATA_REFRESHED: 'data_refreshed',
    PRESENCE_UPDATE: 'presence_update'
};

export default SOCKET_EVENTS;
