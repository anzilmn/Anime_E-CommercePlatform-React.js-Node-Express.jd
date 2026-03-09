import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { cart, removeFromCart, updateQty, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (cart.length === 0) return (
    <div style={{ textAlign:'center', padding:'100px 24px' }}>
      <div style={{ fontSize:80, marginBottom:24 }}>🛒</div>
      <h2 style={{ fontFamily:'Orbitron', fontSize:28, marginBottom:16 }}>Your Cart is Empty</h2>
      <p style={{ color:'#7c6fa0', marginBottom:32 }}>Discover amazing anime merchandise!</p>
      <Link to="/shop" style={{ background:'linear-gradient(135deg, #8b5cf6, #6d28d9)', color:'#fff', borderRadius:12, padding:'14px 32px', fontWeight:700, fontSize:16 }}>Shop Now</Link>
    </div>
  );

  const shipping = total > 999 ? 0 : 99;
  const tax = Math.round(total * 0.18);

  return (
    <div style={{ maxWidth:1200, margin:'0 auto', padding:'40px 24px' }}>
      <h1 style={{ fontFamily:'Orbitron', fontSize:28, fontWeight:700, marginBottom:40 }}>Shopping Cart ({cart.length} items)</h1>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 380px', gap:32, alignItems:'start' }}>
        {/* Cart Items */}
        <div>
          {cart.map(item => (
            <div key={item._id} style={{ background:'#fff', borderRadius:16, border:'1px solid #e2d9f3', padding:20, marginBottom:16, display:'flex', gap:20, alignItems:'center' }}>
              <img src={item.image} alt={item.name} style={{ width:90, height:90, objectFit:'cover', borderRadius:12, background:'#f8f5ff' }} onError={e=>e.target.src='https://via.placeholder.com/90?text=🎌'} />
              <div style={{ flex:1 }}>
                <h3 style={{ fontWeight:700, fontSize:17, marginBottom:4 }}>{item.name}</h3>
                <p style={{ color:'#8b5cf6', fontSize:14, marginBottom:8 }}>{item.animeSeries}</p>
                <span style={{ fontFamily:'Orbitron', fontWeight:700, fontSize:18, color:'#6d28d9' }}>₹{item.price?.toLocaleString()}</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', border:'1px solid #e2d9f3', borderRadius:10, overflow:'hidden' }}>
                <button onClick={() => updateQty(item._id, item.quantity-1)} style={{ padding:'8px 14px', background:'#f3eeff', border:'none', fontSize:16, fontWeight:700, color:'#8b5cf6' }}>−</button>
                <span style={{ padding:'8px 16px', fontWeight:700 }}>{item.quantity}</span>
                <button onClick={() => updateQty(item._id, item.quantity+1)} style={{ padding:'8px 14px', background:'#f3eeff', border:'none', fontSize:16, fontWeight:700, color:'#8b5cf6' }}>+</button>
              </div>
              <div style={{ textAlign:'right', minWidth:100 }}>
                <div style={{ fontFamily:'Orbitron', fontWeight:700, fontSize:17, color:'#1a0533', marginBottom:8 }}>₹{(item.price * item.quantity).toLocaleString()}</div>
                <button onClick={() => removeFromCart(item._id)} style={{ background:'none', border:'none', color:'#ef4444', fontWeight:600, fontSize:14 }}>Remove</button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div style={{ background:'#fff', borderRadius:20, border:'1px solid #e2d9f3', padding:28, position:'sticky', top:100 }}>
          <h2 style={{ fontFamily:'Orbitron', fontSize:18, fontWeight:700, marginBottom:24 }}>Order Summary</h2>
          {[['Subtotal', `₹${total.toLocaleString()}`],['Shipping', shipping === 0 ? 'FREE' : `₹${shipping}`],['Tax (18%)', `₹${tax.toLocaleString()}`]].map(([label,val]) => (
            <div key={label} style={{ display:'flex', justifyContent:'space-between', marginBottom:14, fontSize:16, color:'#4b3a6d' }}>
              <span>{label}</span><span style={{ fontWeight:700 }}>{val}</span>
            </div>
          ))}
          <div style={{ borderTop:'2px solid #e2d9f3', paddingTop:14, marginTop:4, display:'flex', justifyContent:'space-between', marginBottom:24 }}>
            <span style={{ fontFamily:'Orbitron', fontWeight:700, fontSize:18 }}>Total</span>
            <span style={{ fontFamily:'Orbitron', fontWeight:900, fontSize:22, color:'#6d28d9' }}>₹{(total + shipping + tax).toLocaleString()}</span>
          </div>
          {shipping === 0 && <div style={{ background:'#dcfce7', borderRadius:10, padding:'8px 14px', color:'#16a34a', fontWeight:700, fontSize:14, marginBottom:20, textAlign:'center' }}>🎉 Free Shipping Applied!</div>}
          <button onClick={() => user ? navigate('/checkout') : navigate('/login')} style={{ width:'100%', background:'linear-gradient(135deg, #8b5cf6, #6d28d9)', color:'#fff', border:'none', borderRadius:14, padding:'14px', fontWeight:700, fontSize:17, marginBottom:12, boxShadow:'0 4px 20px rgba(139,92,246,0.4)' }}>
            {user ? 'Proceed to Checkout' : 'Login to Checkout'}
          </button>
          <Link to="/shop" style={{ display:'block', textAlign:'center', color:'#8b5cf6', fontWeight:600, fontSize:15 }}>← Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
