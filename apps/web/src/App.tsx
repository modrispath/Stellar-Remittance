import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Send from './pages/Send';
import History from './pages/History';
import Login from './pages/Login';
import Layout from './components/Layout';

export default function App() {
  const isAuthenticated = !!localStorage.getItem('token');

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={isAuthenticated ? <Layout /> : <Navigate to="/login" />}
      >
        <Route index element={<Dashboard />} />
        <Route path="send" element={<Send />} />
        <Route path="history" element={<History />} />
      </Route>
    </Routes>
  );
}
