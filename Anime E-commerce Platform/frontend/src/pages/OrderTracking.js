import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../utils/api';

const STEPS = [
  { key:'pending',          icon:'📋', label:'Order Placed' },
  { key:'processing',       icon:'⚙️',  label:'Processing' },
  { key:'packed',           icon:'📦', label:'Packed' },
  { key:'shipped',          icon:'🚚', label:'Shipped' },
  { key:'out_for_delivery', icon:'🏍️', label:'Out for Delivery' },
  { key:'delivered',        icon:'✅', label:'Delivered' },
];

const STATUS_ORDER = ['pending','processing','packed','shipped','out_for_delivery','delivered'];
const STATUS_COLOR = { pending:'#f59e0b', processing:'#8b5cf6', packed:'#3b82f6', shipped:'#06b6d4', out_for_delivery:'#f97316', delivered:'#10b981', cancelled:'#ef4444' };

export default function OrderTracking() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/orders/track/${id}`).then(r => setOrder(r.data.order)).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loader"><div className="spinner"/></div>;
  if (!order) return <div style={{textAlign:'center',padding:80}}><h2>Order not found</h2><Link to="/dashboard">Back</Link></div>;

  const currentIdx = order.orderStatus === 'cancelled' ? -1 : STATUS_ORDER.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === 'cancelled';

  return (
    <div style={{maxWidth:860,margin:'0 auto',padding:'40px 24px'}}>
      {/* Header */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:40,flexWrap:'wrap',gap:16}}>
        <div>
          <Link to="/dashboard" style={{color:'#8b5cf6',fontWeight:700,fontSize:15,display:'inline-flex',alignItems:'center',gap:6,marginBottom:12}}>← Back to Dashboard</Link>
          <h1 style={{fontFamily:'Orbitron',fontSize:26,fontWeight:700,marginBottom:4}}>Order Tracking</h1>
          <p style={{color:'#7c6fa0',fontWeight:600}}>#{order._id.slice(-10).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'})}</p>
        </div>
        <div style={{textAlign:'right'}}>
          {order.trackingNumber && <div style={{background:'#f3eeff',borderRadius:10,padding:'8px 16px',marginBottom:8}}><span style={{color:'#7c6fa0',fontSize:13}}>Tracking No:</span><br/><span style={{fontFamily:'Orbitron',fontWeight:700,color:'#6d28d9',fontSize:16}}>{order.trackingNumber}</span></div>}
          {order.estimatedDelivery && !isCancelled && (
            <div style={{background:'#f0fdf4',borderRadius:10,padding:'8px 16px'}}>
              <span style={{color:'#7c6fa0',fontSize:13}}>Est. Delivery:</span><br/>
              <span style={{fontWeight:700,color:'#16a34a'}}>{new Date(order.estimatedDelivery).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}</span>
            </div>
          )}
        </div>
      </div>

      {/* Progress Stepper */}
      {!isCancelled ? (
        <div style={{background:'#fff',borderRadius:24,border:'1px solid #e2d9f3',padding:'40px 32px',marginBottom:32}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',position:'relative'}}>
            {/* connector line */}
            <div style={{position:'absolute',top:28,left:'8%',right:'8%',height:3,background:'#e2d9f3',zIndex:0}}>
              <div style={{height:'100%',background:'linear-gradient(90deg,#8b5cf6,#6d28d9)',width:`${Math.max(0,(currentIdx/5)*100)}%`,transition:'width 0.8s ease',borderRadius:3}}/>
            </div>
            {STEPS.map((step,i) => {
              const done = i <= currentIdx;
              const active = i === currentIdx;
              return (
                <div key={step.key} style={{display:'flex',flexDirection:'column',alignItems:'center',flex:1,position:'relative',zIndex:1}}>
                  <div style={{
                    width:56,height:56,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',
                    fontSize:22,marginBottom:12,transition:'all 0.4s',
                    background: done ? 'linear-gradient(135deg,#8b5cf6,#6d28d9)' : '#f3eeff',
                    border: active ? '3px solid #a855f7' : done ? '3px solid #6d28d9' : '2px solid #e2d9f3',
                    boxShadow: active ? '0 0 20px rgba(139,92,246,0.5)' : done ? '0 4px 12px rgba(139,92,246,0.3)' : 'none',
                    transform: active ? 'scale(1.15)' : 'scale(1)'
                  }}>{step.icon}</div>
                  <span style={{fontSize:12,fontWeight:700,textAlign:'center',color: done?'#6d28d9':'#7c6fa0',lineHeight:1.3}}>{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div style={{background:'#fff1f1',borderRadius:20,border:'2px solid #fecaca',padding:32,marginBottom:32,textAlign:'center'}}>
          <div style={{fontSize:48,marginBottom:12}}>❌</div>
          <h2 style={{fontFamily:'Orbitron',fontSize:22,color:'#ef4444',marginBottom:8}}>Order Cancelled</h2>
          <p style={{color:'#7c6fa0'}}>This order has been cancelled.</p>
        </div>
      )}

      {/* Tracking History */}
      <div style={{background:'#fff',borderRadius:24,border:'1px solid #e2d9f3',padding:32,marginBottom:32}}>
        <h2 style={{fontFamily:'Orbitron',fontSize:18,fontWeight:700,marginBottom:24}}>📍 Tracking History</h2>
        <div style={{position:'relative',paddingLeft:32}}>
          <div style={{position:'absolute',left:10,top:0,bottom:0,width:2,background:'#e2d9f3',borderRadius:1}}/>
          {(order.trackingHistory || []).slice().reverse().map((h,i) => (
            <div key={i} style={{position:'relative',marginBottom:20}}>
              <div style={{position:'absolute',left:-27,width:14,height:14,borderRadius:'50%',background: i===0?'#8b5cf6':'#c4b5fd',border:'2px solid #fff',boxShadow:'0 0 0 2px #8b5cf6'}}/>
              <div style={{background: i===0?'#f3eeff':'#fafafa',borderRadius:12,padding:'12px 16px',border: i===0?'1px solid #c4b5fd':'1px solid #f3eeff'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:4}}>
                  <span style={{fontWeight:700,color: i===0?'#6d28d9':'#4b3a6d',fontSize:15,textTransform:'capitalize'}}>{h.status?.replace(/_/g,' ')}</span>
                  <span style={{color:'#7c6fa0',fontSize:13}}>{new Date(h.timestamp).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</span>
                </div>
                <p style={{color:'#7c6fa0',fontSize:14,margin:0}}>{h.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:24}}>
        {/* Order Items */}
        <div style={{background:'#fff',borderRadius:20,border:'1px solid #e2d9f3',padding:24}}>
          <h3 style={{fontFamily:'Orbitron',fontSize:16,fontWeight:700,marginBottom:20}}>Order Items</h3>
          {order.items.map((item,i) => (
            <div key={i} style={{display:'flex',gap:14,marginBottom:16,alignItems:'center'}}>
              <img src={item.image} alt={item.name} style={{width:52,height:52,objectFit:'cover',borderRadius:10}} onError={e=>e.target.src='https://via.placeholder.com/52?text=🎌'}/>
              <div style={{flex:1}}>
                <p style={{fontWeight:700,fontSize:14,lineHeight:1.3,marginBottom:2}}>{item.name}</p>
                <p style={{color:'#7c6fa0',fontSize:13}}>×{item.quantity} · ₹{item.price?.toLocaleString()}</p>
              </div>
              <span style={{fontWeight:700,color:'#6d28d9'}}>₹{(item.price*item.quantity)?.toLocaleString()}</span>
            </div>
          ))}
        </div>

        {/* Summary & Delivery */}
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          <div style={{background:'#fff',borderRadius:20,border:'1px solid #e2d9f3',padding:24}}>
            <h3 style={{fontFamily:'Orbitron',fontSize:16,fontWeight:700,marginBottom:16}}>Payment Summary</h3>
            {[['Subtotal',`₹${order.subtotal?.toLocaleString()}`],['Shipping',order.shipping===0?'FREE':`₹${order.shipping}`],['Tax',`₹${order.tax?.toLocaleString()}`]].map(([l,v])=>(
              <div key={l} style={{display:'flex',justifyContent:'space-between',marginBottom:8,color:'#4b3a6d'}}><span>{l}</span><span style={{fontWeight:700}}>{v}</span></div>
            ))}
            {order.discountAmount > 0 && <div style={{display:'flex',justifyContent:'space-between',marginBottom:8,color:'#16a34a'}}><span>Discount</span><span style={{fontWeight:700}}>-₹{order.discountAmount?.toLocaleString()}</span></div>}
            {order.pointsRedeemed > 0 && <div style={{display:'flex',justifyContent:'space-between',marginBottom:8,color:'#f59e0b'}}><span>Points Redeemed ({order.pointsRedeemed} pts)</span><span style={{fontWeight:700}}>-₹{Math.floor(order.pointsRedeemed/10)}</span></div>}
            <div style={{borderTop:'2px solid #e2d9f3',paddingTop:10,marginTop:4,display:'flex',justifyContent:'space-between'}}>
              <span style={{fontFamily:'Orbitron',fontWeight:700}}>Total</span>
              <span style={{fontFamily:'Orbitron',fontWeight:900,color:'#6d28d9',fontSize:18}}>₹{order.total?.toLocaleString()}</span>
            </div>
            {order.pointsEarned > 0 && <div style={{background:'#fffbeb',borderRadius:8,padding:'8px 12px',marginTop:12,textAlign:'center',fontSize:13,fontWeight:700,color:'#d97706'}}>⭐ +{order.pointsEarned} points earned from this order!</div>}
          </div>
          <div style={{background:'#fff',borderRadius:20,border:'1px solid #e2d9f3',padding:24}}>
            <h3 style={{fontFamily:'Orbitron',fontSize:16,fontWeight:700,marginBottom:16}}>Delivery Address</h3>
            <div style={{color:'#4b3a6d',lineHeight:2,fontSize:15}}>
              <strong>{order.shippingAddress?.name}</strong><br/>
              {order.shippingAddress?.street}<br/>
              {order.shippingAddress?.city}, {order.shippingAddress?.state} — {order.shippingAddress?.zipCode}<br/>
              📞 {order.shippingAddress?.phone}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
