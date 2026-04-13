import { useState, useEffect } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { value: 'pending',          label: '⏳ Pending',          color: '#f59e0b' },
  { value: 'confirmed',        label: '✅ Confirmed',         color: '#3b82f6' },
  { value: 'out_for_delivery', label: '🚴 Out for Delivery',  color: '#8b5cf6' },
  { value: 'delivered',        label: '🎉 Delivered',         color: '#22c55e' },
  { value: 'cancelled',        label: '❌ Cancelled',         color: '#ef4444' },
];

export default function VendorOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [updating, setUpdating] = useState(null);

  const fetchOrders = () => {
    const params = new URLSearchParams();
    if (filterStatus) params.append('status', filterStatus);
    if (filterDate) params.append('date', filterDate);
    API.get(`/bookings/vendor?${params}`).then(r => setOrders(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(fetchOrders, [filterStatus, filterDate]);

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      await API.put(`/bookings/${id}/status`, { status });
      toast.success('Status update ho gaya!');
      fetchOrders();
    } catch (err) {
      toast.error('Update failed');
    } finally { setUpdating(null); }
  };

  const statusInfo = (s) => STATUS_OPTIONS.find(o => o.value === s) || STATUS_OPTIONS[0];

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', padding: '28px 20px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>

        <h1 style={{ fontFamily: "'Syne',sans-serif", color: 'white', fontSize: '24px', margin: '0 0 20px', fontWeight: 800 }}>
          All Orders 📦
        </h1>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            style={{ padding: '9px 14px', borderRadius: '10px', border: '1px solid #334155', background: '#1e293b', color: 'white', fontSize: '13px' }}>
            <option value="">All Status</option>
            {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)}
            style={{ padding: '9px 14px', borderRadius: '10px', border: '1px solid #334155', background: '#1e293b', color: 'white', fontSize: '13px' }} />
          <button onClick={() => { setFilterStatus(''); setFilterDate(''); }}
            style={{ padding: '9px 14px', borderRadius: '10px', border: '1px solid #334155', background: '#1e293b', color: '#94a3b8', fontSize: '13px', cursor: 'pointer' }}>
            Clear
          </button>
        </div>

        {loading ? <p style={{ color: '#475569', textAlign: 'center', padding: '40px' }}>Loading...</p>
          : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#475569' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
              <p>Koi order nahi mila</p>
            </div>
          ) : orders.map(order => {
            const si = statusInfo(order.status);
            return (
              <div key={order._id} style={{ background: '#1e293b', borderRadius: '16px', padding: '20px', marginBottom: '14px', border: '1px solid #334155' }}>

                {/* Top row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                  <div>
                    <div style={{ color: 'white', fontWeight: 800, fontSize: '16px' }}>
                      {order.customer?.name}
                    </div>
                    <div style={{ color: '#64748b', fontSize: '13px' }}>📞 {order.customer?.phone}</div>
                    <div style={{ color: '#64748b', fontSize: '13px' }}>✉ {order.customer?.email}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ background: si.color + '25', color: si.color, padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 700 }}>
                      {si.label}
                    </span>
                    <div style={{ color: '#22c55e', fontWeight: 800, fontSize: '18px', marginTop: '6px' }}>₹{order.payment?.amount}</div>
                    <div style={{ color: '#475569', fontSize: '11px' }}>COD</div>
                  </div>
                </div>

                {/* Order details */}
                <div style={{ background: '#0f172a', borderRadius: '10px', padding: '12px', marginBottom: '14px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '13px' }}>
                    <span style={{ color: '#0ea5e9', fontWeight: 700 }}>{order.bottles} × {order.bottleSize}</span>
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: '13px' }}>📅 {order.deliveryDate}</div>
                  <div style={{ color: '#94a3b8', fontSize: '13px', gridColumn: '1/-1' }}>🕐 {order.timeSlot}</div>
                  <div style={{ color: '#94a3b8', fontSize: '13px', gridColumn: '1/-1' }}>📍 {order.address}, {order.area}</div>
                  {order.notes && <div style={{ color: '#475569', fontSize: '12px', gridColumn: '1/-1' }}>📝 {order.notes}</div>}
                </div>

                {/* Status update buttons */}
                {order.status !== 'delivered' && order.status !== 'cancelled' && (
                  <div>
                    <div style={{ color: '#64748b', fontSize: '12px', marginBottom: '8px', fontWeight: 600 }}>STATUS UPDATE KARO:</div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {STATUS_OPTIONS.filter(s => s.value !== 'pending' && s.value !== order.status).map(s => (
                        <button key={s.value}
                          onClick={() => updateStatus(order._id, s.value)}
                          disabled={updating === order._id}
                          style={{ padding: '7px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 700,
                            background: s.color + '20', color: s.color,
                            opacity: updating === order._id ? 0.5 : 1 }}>
                          {updating === order._id ? '...' : s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        }
      </div>
    </div>
  );
}
