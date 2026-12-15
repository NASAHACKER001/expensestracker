import { useState } from 'react';
import Auth from './Auth.jsx';
import Dashboard from './Dashboard.jsx';

export default function App() {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    return token ? { name: localStorage.getItem('name') } : null;
  });

  const handleLogin = ({ token, name }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('name', name);
    setUser({ name });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    setUser(null);
  };

  return user ? (
    <Dashboard user={user} onLogout={handleLogout} />
  ) : (
    <Auth onLogin={handleLogin} />
  );
}
