import { useState } from 'react';
import { SiteList } from './components/SiteList';
import { SiteForm } from './components/SiteForm';
import { AlarmList } from './components/AlarmList';
import { ErrorBoundary } from './components/ErrorBoundary';

function App() {
  const [activeTab, setActiveTab] = useState<'sites' | 'alarms'>('sites');

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand">
          <div className="brand-logo">C</div>
          <h1>Frontend Assessment</h1>
        </div>
        <nav>
          <button
            className={activeTab === 'sites' ? 'active' : ''}
            onClick={() => setActiveTab('sites')}
          >
            Site Management
          </button>
          <button
            className={activeTab === 'alarms' ? 'active' : ''}
            onClick={() => setActiveTab('alarms')}
          >
            Real-time Alarms
          </button>
        </nav>
      </header>

      <main className="app-content">
        <ErrorBoundary>
          {activeTab === 'sites' && (
            <div className="tab-content fadeIn">
              <div className="info-box">
                <p><strong>Part 1 & 3 Demo:</strong> API Integration with React Query and Optimistic UI.</p>
                <p><em>Note: Since there is no real backend running at /api, requests will fail (showing error boundaries/messages).
                  However, the Optimistic UI in "Add New Site" shows the immediate update before rollback on error.</em></p>
              </div>
              <SiteForm />
              <SiteList />
            </div>
          )}

          {activeTab === 'alarms' && (
            <div className="tab-content fadeIn">
              <div className="info-box">
                <p><strong>Part 2 Demo:</strong> Real-time WebSocket integration.</p>
                <p>Uses <code>wss://echo.websocket.org</code> to simulate events.
                  (If connection fails, it might be due to network restrictions or the echo service being down).</p>
              </div>
              <AlarmList />
            </div>
          )}
        </ErrorBoundary>
      </main>

      <style>{`
        :root {
          /* Color Palette - Premium & Modern */
          --primary: #6366f1; /* Indigo 500 */
          --primary-dark: #4f46e5; /* Indigo 600 */
          --secondary: #ec4899; /* Pink 500 */
          --background: #f8fafc; /* Slate 50 */
          --surface: #ffffff;
          --text-main: #0f172a; /* Slate 900 */
          --text-secondary: #64748b; /* Slate 500 */
          --border: #e2e8f0; /* Slate 200 */
          
          --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
          --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
          --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
        }

        body {
            margin: 0;
            background-color: var(--background);
        }
        
        .app-container {
          min-height: 100vh;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          color: var(--text-main);
          display: flex;
          flex-direction: column;
        }

        .app-header {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
          padding: 16px 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: sticky;
          top: 0;
          z-index: 50;
        }

        .brand {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .brand-logo {
            width: 32px;
            height: 32px;
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 1.2rem;
            box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
        }

        .app-header h1 {
          margin: 0;
          font-size: 1.25rem;
          color: var(--text-main);
          font-weight: 700;
          letter-spacing: -0.025em;
        }

        nav {
          display: flex;
          background: #f1f5f9;
          padding: 4px;
          border-radius: 12px;
        }

        nav button {
          background: transparent;
          border: none;
          padding: 8px 16px;
          cursor: pointer;
          font-size: 0.9rem;
          border-radius: 8px;
          transition: all 0.2s ease;
          color: var(--text-secondary);
          font-weight: 600;
        }

        nav button.active {
          background: var(--surface);
          color: var(--primary);
          box-shadow: var(--shadow-sm);
        }

        nav button:hover:not(.active) {
          color: var(--text-main);
        }

        .app-content {
          max-width: 100%;
          margin: 40px auto;
          width: 100%;
          padding: 0 40px; /* Increased padding for full-width look */
          flex: 1;
          box-sizing: border-box;
        }
        
        .info-box {
            background: linear-gradient(to right, #eff6ff, #f5f3ff);
            border: 1px solid #dbeafe;
            padding: 20px 24px;
            margin-bottom: 40px;
            border-radius: 12px;
            position: relative;
            overflow: hidden;
        }
        
        .info-box::before {
            content: '';
            position: absolute;
            left: 0; top: 0; bottom: 0;
            width: 4px;
            background: var(--primary);
        }

        .info-box p { margin: 8px 0; line-height: 1.6; color: #334155; }
        .info-box strong { color: #1e293b; }
        .info-box code { 
            background: rgba(255,255,255,0.7); 
            padding: 2px 6px; 
            border-radius: 6px; 
            font-family: 'JetBrains Mono', monospace; 
            font-size: 0.9em;
            color: var(--primary);
            border: 1px solid rgba(99, 102, 241, 0.2);
        }
        
        .fadeIn {
            animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }

      `}</style>
    </div>
  );
}

export default App;
