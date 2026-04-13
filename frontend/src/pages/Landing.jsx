import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { user } = useAuth();
  return (
    <div style={{ minHeight: '100vh', background: '#f0f9ff' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #0c4a6e 0%, #0369a1 60%, #0ea5e9 100%)',
        padding: '80px 24px', textAlign: 'center', color: 'white'
      }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>💧</div>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: '48px', fontWeight: 800, margin: '0 0 12px', letterSpacing: '-2px' }}>
          JalDoot
        </h1>
        <p style={{ fontSize: '20px', color: '#bae6fd', margin: '0 0 8px' }}>
          Shuddh Pani, Seedha Darwaze Par
        </p>
        <p style={{ fontSize: '15px', color: '#7dd3fc', margin: '0 0 36px' }}>
          Prayagraj ke students ke liye — water bottles ghar pe mangwao, koi jhanjhat nahi
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {user ? (
            <Link to={user.role === 'vendor' ? '/vendor/dashboard' : '/dashboard'}
              style={heroBtn('#0ea5e9', 'white')}>Go to Dashboard</Link>
          ) : (
            <>
              <Link to="/register?role=customer" style={heroBtn('white', '#0c4a6e')}>
                Book Water as Customer
              </Link>
              <Link to="/register?role=vendor" style={heroBtn('#0ea5e920', 'white')}>
                Join as Water Vendor
              </Link>
            </>
          )}
        </div>
      </div>

      {/* How it works */}
      <div style={{ padding: '60px 24px', maxWidth: '900px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontFamily: "'Syne',sans-serif", fontSize: '28px', color: '#0c4a6e', marginBottom: '40px' }}>
          Kaise Kaam Karta Hai?
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          {[
            { icon: '📱', title: 'Register Karo', desc: 'Customer ya Vendor — account banao 2 minute mein' },
            { icon: '📅', title: 'Slot Choose Karo', desc: 'Date aur time slot select karo apni suvidha ke hisab se' },
            { icon: '🚿', title: 'Vendor Ko Alert', desc: 'Vendor ko turant email aur notification jaata hai' },
            { icon: '🏠', title: 'Delivery Pa Lo', desc: 'Pani aa jaata hai, COD payment — bas itna kaafi hai' },
          ].map((s) => (
            <div key={s.title} style={{
              background: 'white', borderRadius: '16px', padding: '28px 20px',
              textAlign: 'center', boxShadow: '0 4px 20px rgba(14,165,233,0.1)',
              border: '1px solid #e0f2fe'
            }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>{s.icon}</div>
              <h3 style={{ margin: '0 0 8px', color: '#0c4a6e', fontSize: '16px' }}>{s.title}</h3>
              <p style={{ margin: 0, color: '#64748b', fontSize: '14px', lineHeight: 1.5 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Pricing */}
      <div style={{ background: 'white', padding: '40px 24px' }}>
        <h2 style={{ textAlign: 'center', fontFamily: "'Syne',sans-serif", fontSize: '24px', color: '#0c4a6e', marginBottom: '28px' }}>
          Price List
        </h2>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {[
            { size: '20L', price: '₹40', label: 'Standard Jug', popular: true },
            { size: '10L', price: '₹25', label: 'Medium Bottle' },
            { size: '5L',  price: '₹15', label: 'Small Bottle' },
          ].map((p) => (
            <div key={p.size} style={{
              background: p.popular ? 'linear-gradient(135deg,#0ea5e9,#0369a1)' : '#f0f9ff',
              color: p.popular ? 'white' : '#0c4a6e',
              borderRadius: '16px', padding: '24px 32px', textAlign: 'center',
              minWidth: '140px', position: 'relative'
            }}>
              {p.popular && <div style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', background: '#f59e0b', color: 'white', fontSize: '11px', padding: '3px 10px', borderRadius: '12px', fontWeight: 700 }}>POPULAR</div>}
              <div style={{ fontSize: '28px', fontWeight: 800 }}>{p.size}</div>
              <div style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0' }}>{p.price}</div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>{p.label}</div>
            </div>
          ))}
        </div>
        <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '13px', marginTop: '16px' }}>
          Payment: Cash on Delivery only
        </p>
      </div>

      <footer style={{ background: '#0c4a6e', color: '#7dd3fc', textAlign: 'center', padding: '20px', fontSize: '13px' }}>
        JalDoot — Made with love for Prayagraj students | +91 9839107549
      </footer>
    </div>
  );
}
const heroBtn = (bg, color) => ({
  background: bg, color, padding: '14px 28px', borderRadius: '12px',
  textDecoration: 'none', fontWeight: 700, fontSize: '15px', border: '2px solid transparent'
});
