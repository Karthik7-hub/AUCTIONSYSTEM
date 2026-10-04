import io from 'socket.io-client';
import { API_URL } from '@config/api';

/**
 * Creates and configures a Socket.IO connection instance.
 * @param {string} [url=API_URL] 
 * @param {object} [customOptions={}] 
 * @returns {Socket}
 */
export const createSocketClient = (url = API_URL, customOptions = {}) => {
    const socket = io(url, {
        transports: ['websocket'],
        withCredentials: true,
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 45000,
        ...customOptions
    });

    socket.on('connect_error', (err) => {
        console.error('🚨 [Socket.IO] Direct WebSocket connection error:', {
            message: err.message,
            description: err.description,
            context: err.context,
            targetUrl: url
        });
    });

    return socket;
};

export default createSocketClient;
