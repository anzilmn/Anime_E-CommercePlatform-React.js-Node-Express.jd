import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { cart, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name:user?.name||'', email:'', phone:'', street:'', city:'', state:'', zipCode:'', country:'India' });
  const [payMethod, setPayMethod] = useState('COD');
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [pointsToRedeem, setPointsToRedeem] = useState(0);
  const [userPoints, setUserPoints] = useState(0);
  const [pointsLoaded, setPointsLoaded] = useState(false);
  const [orderId, setOrderId] = useState(null);

  React.useEffect(() => {
    API.get('/rewards/my').then(r => { setUserPoints(r.data.points); setPointsLoaded(true); }).catch(()=>{});
  }, []);

  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  const shipping = total > 999 ? 0 : 99;
  const tax = Math.round(total * 0.18);
  const couponDiscount = couponApplied?.discount || 0;
  const pointsDiscount = Math.floor(pointsToRedeem / 10);
  const grandTotal = Math.max(0, total + shipping + tax - couponDiscount - pointsDiscount);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const { data } = await API.post('/orders/validate-coupon', { code: couponCode, subtotal: total });
      setCouponApplied(data);
      toast.success(`Coupon applied! -₹${data.discount} 🎉`);
    } catch (err) { toast.error(err.response?.data?.message || 'Invalid coupon'); setCouponApplied(null); }
    finally { setCouponLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const items = cart.map(i=>({ product:i._id, name:i.name, image:i.image, price:i.price, quantity:i.quantity }));
      const { data } = await API.post('/orders', { items, shippingAddress:form, paymentMethod:payMethod, subtotal:total, shipping, tax, couponCode: couponApplied?couponCode:'', pointsToRedeem });
      clearCart();
      setOrderId(data.order._id);
      toast.success('Order placed! 🎉');
    } catch (err) { toast.error(err.response?.data?.message||'Order failed'); }
    finally { setSubmitting(false); }
  };

  const inputStyle = { width:'100%', padding:'12px 14px', border:'1px solid #e2d9f3', borderRadius:10, fontSize:15, fontFamily:'Rajdhani,sans-serif', outline:'none', marginBottom:14 };

  if (orderId) return (
    <div style={{textAlign:'center',padding:'100px 24px'}}>
      <div style={{fontSize:80,marginBottom:24,animation:'float 2s ease-in-out infinite'}}>🎉</div>
      <h2 style={{fontFamily:'Orbitron',fontSize:32,fontWeight:700,marginBottom:16,color:'#6d28d9'}}>Order Confirmed!</h2>
      <p style={{color:'#7c6fa0',fontSize:18,marginBottom:32}}>Your anime merch is on its way! Track it in real-time.</p>
      <div style={{display:'flex',gap:16,justifyContent:'center',flexWrap:'wrap'}}>
        <button onClick={()=>navigate(`/order/${orderId}`)} style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',borderRadius:12,padding:'14px 28px',border:'none',fontWeight:700,fontSize:16}}>Track Order 🚚</button>
        <button onClick={()=>navigate('/dashboard')} style={{background:'#f3eeff',color:'#8b5cf6',borderRadius:12,padding:'14px 28px',border:'none',fontWeight:700,fontSize:16}}>Dashboard</button>
        <button onClick={()=>navigate('/shop')} style={{background:'#f8f5ff',color:'#7c6fa0',borderRadius:12,padding:'14px 28px',border:'none',fontWeight:700,fontSize:16}}>Continue Shopping</button>
      </div>
    </div>
  );

  return (
    <div style={{maxWidth:1100,margin:'0 auto',padding:'40px 24px'}}>
      <h1 style={{fontFamily:'Orbitron',fontSize:28,fontWeight:700,marginBottom:40}}>Checkout</h1>
      <form onSubmit={handleSubmit}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 380px',gap:32,alignItems:'start'}}>
          <div>
            {/* Shipping */}
            <div style={{background:'#fff',borderRadius:20,border:'1px solid #e2d9f3',padding:32,marginBottom:24}}>
              <h2 style={{fontFamily:'Orbitron',fontSize:18,marginBottom:24}}>📦 Shipping Info</h2>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
                {[['Full Name','name','text'],['Email','email','email'],['Phone','phone','text'],['Country','country','text']].map(([l,k,t])=>(
                  <div key={k}><label style={{display:'block',fontWeight:700,fontSize:13,marginBottom:6}}>{l} *</label><input required type={t} value={form[k]} onChange={e=>set(k,e.target.value)} style={{...inputStyle,marginBottom:0}}/></div>
                ))}
              </div>
              <div style={{marginTop:14}}><label style={{display:'block',fontWeight:700,fontSize:13,marginBottom:6}}>Street Address *</label><input required value={form.street} onChange={e=>set('street',e.target.value)} placeholder="House/Flat, Street, Area" style={inputStyle}/></div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:16}}>
                {[['City','city'],['State','state'],['ZIP','zipCode']].map(([l,k])=>(
                  <div key={k}><label style={{display:'block',fontWeight:700,fontSize:13,marginBottom:6}}>{l} *</label><input required value={form[k]} onChange={e=>set(k,e.target.value)} style={{...inputStyle,marginBottom:0}}/></div>
                ))}
              </div>
            </div>

            {/* Coupon */}
            <div style={{background:'#fff',borderRadius:20,border:'1px solid #e2d9f3',padding:32,marginBottom:24}}>
              <h2 style={{fontFamily:'Orbitron',fontSize:18,marginBottom:20}}>🎟️ Coupon Code</h2>
              <div style={{display:'flex',gap:12}}>
                <input value={couponCode} onChange={e=>setCouponCode(e.target.value.toUpperCase())} placeholder="Enter coupon code (e.g. ANIME20)" style={{flex:1,padding:'12px 14px',border:`1px solid ${couponApplied?'#86efac':'#e2d9f3'}`,borderRadius:10,fontSize:15,fontFamily:'Rajdhani,sans-serif',outline:'none'}}/>
                <button type="button" onClick={applyCoupon} disabled={couponLoading} style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',border:'none',borderRadius:10,padding:'12px 20px',fontWeight:700,fontSize:15,whiteSpace:'nowrap'}}>
                  {couponLoading?'Checking...':'Apply'}
                </button>
              </div>
              {couponApplied && <div style={{background:'#f0fdf4',border:'1px solid #86efac',borderRadius:10,padding:'10px 16px',marginTop:12,color:'#16a34a',fontWeight:700}}>🎉 {couponApplied.description} — -₹{couponApplied.discount}</div>}
              <div style={{marginTop:12,display:'flex',gap:8,flexWrap:'wrap'}}>
                {['ANIME20','WELCOME100','OTAKU15','DEMONSLAYER'].map(c=>(
                  <button key={c} type="button" onClick={()=>setCouponCode(c)} style={{background:'#f3eeff',border:'none',borderRadius:8,padding:'4px 12px',fontSize:13,color:'#8b5cf6',fontWeight:700,cursor:'pointer'}}>{c}</button>
                ))}
              </div>
            </div>

            {/* Points */}
            {pointsLoaded && userPoints > 0 && (
              <div style={{background:'linear-gradient(135deg,#fffbeb,#fef3c7)',borderRadius:20,border:'2px solid #fcd34d',padding:28,marginBottom:24}}>
                <h2 style={{fontFamily:'Orbitron',fontSize:18,marginBottom:8}}>⭐ Redeem Points</h2>
                <p style={{color:'#92400e',marginBottom:16,fontSize:15}}>You have <strong>{userPoints} points</strong> = ₹{Math.floor(userPoints/10)} off (10 pts = ₹1)</p>
                <div style={{display:'flex',alignItems:'center',gap:16}}>
                  <input type="range" min={0} max={userPoints} step={10} value={pointsToRedeem} onChange={e=>setPointsToRedeem(Number(e.target.value))} style={{flex:1,accentColor:'#f59e0b'}}/>
                  <span style={{fontFamily:'Orbitron',fontWeight:700,color:'#d97706',minWidth:120,textAlign:'right'}}>{pointsToRedeem} pts = ₹{Math.floor(pointsToRedeem/10)}</span>
                </div>
                {pointsToRedeem > 0 && <div style={{background:'#f59e0b',borderRadius:10,padding:'8px 16px',marginTop:12,color:'#fff',fontWeight:700,textAlign:'center'}}>-₹{pointsDiscount} points discount applied!</div>}
              </div>
            )}

            {/* Payment */}
            <div style={{background:'#fff',borderRadius:20,border:'1px solid #e2d9f3',padding:32}}>
              <h2 style={{fontFamily:'Orbitron',fontSize:18,marginBottom:20}}>💳 Payment Method</h2>
              {[['COD','Cash on Delivery','💵','Pay when delivered'],['Card','Credit/Debit Card','💳','Coming Soon'],['UPI','UPI Payment','📱','Coming Soon']].map(([val,label,icon,sub])=>(
                <label key={val} style={{display:'flex',alignItems:'center',gap:16,padding:'16px',border:`2px solid ${payMethod===val?'#8b5cf6':'#e2d9f3'}`,borderRadius:12,marginBottom:12,cursor:'pointer',background:payMethod===val?'#f3eeff':'#fff',transition:'all 0.2s'}}>
                  <input type="radio" name="pay" value={val} checked={payMethod===val} onChange={e=>setPayMethod(e.target.value)} style={{accentColor:'#8b5cf6'}}/>
                  <span style={{fontSize:24}}>{icon}</span>
                  <div><div style={{fontWeight:700,fontSize:16}}>{label}</div><div style={{color:'#7c6fa0',fontSize:13}}>{sub}</div></div>
                </label>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div style={{background:'#fff',borderRadius:20,border:'1px solid #e2d9f3',padding:28,position:'sticky',top:100}}>
            <h2 style={{fontFamily:'Orbitron',fontSize:18,fontWeight:700,marginBottom:20}}>Order Summary</h2>
            {cart.map(item=>(
              <div key={item._id} style={{display:'flex',gap:12,marginBottom:14,alignItems:'center'}}>
                <img src={item.image} alt={item.name} style={{width:48,height:48,objectFit:'cover',borderRadius:8}} onError={e=>e.target.src='https://via.placeholder.com/48?text=🎌'}/>
                <div style={{flex:1}}><p style={{fontWeight:700,fontSize:14,lineHeight:1.3}}>{item.name}</p><p style={{color:'#7c6fa0',fontSize:13}}>×{item.quantity}</p></div>
                <span style={{fontWeight:700}}>₹{(item.price*item.quantity).toLocaleString()}</span>
              </div>
            ))}
            <div style={{borderTop:'1px solid #e2d9f3',paddingTop:14,marginTop:8}}>
              {[['Subtotal',`₹${total.toLocaleString()}`],['Shipping',shipping===0?'FREE':`₹${shipping}`],['Tax (18%)',`₹${tax.toLocaleString()}`]].map(([l,v])=>(
                <div key={l} style={{display:'flex',justifyContent:'space-between',marginBottom:8,color:'#4b3a6d'}}><span>{l}</span><span style={{fontWeight:700}}>{v}</span></div>
              ))}
              {couponDiscount>0 && <div style={{display:'flex',justifyContent:'space-between',marginBottom:8,color:'#16a34a'}}><span>Coupon</span><span style={{fontWeight:700}}>-₹{couponDiscount}</span></div>}
              {pointsDiscount>0 && <div style={{display:'flex',justifyContent:'space-between',marginBottom:8,color:'#f59e0b'}}><span>Points</span><span style={{fontWeight:700}}>-₹{pointsDiscount}</span></div>}
              <div style={{borderTop:'2px solid #e2d9f3',paddingTop:12,display:'flex',justifyContent:'space-between',marginBottom:20,marginTop:4}}>
                <span style={{fontFamily:'Orbitron',fontWeight:700,fontSize:17}}>Total</span>
                <span style={{fontFamily:'Orbitron',fontWeight:900,fontSize:22,color:'#6d28d9'}}>₹{grandTotal.toLocaleString()}</span>
              </div>
            </div>
            <div style={{background:'#f0fdf4',borderRadius:10,padding:'8px 14px',marginBottom:16,fontSize:13,fontWeight:700,color:'#16a34a',textAlign:'center'}}>⭐ Earn ~{Math.floor(grandTotal/100)*5} points on this order!</div>
            <button type="submit" disabled={submitting} style={{width:'100%',background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',border:'none',borderRadius:14,padding:'14px',fontWeight:700,fontSize:17,boxShadow:'0 4px 20px rgba(139,92,246,0.4)',opacity:submitting?0.7:1}}>
              {submitting?'Placing Order...':'Place Order ⚡'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
