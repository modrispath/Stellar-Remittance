import { Outlet, NavLink } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="app">
      <nav className="sidebar">
        <div className="logo">🌍 Stellar Remittance</div>
        <NavLink to="/">Dashboard</NavLink>
        <NavLink to="/send">Send Money</NavLink>
        <NavLink to="/history">History</NavLink>
        <button
          className="logout"
          onClick={() => {
            localStorage.removeItem('token');
            window.location.href = '/login';
          }}
        >
          Logout
        </button>
      </nav>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
