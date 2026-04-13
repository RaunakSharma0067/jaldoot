import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending: '#f59e0b', confirmed: '#3b82f6',
  out_for_delivery: '#8b5cf6', delivered: '#22c55e', cancelled: '#ef4444'
};
const STATUS_LABELS = {
  pending: '⏳ Pending', confirmed: '✅ Confirmed',
  out_for_delivery: '🚴 Out for Delivery', delivered: '🎉 Delivered', cancelled: '❌ Cancelled'
};
const STATUS_STEPS = ['pending', 'confirmed', 'out_for_delivery', 'delivered'];

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetch = () => {
    API.get('/bookings/my').then(r => setBookings(r.data)).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(fetch, []);

  const cancel = async (id) => {
    if (!window.confirm('Booking cancel karna chahte ho?')) return;
    try {
      await API.delete(`/bookings/${id}`);
      toast.success('Booking cancelled');
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel nahi hua');
    }
  };

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

  return (
    <div style={{ minHeight: '100vh', background: '#f0f9ff', padding: '28px 20px' }}>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1 style={{ fontFamily: "'Syne',sans-serif", color: '#0c4a6e', fontSize: '24px', margin: 0, fontWeight: 800 }}>
            Meri Bookings
          </h1>
          <Link to="/book" style={{ background: '#0ea5e9', color: 'white', padding: '9px 18px', borderRadius: '10px', textDecoration: 'none', fontWeight: 700, fontSize: '14px' }}>
            + New Booking
          </Link>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {[['all', 'Sab'], ['pending', 'Pending'], ['confirmed', 'Confirmed'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled']].map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val)}
              style={{ padding: '7px 14px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 600,
                background: filter === val ? '#0ea5e9' : 'white',
                color: filter === val ? 'white' : '#64748b',
                boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              {label}
            </button>
          ))}
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Loading...</div>
          : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
              <div style={{ fontSize: '56px', marginBottom: '12px' }}>💧</div>
              <p>Koi booking nahi mili.</p>
              <Link to="/book" style={{ color: '#0ea5e9', fontWeight: 600 }}>Pehli booking karo →</Link>
            </div>
          ) : filtered.map(b => (
            <div key={b._id} style={{ background: 'white', borderRadius: '16px', padding: '20px', marginBottom: '14px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', border: '1px solid #e0f2fe' }}>

              {/* Header row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <span style={{ fontWeight: 800, color: '#0c4a6e', fontSize: '16px' }}>
                    {b.bottles} × {b.bottleSize} bottle
                  </span>
                  <span style={{ marginLeft: '10px', fontWeight: 700, color: '#22c55e', fontSize: '15px' }}>₹{b.payment?.amount}</span>
                </div>
                <span style={{ background: STATUS_COLORS[b.status] + '20', color: STATUS_COLORS[b.status], padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 700 }}>
                  {STATUS_LABELS[b.status]}
                </span>
              </div>

              {/* Progress bar */}
              {b.status !== 'cancelled' && (
                <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
                  {STATUS_STEPS.map((s, i) => {
                    const currentIdx = STATUS_STEPS.indexOf(b.status);
                    return (
                      <div key={s} style={{ flex: 1, height: '4px', borderRadius: '4px',
                        background: i <= currentIdx ? '#0ea5e9' : '#e2e8f0' }} />
                    );
                  })}
                </div>
              )}

              {/* Details */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '13px', color: '#64748b' }}>
                <span>📅 {b.deliveryDate}</span>
                <span>🕐 {b.timeSlot}</span>
                <span>🚿 {b.vendor?.name}</span>
                <span>📞 {b.vendor?.phone}</span>
                <span style={{ gridColumn: '1/-1' }}>📍 {b.address}, {b.area}</span>
                {b.notes && <span style={{ gridColumn: '1/-1', color: '#94a3b8' }}>📝 {b.notes}</span>}
              </div>

              {/* COD + Cancel */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f0f9ff' }}>
                <span style={{ background: '#fef3c7', color: '#92400e', padding: '4px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 600 }}>
                  💵 Cash on Delivery
                </span>
                {['pending', 'confirmed'].includes(b.status) && (
                  <button onClick={() => cancel(b._id)}
                    style={{ background: '#fef2f2', color: '#ef4444', border: 'none', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}
