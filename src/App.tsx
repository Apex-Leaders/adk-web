import React, { useState, useEffect } from 'react';
import { listApps } from './services/agentService';
import { listSessions, createSession, Session } from './services/sessionService';
import { getUserId } from './services/userService';
import Chat from './components/Chat';
import { Menu, ChevronLeft } from '@mui/icons-material';
import './App.css';

const App: React.FC = () => {
  const [apps, setApps] = useState<string[]>([]);
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    const fetchUserId = async () => {
      const id = await getUserId();
      setUserId(id);
    };
    fetchUserId();
  }, []);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const appList = await listApps();
        setApps(appList);
        if (appList.length > 0) {
          setSelectedApp(appList[0]);
        }
      } catch (err) {
        setError('Failed to load agents. Please make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchApps();
  }, []);

  useEffect(() => {
    if (selectedApp && userId) {
      const fetchSessions = async () => {
        try {
          const sessionList: Session[] = await listSessions(userId, selectedApp);
          setSessions(sessionList);
          if (sessionList.length > 0 && sessionList[0] && sessionList[0].id) {
            setSelectedSession(sessionList[0].id);
          } else {
            setSelectedSession(null);
          }
        } catch (err) {
          setError('Failed to load sessions.');
        }
      };

      fetchSessions();
    }
  }, [selectedApp, userId]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarCollapsed(true);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNewSession = async () => {
    if (selectedApp && userId) {
      try {
        const newSession = await createSession(userId, selectedApp);
        if (newSession && newSession.id) {
          setSessions((prev) => [newSession, ...prev]);
          setSelectedSession(newSession.id);
        }
      } catch (err) {
        setError('Failed to create a new session.');
      }
    }
  };

  console.log(`[App.tsx] Rendering with selectedApp: ${selectedApp}, selectedSession: ${selectedSession}`);

  return (
    <div className="App">
      <div className={`sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        <button className="collapse-btn" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}>
          {isSidebarCollapsed ? <Menu /> : <ChevronLeft />}
        </button>
        <div className="sidebar-content">
          <h2>Agents</h2>
          {loading && <p>Loading...</p>}
          {error && <p className="error">{error}</p>}
          {apps.length === 0 && !loading && (
            <p>No agents found. Please make sure the backend is running and configured correctly.</p>
          )}
          <ul>
            {apps.map((app) => (
              <li
                key={app}
                className={selectedApp === app ? 'selected' : ''}
                onClick={() => setSelectedApp(app)}
              >
                {app}
              </li>
            ))}
          </ul>
          {selectedApp && (
            <div className="session-list">
              <h3>Sessions</h3>
              <button onClick={handleNewSession}>New Session</button>
              <ul>
                {sessions.map((session) => (
                  <li
                    key={session.id}
                    className={selectedSession === session.id ? 'selected' : ''}
                    onClick={() => session.id && setSelectedSession(session.id)}
                  >
                    {session.id}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {userId && !isSidebarCollapsed && (
          <div className="user-info">
            Logged in as: <strong>{userId}</strong>
          </div>
        )}
      </div>
      <div className="chat-area">
        {selectedApp && selectedSession && userId ? (
          <Chat appName={selectedApp} sessionId={selectedSession} userId={userId} />
        ) : (
          <div className="no-agent-selected">
            <h2>Welcome to the Chat App</h2>
            <p>Please select an agent and a session to start chatting.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;