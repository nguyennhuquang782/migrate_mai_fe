import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Login } from './views/Login';
import { MigrationDashboard } from './views/MigrationDashboard';
import { JobHistory } from './views/JobHistory';
import { apiService } from './services/api';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');
  const [user, setUser] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const token = apiService.getToken();
    if (token) {
      apiService.setToken(token);
      setIsAuthenticated(true);
      // Ideally we would validate token here, but for now we assume it's valid if present
      // or if it fails on API call, we logout.
      setUser('Admin'); 
    }
    setLoading(false);
  }, []);

  const handleLogin = (token: string, username: string) => {
    apiService.setToken(token);
    setIsAuthenticated(true);
    setUser(username);
  };

  const handleLogout = () => {
    apiService.setToken('');
    localStorage.removeItem('mock_token');
    setIsAuthenticated(false);
    setUser('');
    setActiveTab('dashboard');
  };

  if (loading) return null;

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLogin} />;
  }

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={setActiveTab} 
      onLogout={handleLogout}
      userEmail={user}
    >
      {activeTab === 'dashboard' ? <MigrationDashboard /> : <JobHistory />}
    </Layout>
  );
};

export default App;