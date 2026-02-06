import { useState, useEffect, useRef, useCallback } from 'react';

interface WebSocketHookResult {
    isConnected: boolean;
    lastMessage: any;
    sendMessage: (message: any) => void;
}

export const useWebSocket = (url: string): WebSocketHookResult => {
    const [isConnected, setIsConnected] = useState(false);
    const [lastMessage, setLastMessage] = useState<any>(null);
    const socketRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<number | undefined>(undefined);
    // Separate ref to track if component is mounted/active to avoid reconnects after unmount
    const isMountedRef = useRef(true);

    const connect = useCallback(() => {
        if (!isMountedRef.current) return;

        try {
            console.log(`Connecting to WebSocket: ${url}`);
            const socket = new WebSocket(url);
            socketRef.current = socket;

            socket.onopen = () => {
                if (!isMountedRef.current) {
                    socket.close();
                    return;
                }
                console.log('WebSocket Connected');
                setIsConnected(true);
            };

            socket.onclose = (event) => {
                if (!isMountedRef.current) return;

                console.log('WebSocket Disconnected', event.reason);
                setIsConnected(false);

                // Attempt reconnect with exponential backoff or constant delay
                if (!reconnectTimeoutRef.current) {
                    reconnectTimeoutRef.current = window.setTimeout(() => {
                        reconnectTimeoutRef.current = undefined;
                        console.log('Attempting Reconnect...');
                        connect();
                    }, 5000); // 5 seconds retry
                }
            };

            socket.onerror = (error) => {
                console.error('WebSocket Error:', error);
                // Error usually calls close, which calls onclose.
            };

            socket.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    setLastMessage(data);
                } catch (e) {
                    console.warn('Failed to parse WebSocket message assuming text:', event.data);
                    setLastMessage(event.data);
                }
            };
        } catch (e) {
            console.error("Failed to create WebSocket connection", e);
            if (!reconnectTimeoutRef.current) {
                reconnectTimeoutRef.current = window.setTimeout(connect, 5000);
            }
        }
    }, [url]);

    useEffect(() => {
        isMountedRef.current = true;
        connect();

        return () => {
            isMountedRef.current = false;
            if (socketRef.current) {
                socketRef.current.close();
            }
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
        };
    }, [connect]);

    const sendMessage = useCallback((message: any) => {
        if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
            const payload = typeof message === 'string' ? message : JSON.stringify(message);
            socketRef.current.send(payload);
        } else {
            console.warn('WebSocket is not open. Cannot send message.');
        }
    }, []);

    return { isConnected, lastMessage, sendMessage };
};
