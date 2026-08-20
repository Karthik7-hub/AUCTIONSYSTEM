import io from 'socket.io-client';
import { API_URL } from '@config/api';

/**
 * Creates and configures a Socket.IO connection instance.
 * @param {string} [url=API_URL] 
 * @param {object} [customOptions={}] 
 * @returns {Socket}
 */
export const createSocketClient = (url = API_URL, customOptions = {}) => {
    return io(url, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 45000,
        ...customOptions
    });
};

export default createSocketClient;
