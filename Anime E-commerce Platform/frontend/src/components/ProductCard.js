import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const handleWishlist = async (e) => {
    e.preventDefault();
    try {
      await API.post('/wishlist/toggle', { productId: product._id });
      toast.success('Wishlist updated!');
    } catch { toast.error('Login to save wishlist'); }
  };

  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

  return (
    <div style={{
      background: '#fff', borderRadius: 20, overflow: 'hidden',
      border: '1px solid #e2d9f3', transition: 'all 0.3s',
      position: 'relative'
    }}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-6px)'; e.currentTarget.style.boxShadow='0 12px 40px rgba(139,92,246,0.25)'; e.currentTarget.style.borderColor='#c4b5fd'; }}
      onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='none'; e.currentTarget.style.borderColor='#e2d9f3'; }}>
      
      {/* Badge */}
      {product.badge && (
        <div style={{
          position: 'absolute', top: 12, left: 12, zIndex: 2,
          background: product.badge === 'HOT' ? '#ef4444' : product.badge === 'NEW' ? '#3b82f6' : product.badge === 'LIMITED' ? '#8b5cf6' : '#10b981',
          color: '#fff', borderRadius: 6, padding: '3px 10px',
          fontFamily: 'Orbitron', fontSize: 11, fontWeight: 700
        }}>{product.badge}</div>
      )}

      {/* Wishlist */}
      <button onClick={handleWishlist} style={{
        position: 'absolute', top: 12, right: 12, zIndex: 2,
        background: 'rgba(255,255,255,0.9)', border: 'none', borderRadius: 8,
        width: 34, height: 34, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>♡</button>

      {/* Image */}
      <Link to={`/product/${product._id}`}>
        <div style={{ height: 220, overflow: 'hidden', background: '#f8f5ff' }}>
          <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
            onMouseEnter={e => e.target.style.transform='scale(1.08)'}
            onMouseLeave={e => e.target.style.transform='scale(1)'}
            onError={e => e.target.src='https://via.placeholder.com/400x220?text=Anime+Product'}
          />
        </div>
      </Link>

      {/* Info */}
      <div style={{ padding: '16px' }}>
        <p style={{ fontSize: 12, color: '#8b5cf6', fontWeight: 600, marginBottom: 4 }}>{product.animeSeries}</p>
        <Link to={`/product/${product._id}`}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1a0533', marginBottom: 8, lineHeight: 1.3 }}>{product.name}</h3>
        </Link>
        
        {/* Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
          <span style={{ color: '#f59e0b', fontSize: 14 }}>{'★'.repeat(Math.round(product.rating))}</span>
          <span style={{ color: '#7c6fa0', fontSize: 13 }}>({product.numReviews})</span>
        </div>

        {/* Price */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <span style={{ fontSize: 20, fontWeight: 800, color: '#6d28d9' }}>₹{product.price?.toLocaleString()}</span>
          {product.originalPrice && <span style={{ fontSize: 14, textDecoration: 'line-through', color: '#7c6fa0' }}>₹{product.originalPrice?.toLocaleString()}</span>}
          {discount > 0 && <span style={{ background: '#dcfce7', color: '#16a34a', borderRadius: 4, padding: '1px 6px', fontSize: 12, fontWeight: 700 }}>{discount}% OFF</span>}
        </div>

        <button onClick={() => { addToCart(product); toast.success('Added to cart! 🛒'); }} style={{
          width: '100%', background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
          color: '#fff', border: 'none', borderRadius: 10, padding: '10px',
          fontWeight: 700, fontSize: 15, transition: 'all 0.2s',
          boxShadow: '0 4px 15px rgba(139,92,246,0.3)'
        }}
          onMouseEnter={e => { e.target.style.transform='scale(1.02)'; e.target.style.boxShadow='0 6px 20px rgba(139,92,246,0.5)'; }}
          onMouseLeave={e => { e.target.style.transform='scale(1)'; e.target.style.boxShadow='0 4px 15px rgba(139,92,246,0.3)'; }}>
          Add to Cart ⚡
        </button>
      </div>
    </div>
  );
}
