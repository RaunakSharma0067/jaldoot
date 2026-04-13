import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #0c4a6e 0%, #0ea5e9 100%)',
      padding: '0 24px', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', height: '60px',
      boxShadow: '0 2px 12px rgba(14,165,233,0.3)', position: 'sticky', top: 0, zIndex: 100
    }}>
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '24px' }}>💧</span>
        <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: '20px', color: 'white', letterSpacing: '-0.5px' }}>
          JalDoot
        </span>
        <span style={{ fontSize: '11px', color: '#bae6fd', marginTop: '2px' }}>Prayagraj</span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {!user ? (
          <>
            <Link to="/login" style={navBtn('#ffffff20', 'white')}>Login</Link>
            <Link to="/register" style={navBtn('white', '#0c4a6e')}>Register</Link>
          </>
        ) : user.role === 'customer' ? (
          <>
            <Link to="/dashboard" style={navLink}>Dashboard</Link>
            <Link to="/book" style={navLink}>Book Water</Link>
            <Link to="/my-bookings" style={navLink}>My Orders</Link>
            <span style={{ color: '#bae6fd', fontSize: '13px' }}>Hi, {user.name.split(' ')[0]}</span>
            <button onClick={handleLogout} style={navBtn('#ef444430', '#fca5a5')}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/vendor/dashboard" style={navLink}>Dashboard</Link>
            <Link to="/vendor/orders" style={navLink}>Orders</Link>
            <span style={{ color: '#bae6fd', fontSize: '13px' }}>Hi, {user.name.split(' ')[0]}</span>
            <button onClick={handleLogout} style={navBtn('#ef444430', '#fca5a5')}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}

const navLink = {
  color: 'white', textDecoration: 'none', fontSize: '14px',
  padding: '6px 12px', borderRadius: '8px',
  transition: 'background 0.2s',
};
const navBtn = (bg, color) => ({
  background: bg, color, border: 'none', padding: '7px 16px',
  borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
  fontWeight: 600, textDecoration: 'none', display: 'inline-block'
});
