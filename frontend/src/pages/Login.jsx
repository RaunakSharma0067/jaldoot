// ─── LOGIN ───────────────────────────────────────────────────────
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post('/auth/login', form);
      login(data);
      toast.success(`Welcome back, ${data.name}!`);
      navigate(data.role === 'vendor' ? '/vendor/dashboard' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={pageWrap}>
      <div style={card}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ fontSize: '40px' }}>💧</div>
          <h2 style={cardTitle}>Login to JalDoot</h2>
          <p style={cardSub}>Prayagraj ka apna water app</p>
        </div>
        <form onSubmit={submit}>
          <Input label="Email" type="email" value={form.email} onChange={v => setForm({...form, email: v})} />
          <Input label="Password" type="password" value={form.password} onChange={v => setForm({...form, password: v})} />
          <button type="submit" style={submitBtn} disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '16px', color: '#64748b', fontSize: '14px' }}>
          Account nahi hai? <Link to="/register" style={{ color: '#0ea5e9', fontWeight: 600 }}>Register karo</Link>
        </p>
      </div>
    </div>
  );
}

export function Register() {
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', role:'customer', address:'', area:'Civil Lines' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const AREAS = ['Civil Lines','George Town','Jhunsi','Naini','Phaphamau','Allapur','Mumfordganj','Tagore Town','Lukerganj','Colonelganj','Kydganj','Atala','Dhumanganj'];

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post('/auth/register', form);
      login(data);
      toast.success('Account created! Welcome to JalDoot!');
      navigate(data.role === 'vendor' ? '/vendor/dashboard' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={pageWrap}>
      <div style={{ ...card, maxWidth: '480px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '40px' }}>💧</div>
          <h2 style={cardTitle}>Join JalDoot</h2>
        </div>

        {/* Role toggle */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', background: '#f0f9ff', padding: '4px', borderRadius: '12px' }}>
          {['customer','vendor'].map(r => (
            <button key={r} onClick={() => setForm({...form, role: r})}
              style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '14px',
                background: form.role === r ? '#0ea5e9' : 'transparent',
                color: form.role === r ? 'white' : '#64748b' }}>
              {r === 'customer' ? '🏠 Customer' : '🚿 Vendor'}
            </button>
          ))}
        </div>

        <form onSubmit={submit}>
          <Input label="Full Name" value={form.name} onChange={v => setForm({...form, name: v})} />
          <Input label="Email" type="email" value={form.email} onChange={v => setForm({...form, email: v})} />
          <Input label="Phone Number" type="tel" value={form.phone} onChange={v => setForm({...form, phone: v})} />
          <Input label="Password" type="password" value={form.password} onChange={v => setForm({...form, password: v})} />
          <Input label="Address" value={form.address} onChange={v => setForm({...form, address: v})} />
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Area (Prayagraj)</label>
            <select value={form.area} onChange={e => setForm({...form, area: e.target.value})} style={inputStyle}>
              {AREAS.map(a => <option key={a}>{a}</option>)}
            </select>
          </div>
          <button type="submit" style={submitBtn} disabled={loading}>
            {loading ? 'Creating account...' : `Register as ${form.role === 'customer' ? 'Customer' : 'Vendor'}`}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '16px', color: '#64748b', fontSize: '14px' }}>
          Already have account? <Link to="/login" style={{ color: '#0ea5e9', fontWeight: 600 }}>Login karo</Link>
        </p>
      </div>
    </div>
  );
}

// ─── SHARED COMPONENTS ───────────────────────────────────────────
function Input({ label, type='text', value, onChange }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <label style={labelStyle}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)}
        required style={inputStyle} />
    </div>
  );
}

const pageWrap = { minHeight: '100vh', background: '#f0f9ff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' };
const card = { background: 'white', borderRadius: '20px', padding: '36px', width: '100%', maxWidth: '420px', boxShadow: '0 8px 40px rgba(14,165,233,0.12)' };
const cardTitle = { margin: '8px 0 4px', fontFamily: "'Syne',sans-serif", fontSize: '22px', color: '#0c4a6e', fontWeight: 800 };
const cardSub = { margin: 0, color: '#64748b', fontSize: '14px' };
const labelStyle = { display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 600, color: '#374151' };
const inputStyle = { width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box', outline: 'none' };
const submitBtn = { width: '100%', padding: '13px', background: 'linear-gradient(135deg,#0369a1,#0ea5e9)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: 700, cursor: 'pointer', marginTop: '4px' };

export default Login;
