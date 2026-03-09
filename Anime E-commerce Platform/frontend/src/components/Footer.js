import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ background: '#0f0720', color: '#c4b5fd', padding: '60px 24px 30px', marginTop: 80 }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40, marginBottom: 40 }}>
          <div>
            <div style={{ fontFamily: 'Orbitron', fontWeight: 900, fontSize: 24, background: 'linear-gradient(135deg, #a855f7, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 16 }}>ANZIL</div>
            <p style={{ fontSize: 14, lineHeight: 1.8, color: '#7c6fa0' }}>Your ultimate destination for premium anime merchandise. From figures to swords, we bring your favorite anime to life.</p>
          </div>
          <div>
            <h4 style={{ fontFamily: 'Orbitron', fontSize: 14, color: '#a855f7', marginBottom: 16, letterSpacing: 2 }}>SHOP</h4>
            {['Clothing','Swords','Figures','Gadgets','Toys'].map(cat => (
              <Link key={cat} to={`/shop?category=${cat.toLowerCase()}`} style={{ display: 'block', color: '#7c6fa0', marginBottom: 8, fontSize: 15 }}>{cat}</Link>
            ))}
          </div>
          <div>
            <h4 style={{ fontFamily: 'Orbitron', fontSize: 14, color: '#a855f7', marginBottom: 16, letterSpacing: 2 }}>ACCOUNT</h4>
            {[{to:'/login',label:'Login'},{to:'/register',label:'Register'},{to:'/dashboard',label:'Dashboard'},{to:'/cart',label:'Cart'}].map(item => (
              <Link key={item.to} to={item.to} style={{ display: 'block', color: '#7c6fa0', marginBottom: 8, fontSize: 15 }}>{item.label}</Link>
            ))}
          </div>
          <div>
            <h4 style={{ fontFamily: 'Orbitron', fontSize: 14, color: '#a855f7', marginBottom: 16, letterSpacing: 2 }}>CONTACT</h4>
            <p style={{ color: '#7c6fa0', fontSize: 14, lineHeight: 2 }}>📧 support@anzil.store<br/>📞 +91 98765 43210<br/>📍 Kerala, India</p>
          </div>
        </div>
        <div style={{ borderTop: '1px solid #2d1b4e', paddingTop: 24, textAlign: 'center', color: '#7c6fa0', fontSize: 14 }}>
          © 2024 Anzil Anime Store. All rights reserved. Crafted with ❤️ for anime fans.
        </div>
      </div>
    </footer>
  );
}
