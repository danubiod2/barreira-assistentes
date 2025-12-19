import { useEffect, useRef, useState, useCallback } from 'react';

const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/api/v1';

export interface WebSocketMessage {
    type: string;
    conversation_id?: string;
    user_id?: string;
    data?: any;
}

export function useWebSocket(conversationId: string, userId?: string) {
    const [messages, setMessages] = useState<any[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

    const connect = useCallback(() => {
        // Build WebSocket URL
        const url = userId
            ? `${WS_BASE_URL}/ws/${conversationId}?user_id=${userId}`
            : `${WS_BASE_URL}/ws/${conversationId}`;

        console.log('Connecting to WebSocket:', url);

        // Create WebSocket connection
        const ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onopen = () => {
            console.log('WebSocket connected');
            setIsConnected(true);

            // Clear reconnect timeout
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
        };

        ws.onmessage = (event) => {
            try {
                const data: WebSocketMessage = JSON.parse(event.data);

                if (data.type === 'new_message') {
                    setMessages((prev) => [...prev, data.data]);
                } else if (data.type === 'typing') {
                    setIsTyping(true);
                    // Clear typing indicator after 3 seconds
                    setTimeout(() => setIsTyping(false), 3000);
                } else if (data.type === 'pong') {
                    console.log('Received pong');
                }
            } catch (error) {
                console.error('Error parsing WebSocket message:', error);
            }
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        ws.onclose = () => {
            console.log('WebSocket disconnected');
            setIsConnected(false);

            // Attempt to reconnect after 5 seconds
            reconnectTimeoutRef.current = setTimeout(() => {
                console.log('Attempting to reconnect...');
                connect();
            }, 5000);
        };
    }, [conversationId, userId]);

    useEffect(() => {
        connect();

        // Cleanup on unmount
        return () => {
            if (wsRef.current) {
                wsRef.current.close();
            }
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
        };
    }, [connect]);

    // Send message
    const sendMessage = useCallback((content: string) => {
        if (wsRef.current && isConnected) {
            wsRef.current.send(JSON.stringify({
                type: 'message',
                data: { content },
            }));
        } else {
            console.warn('WebSocket not connected');
        }
    }, [isConnected]);

    // Send typing indicator
    const sendTyping = useCallback(() => {
        if (wsRef.current && isConnected) {
            wsRef.current.send(JSON.stringify({
                type: 'typing',
            }));
        }
    }, [isConnected]);

    // Send ping
    const sendPing = useCallback(() => {
        if (wsRef.current && isConnected) {
            wsRef.current.send(JSON.stringify({
                type: 'ping',
            }));
        }
    }, [isConnected]);

    return {
        messages,
        isConnected,
        isTyping,
        sendMessage,
        sendTyping,
        sendPing,
    };
}

export default useWebSocket;
