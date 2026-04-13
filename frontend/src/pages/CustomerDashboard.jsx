import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/bookings/my').then(r => setBookings(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const recent = bookings.slice(0, 3);
  const pending = bookings.filter(b => b.status === 'pending').length;
  const delivered = bookings.filter(b => b.status === 'delivered').length;

  return (
    <div style={{ minHeight: '100vh', background: '#f0f9ff', padding: '28px 20px' }}>
      <div style={{ maxWidth: '860px', margin: '0 auto' }}>

        {/* Welcome */}
        <div style={{ background: 'linear-gradient(135deg,#0c4a6e,#0ea5e9)', borderRadius: '20px', padding: '28px', color: 'white', marginBottom: '24px' }}>
          <h1 style={{ margin: '0 0 6px', fontFamily: "'Syne',sans-serif", fontSize: '24px' }}>
            Namaste, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p style={{ margin: 0, color: '#bae6fd', fontSize: '14px' }}>Aaj pani mangwaoge? Ek click mein booking karo.</p>
          <Link to="/book" style={{ display: 'inline-block', marginTop: '16px', background: 'white', color: '#0c4a6e', padding: '10px 24px', borderRadius: '10px', textDecoration: 'none', fontWeight: 700, fontSize: '14px' }}>
            + Pani Book Karo
          </Link>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px', marginBottom: '24px' }}>
          {[
            { label: 'Total Bookings', value: bookings.length, icon: '📋', color: '#0ea5e9' },
            { label: 'Pending', value: pending, icon: '⏳', color: '#f59e0b' },
            { label: 'Delivered', value: delivered, icon: '✅', color: '#22c55e' },
          ].map(s => (
            <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '20px', textAlign: 'center', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: '28px' }}>{s.icon}</div>
              <div style={{ fontSize: '26px', fontWeight: 800, color: s.color, marginTop: '4px' }}>{s.value}</div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Recent bookings */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, fontSize: '17px', color: '#0c4a6e', fontWeight: 700 }}>Recent Bookings</h2>
            <Link to="/my-bookings" style={{ color: '#0ea5e9', fontSize: '13px', fontWeight: 600, textDecoration: 'none' }}>Sab dekho →</Link>
          </div>
          {loading ? <p style={{ color: '#94a3b8', textAlign: 'center' }}>Loading...</p>
            : recent.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>💧</div>
                <p>Abhi tak koi booking nahi. Pehli booking karo!</p>
                <Link to="/book" style={{ color: '#0ea5e9', fontWeight: 600 }}>Book Now</Link>
              </div>
            ) : recent.map(b => <BookingCard key={b._id} b={b} />)
          }
        </div>
      </div>
    </div>
  );
}

function BookingCard({ b }) {
  const statusColors = {
    pending: '#f59e0b', confirmed: '#3b82f6',
    out_for_delivery: '#8b5cf6', delivered: '#22c55e', cancelled: '#ef4444'
  };
  const statusLabels = {
    pending: 'Pending', confirmed: 'Confirmed',
    out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled'
  };
  return (
    <div style={{ border: '1px solid #e0f2fe', borderRadius: '12px', padding: '16px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ fontWeight: 700, color: '#0c4a6e', fontSize: '15px' }}>
          {b.bottles} x {b.bottleSize} bottle
        </div>
        <div style={{ color: '#64748b', fontSize: '13px', marginTop: '3px' }}>
          {b.deliveryDate} • {b.timeSlot}
        </div>
        <div style={{ color: '#94a3b8', fontSize: '12px' }}>Vendor: {b.vendor?.name}</div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <span style={{ background: statusColors[b.status] + '20', color: statusColors[b.status], padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700 }}>
          {statusLabels[b.status]}
        </span>
        <div style={{ color: '#22c55e', fontWeight: 700, fontSize: '15px', marginTop: '6px' }}>₹{b.payment?.amount}</div>
      </div>
    </div>
  );
}
