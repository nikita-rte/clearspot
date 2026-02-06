import { useEffect, useState } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';

interface Alarm {
    id: string;
    siteId: string;
    severity: 'high' | 'medium' | 'low';
    message: string;
    status: 'active' | 'acknowledged' | 'resolved';
    timestamp: number;
}

export const AlarmList = () => {
    // Using ws.postman-echo.com for better reliability
    const { isConnected, lastMessage, sendMessage } = useWebSocket('wss://ws.postman-echo.com/raw');
    const [alarms, setAlarms] = useState<Alarm[]>([]);

    useEffect(() => {
        if (lastMessage) {
            // Handle message
            // Robustly check structure since echo server just bounces whatever we send
            // OR might send system messages.
            const event = lastMessage?.event;
            const data = lastMessage?.data;

            if (event === 'alarm.created' && data) {
                setAlarms((prev) => [
                    { ...data, status: 'active', timestamp: Date.now() },
                    ...prev
                ]);
            }
        }
    }, [lastMessage]);

    const simulateAlarm = () => {
        const newAlarmPayload = {
            event: 'alarm.created',
            data: {
                id: `alarm-${Date.now()}`,
                siteId: 'site-1',
                severity: Math.random() > 0.5 ? 'high' : 'medium',
                message: `Inverter fault detected ${Math.floor(Math.random() * 100)}`
            }
        };

        if (isConnected) {
            sendMessage(newAlarmPayload);
        } else {
            alert("WebSocket is not connected. Wait for connection or check network.");
        }
    };

    return (
        <div className="alarm-list-container">
            <div className="header">
                <h2>Real-time Alarms</h2>
                <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
                    {isConnected ? '● Connected' : '○ Disconnected'}
                </div>
            </div>

            <p className="description">
                Click the button below to send a message to the Echo WebSocket server,
                which will bounce it back to Simulate an incoming alarm event.
            </p>

            <button onClick={simulateAlarm} className="simulate-btn" disabled={!isConnected}>
                {isConnected ? 'Simulate Incoming Alarm' : 'Connecting...'}
            </button>

            <ul className="alarm-list">
                {alarms.map((alarm) => {
                    // Guard against partial data
                    const severityClass = alarm.severity ? alarm.severity : 'medium';
                    return (
                        <li key={alarm.id} className={`alarm-item ${severityClass}`}>
                            <div className="alarm-content">
                                <span className={`severity-badge ${severityClass}`}>{(alarm.severity || 'UNKNOWN').toUpperCase()}</span>
                                <span className="message">{alarm.message}</span>
                            </div>
                            <span className="time">{new Date(alarm.timestamp).toLocaleTimeString()}</span>
                        </li>
                    )
                })}
                {alarms.length === 0 && <li className="empty">No active alarms</li>}
            </ul>

            <style>{`
        .alarm-list-container {
            border: 1px solid var(--border);
            padding: 32px;
            border-radius: 16px;
            background: var(--surface);
            box-shadow: var(--shadow-lg);
            max-width: 600px;
            margin: 20px auto;
        }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
        .header h2 { margin: 0; font-size: 1.5rem; color: var(--text-main); }
        .description { font-size: 0.95rem; color: var(--text-secondary); margin-bottom: 24px; line-height: 1.5; }
        
        .status-indicator {
            padding: 6px 12px;
            border-radius: 9999px;
            font-size: 0.85rem;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .connected { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
        .disconnected { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }
        
        .alarm-list { 
            list-style: none; 
            padding: 0; 
            margin-top: 24px; 
            max-height: 400px; 
            overflow-y: auto; 
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        .alarm-item {
            padding: 16px;
            border-radius: 12px;
            background: #f8fafc;
            border: 1px solid var(--border);
            display: flex;
            justify-content: space-between;
            align-items: center;
            animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            position: relative;
            overflow: hidden;
        }
        @keyframes slideIn {
            from { opacity: 0; transform: translateX(-10px); }
            to { opacity: 1; transform: translateX(0); }
        }

        /* Severity Styling */
        .alarm-item.high { 
            background: #fef2f2; 
            border-color: #fecaca; 
        }
        .alarm-item.high::before {
            content: '';
            position: absolute;
            left: 0; top: 0; bottom: 0;
            width: 4px;
            background: #ef4444;
        }

        .alarm-item.medium { 
            background: #fffbeb; 
            border-color: #fde68a; 
        }
        .alarm-item.medium::before {
             content: '';
             position: absolute;
             left: 0; top: 0; bottom: 0;
             width: 4px;
             background: #f59e0b;
        }
        
        .alarm-content { display: flex; align-items: center; gap: 12px; }
        
        .severity-badge { 
            font-size: 0.75rem; 
            padding: 4px 8px; 
            border-radius: 6px; 
            font-weight: 700;
            letter-spacing: 0.05em;
        }
        .severity-badge.high { background: #fee2e2; color: #b91c1c; }
        .severity-badge.medium { background: #fef3c7; color: #b45309; }
        
        .message { font-weight: 600; color: var(--text-main); font-size: 0.95rem; }
        .time { font-size: 0.85rem; color: var(--text-secondary); font-variant-numeric: tabular-nums; }
        
        .simulate-btn {
            background: var(--primary);
            color: white;
            border: none;
            padding: 14px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            width: 100%;
            font-size: 1rem;
            transition: all 0.2s;
            box-shadow: 0 4px 6px -1px rgba(99, 102, 241, 0.4);
        }
        .simulate-btn:disabled { 
            background: #cbd5e1; 
            cursor: not-allowed; 
            box-shadow: none;
        }
        .simulate-btn:hover:not(:disabled) { 
            background: var(--primary-dark); 
            transform: translateY(-1px);
        }
        
        .empty {
            text-align: center;
            color: var(--text-secondary);
            padding: 32px;
            font-style: italic;
            background: #f8fafc;
            border-radius: 12px;
            border: 1px dashed var(--border);
        }
      `}</style>
        </div>
    );
};
