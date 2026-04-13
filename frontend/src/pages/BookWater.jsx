import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const TIME_SLOTS = ['Morning (7-10 AM)', 'Afternoon (12-3 PM)', 'Evening (5-8 PM)'];
const SIZES = [
  { value: '20L', label: '20 Litre Jug', price: 40, icon: '🪣' },
  { value: '10L', label: '10 Litre Bottle', price: 25, icon: '🍶' },
  { value:  '5L', label: '5 Litre Bottle',  price: 15, icon: '🧴' },
];
const AREAS = ['Civil Lines','George Town','Jhunsi','Naini','Phaphamau','Allapur','Mumfordganj','Tagore Town','Lukerganj','Colonelganj','Kydganj','Atala','Dhumanganj'];

export default function BookWater() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [step, setStep] = useState(1); // 1=details, 2=review
  const [loading, setLoading] = useState(false);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  const [form, setForm] = useState({
    vendorId: '',
    bottles: 1,
    bottleSize: '20L',
    deliveryDate: minDate,
    timeSlot: TIME_SLOTS[0],
    address: user?.address || '',
    area: user?.area || 'Civil Lines',
    notes: '',
  });

  const selectedSize = SIZES.find(s => s.value === form.bottleSize);
  const totalAmount = form.bottles * (selectedSize?.price || 40);

  useEffect(() => {
    API.get(`/vendor/list?area=${form.area}`)
      .then(r => { setVendors(r.data); if (r.data[0]) setForm(f => ({...f, vendorId: r.data[0]._id})); })
      .catch(() => toast.error('Vendors load nahi hue'));
  }, [form.area]);

  const handleSubmit = async () => {
    if (!form.vendorId) return toast.error('Pehle vendor select karo');
    setLoading(true);
    try {
      await API.post('/bookings', form);
      toast.success('Booking ho gayi! Email bhi aayegi.');
      navigate('/my-bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f9ff', padding: '28px 20px' }}>
      <div style={{ maxWidth: '560px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontFamily: "'Syne',sans-serif", color: '#0c4a6e', fontSize: '26px', margin: '0 0 6px', fontWeight: 800 }}>
            💧 Pani Book Karo
          </h1>
          <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>
            Apni zaroorat ke hisab se bottle aur time choose karo
          </p>
        </div>

        {/* Steps indicator */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          {['Booking Details', 'Review & Confirm'].map((s, i) => (
            <div key={s} style={{ flex: 1, padding: '10px', textAlign: 'center', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
              background: step === i+1 ? '#0ea5e9' : step > i+1 ? '#dcfce7' : '#e0f2fe',
              color: step === i+1 ? 'white' : step > i+1 ? '#16a34a' : '#0369a1' }}>
              {step > i+1 ? '✓ ' : ''}{s}
            </div>
          ))}
        </div>

        <div style={{ background: 'white', borderRadius: '20px', padding: '28px', boxShadow: '0 4px 20px rgba(14,165,233,0.1)' }}>

          {step === 1 && (
            <>
              {/* Bottle Size */}
              <div style={{ marginBottom: '22px' }}>
                <label style={labelStyle}>Bottle Size Choose Karo</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {SIZES.map(s => (
                    <div key={s.value} onClick={() => setForm({...form, bottleSize: s.value})}
                      style={{ flex: 1, padding: '14px 10px', borderRadius: '12px', textAlign: 'center', cursor: 'pointer',
                        border: `2px solid ${form.bottleSize === s.value ? '#0ea5e9' : '#e2e8f0'}`,
                        background: form.bottleSize === s.value ? '#eff6ff' : 'white' }}>
                      <div style={{ fontSize: '24px' }}>{s.icon}</div>
                      <div style={{ fontWeight: 700, fontSize: '14px', color: '#0c4a6e' }}>{s.value}</div>
                      <div style={{ fontSize: '12px', color: '#22c55e', fontWeight: 600 }}>₹{s.price}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottles count */}
              <div style={{ marginBottom: '22px' }}>
                <label style={labelStyle}>Kitni Bottles Chahiye?</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <button onClick={() => setForm({...form, bottles: Math.max(1, form.bottles - 1)})}
                    style={counterBtn}>−</button>
                  <span style={{ fontSize: '28px', fontWeight: 800, color: '#0c4a6e', minWidth: '40px', textAlign: 'center' }}>
                    {form.bottles}
                  </span>
                  <button onClick={() => setForm({...form, bottles: Math.min(20, form.bottles + 1)})}
                    style={counterBtn}>+</button>
                  <span style={{ color: '#22c55e', fontWeight: 700, fontSize: '16px' }}>= ₹{totalAmount}</span>
                </div>
              </div>

              {/* Date */}
              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Delivery Date</label>
                <input type="date" value={form.deliveryDate} min={minDate}
                  onChange={e => setForm({...form, deliveryDate: e.target.value})}
                  style={inputStyle} />
              </div>

              {/* Time slot */}
              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Time Slot</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {TIME_SLOTS.map(slot => (
                    <div key={slot} onClick={() => setForm({...form, timeSlot: slot})}
                      style={{ padding: '12px 16px', borderRadius: '10px', cursor: 'pointer',
                        border: `2px solid ${form.timeSlot === slot ? '#0ea5e9' : '#e2e8f0'}`,
                        background: form.timeSlot === slot ? '#eff6ff' : 'white',
                        color: form.timeSlot === slot ? '#0369a1' : '#374151',
                        fontWeight: form.timeSlot === slot ? 700 : 400, fontSize: '14px' }}>
                      {slot === 'Morning (7-10 AM)' ? '🌅' : slot === 'Afternoon (12-3 PM)' ? '☀️' : '🌆'} {slot}
                    </div>
                  ))}
                </div>
              </div>

              {/* Area */}
              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Area (Prayagraj)</label>
                <select value={form.area} onChange={e => setForm({...form, area: e.target.value})} style={inputStyle}>
                  {AREAS.map(a => <option key={a}>{a}</option>)}
                </select>
              </div>

              {/* Vendor select */}
              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Vendor Select Karo</label>
                {vendors.length === 0
                  ? <p style={{ color: '#f59e0b', fontSize: '13px', background: '#fef3c7', padding: '10px', borderRadius: '8px' }}>
                      Is area mein koi vendor registered nahi hai. Area badlo ya baad mein try karo.
                    </p>
                  : <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {vendors.map(v => (
                        <div key={v._id} onClick={() => setForm({...form, vendorId: v._id})}
                          style={{ padding: '12px 16px', borderRadius: '10px', cursor: 'pointer',
                            border: `2px solid ${form.vendorId === v._id ? '#0ea5e9' : '#e2e8f0'}`,
                            background: form.vendorId === v._id ? '#eff6ff' : 'white' }}>
                          <div style={{ fontWeight: 700, color: '#0c4a6e' }}>{v.name}</div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>{v.phone} • {v.area}</div>
                        </div>
                      ))}
                    </div>
                }
              </div>

              {/* Address */}
              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Delivery Address</label>
                <input type="text" value={form.address} placeholder="Room no., building, street..."
                  onChange={e => setForm({...form, address: e.target.value})}
                  required style={inputStyle} />
              </div>

              {/* Notes */}
              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>Special Instructions (optional)</label>
                <textarea value={form.notes} rows={2} placeholder="e.g. Gate ke bahar rakh do, 2nd floor hai..."
                  onChange={e => setForm({...form, notes: e.target.value})}
                  style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <button onClick={() => {
                if (!form.address) return toast.error('Address daalo');
                if (!form.vendorId) return toast.error('Vendor choose karo');
                setStep(2);
              }} style={primaryBtn}>Review Booking →</button>
            </>
          )}

          {step === 2 && (
            <>
              <h3 style={{ margin: '0 0 20px', color: '#0c4a6e', fontFamily: "'Syne',sans-serif" }}>Booking Summary</h3>
              {[
                ['Bottle Size', `${selectedSize?.icon} ${form.bottleSize} (${selectedSize?.label})`],
                ['Quantity', `${form.bottles} bottle${form.bottles > 1 ? 's' : ''}`],
                ['Delivery Date', form.deliveryDate],
                ['Time Slot', form.timeSlot],
                ['Area', form.area],
                ['Address', form.address],
                ['Vendor', vendors.find(v => v._id === form.vendorId)?.name || '—'],
                ['Payment', 'Cash on Delivery (COD)'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f0f9ff' }}>
                  <span style={{ color: '#64748b', fontSize: '14px' }}>{k}</span>
                  <span style={{ color: '#0c4a6e', fontWeight: 600, fontSize: '14px', textAlign: 'right', maxWidth: '60%' }}>{v}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', marginTop: '4px' }}>
                <span style={{ fontWeight: 800, fontSize: '16px', color: '#0c4a6e' }}>Total Amount</span>
                <span style={{ fontWeight: 800, fontSize: '20px', color: '#22c55e' }}>₹{totalAmount}</span>
              </div>
              <p style={{ background: '#fef3c7', padding: '10px 14px', borderRadius: '10px', color: '#92400e', fontSize: '13px', margin: '0 0 20px' }}>
                Delivery ke time cash ready rakhna — exact change preferred
              </p>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setStep(1)} style={{ ...primaryBtn, background: '#f1f5f9', color: '#374151', flex: 1 }}>
                  ← Edit
                </button>
                <button onClick={handleSubmit} disabled={loading} style={{ ...primaryBtn, flex: 2 }}>
                  {loading ? 'Booking ho rahi hai...' : 'Confirm Booking ✓'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const labelStyle = { display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 700, color: '#374151' };
const inputStyle = { width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box', outline: 'none', fontFamily: 'inherit' };
const primaryBtn = { width: '100%', padding: '14px', background: 'linear-gradient(135deg,#0369a1,#0ea5e9)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: 700, cursor: 'pointer' };
const counterBtn = { width: '40px', height: '40px', borderRadius: '10px', border: '2px solid #0ea5e9', background: 'white', color: '#0ea5e9', fontSize: '20px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };
