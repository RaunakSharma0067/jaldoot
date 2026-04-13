import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function VendorDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [todayOrders, setTodayOrders] = useState([]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    Promise.all([
      API.get('/bookings/stats'),
      API.get(`/bookings/vendor?date=${today}`)
    ]).then(([s, o]) => {
      setStats(s.data);
      setTodayOrders(o.data);
    }).catch(console.error);
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', padding: '28px 20px' }}>
      <div style={{ maxWidth: '860px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontFamily: "'Syne',sans-serif", color: 'white', fontSize: '24px', margin: '0 0 4px', fontWeight: 800 }}>
            Vendor Dashboard 🚿
          </h1>
          <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>
            Namaste {user?.name?.split(' ')[0]}! Aaj ke orders neeche hain.
          </p>
        </div>

        {/* Stats grid */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px', marginBottom: '24px' }}>
            {[
              { label: "Aaj ke Orders", value: stats.todayOrders, color: '#0ea5e9', icon: '📅' },
              { label: "Pending",       value: stats.pending,     color: '#f59e0b', icon: '⏳' },
              { label: "Total Revenue", value: `₹${stats.revenue}`, color: '#22c55e', icon: '💰' },
              { label: "Confirmed",     value: stats.confirmed,   color: '#3b82f6', icon: '✅' },
              { label: "Delivered",     value: stats.delivered,   color: '#8b5cf6', icon: '🎉' },
              { label: "Total Orders",  value: stats.total,       color: '#94a3b8', icon: '📋' },
            ].map(s => (
              <div key={s.label} style={{ background: '#1e293b', borderRadius: '14px', padding: '18px', border: '1px solid #334155' }}>
                <div style={{ fontSize: '24px', marginBottom: '6px' }}>{s.icon}</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Today's orders */}
        <div style={{ background: '#1e293b', borderRadius: '16px', padding: '24px', border: '1px solid #334155', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, color: 'white', fontSize: '17px', fontWeight: 700 }}>Aaj ke Deliveries</h2>
            <Link to="/vendor/orders" style={{ color: '#0ea5e9', fontSize: '13px', textDecoration: 'none', fontWeight: 600 }}>
              Sab orders →
            </Link>
          </div>
          {todayOrders.length === 0
            ? <p style={{ color: '#475569', textAlign: 'center', padding: '24px' }}>Aaj koi order nahi hai</p>
            : todayOrders.map(b => (
              <div key={b._id} style={{ background: '#0f172a', borderRadius: '12px', padding: '14px', marginBottom: '10px', border: '1px solid #1e3a5f' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ color: 'white', fontWeight: 700 }}>{b.customer?.name}</div>
                    <div style={{ color: '#64748b', fontSize: '13px' }}>{b.customer?.phone}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: '#0ea5e9', fontWeight: 700 }}>{b.bottles} × {b.bottleSize}</div>
                    <div style={{ color: '#22c55e', fontSize: '14px', fontWeight: 700 }}>₹{b.payment?.amount}</div>
                  </div>
                </div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '8px' }}>
                  📍 {b.address}, {b.area} &nbsp;|&nbsp; 🕐 {b.timeSlot}
                </div>
              </div>
            ))
          }
        </div>

        <Link to="/vendor/orders" style={{ display: 'block', background: 'linear-gradient(135deg,#0369a1,#0ea5e9)', color: 'white', padding: '14px', borderRadius: '12px', textAlign: 'center', textDecoration: 'none', fontWeight: 700, fontSize: '15px' }}>
          Manage All Orders →
        </Link>
      </div>
    </div>
  );
}
