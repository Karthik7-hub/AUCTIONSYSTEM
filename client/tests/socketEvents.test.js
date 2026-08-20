import { describe, it, expect } from 'vitest';
import { SOCKET_EVENTS } from '../src/services/socket/socketEvents';

describe('socketEvents', () => {
    it('defines all required client emitter events matching backend contracts', () => {
        expect(SOCKET_EVENTS.JOIN_AUCTION).toBe('join_auction');
        expect(SOCKET_EVENTS.START_PLAYER).toBe('start_player');
        expect(SOCKET_EVENTS.PLACE_BID).toBe('place_bid');
        expect(SOCKET_EVENTS.UNDO_BID).toBe('undo_bid');
        expect(SOCKET_EVENTS.SELL_PLAYER).toBe('sell_player');
        expect(SOCKET_EVENTS.UNSELL_PLAYER).toBe('unsell_player');
        expect(SOCKET_EVENTS.RESET_ROUND).toBe('reset_round');
        expect(SOCKET_EVENTS.TOGGLE_PAUSE).toBe('toggle_pause');
        expect(SOCKET_EVENTS.DATA_UPDATE).toBe('data_update');
    });

    it('defines all required server listener events matching backend broadcasts', () => {
        expect(SOCKET_EVENTS.AUCTION_STATE).toBe('auction_state');
        expect(SOCKET_EVENTS.PLAYER_SOLD).toBe('player_sold');
        expect(SOCKET_EVENTS.PLAYER_UPDATED).toBe('player_updated');
        expect(SOCKET_EVENTS.TEAM_UPDATED).toBe('team_updated');
        expect(SOCKET_EVENTS.DATA_REFRESHED).toBe('data_refreshed');
    });
});
