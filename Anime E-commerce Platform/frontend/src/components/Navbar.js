import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ANIME_SERIES = ['Naruto','One Piece','Attack on Titan','Demon Slayer','Dragon Ball Z','My Hero Academia','Jujutsu Kaisen','Bleach'];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [dropOpen, setDropOpen] = useState(false);
  const [animeOpen, setAnimeOpen] = useState(false);

  return (
    <nav style={{background:'rgba(255,255,255,0.97)',backdropFilter:'blur(20px)',borderBottom:'1px solid #e2d9f3',position:'sticky',top:0,zIndex:1000,boxShadow:'0 2px 20px rgba(139,92,246,0.1)'}}>
      <div style={{maxWidth:1400,margin:'0 auto',padding:'0 24px',display:'flex',alignItems:'center',justifyContent:'space-between',height:68}}>
        {/* Logo */}
        <Link to="/" style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{background:'linear-gradient(135deg,#8b5cf6,#ec4899)',borderRadius:12,width:38,height:38,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,boxShadow:'0 0 15px rgba(139,92,246,0.5)'}}>⛩️</div>
          <span style={{fontFamily:'Orbitron',fontWeight:900,fontSize:20,background:'linear-gradient(135deg,#8b5cf6,#ec4899)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>AnimeVerse Store</span>
        </Link>

        {/* Nav */}
        <div style={{display:'flex',gap:4,alignItems:'center'}}>
          <Link to="/" style={{padding:'8px 14px',fontWeight:700,fontSize:15,color:'#4b3a6d',borderRadius:8,transition:'all 0.2s'}} onMouseEnter={e=>{e.target.style.background='#f3eeff';e.target.style.color='#8b5cf6';}} onMouseLeave={e=>{e.target.style.background='transparent';e.target.style.color='#4b3a6d';}}>Home</Link>
          <Link to="/shop" style={{padding:'8px 14px',fontWeight:700,fontSize:15,color:'#4b3a6d',borderRadius:8,transition:'all 0.2s'}} onMouseEnter={e=>{e.target.style.background='#f3eeff';e.target.style.color='#8b5cf6';}} onMouseLeave={e=>{e.target.style.background='transparent';e.target.style.color='#4b3a6d';}}>Shop</Link>

          {/* Anime Dropdown */}
          <div style={{position:'relative'}} onMouseEnter={()=>setAnimeOpen(true)} onMouseLeave={()=>setAnimeOpen(false)}>
            <button style={{padding:'8px 14px',fontWeight:700,fontSize:15,color:'#4b3a6d',borderRadius:8,border:'none',background:animeOpen?'#f3eeff':'transparent',cursor:'pointer',display:'flex',alignItems:'center',gap:4}}>
              Anime Series {animeOpen?'▲':'▼'}
            </button>
            {animeOpen && (
              <div style={{position:'absolute',top:'100%',left:0,background:'#fff',border:'1px solid #e2d9f3',borderRadius:16,boxShadow:'0 8px 30px rgba(139,92,246,0.2)',minWidth:220,overflow:'hidden',zIndex:200,paddingTop:8,paddingBottom:8}}>
                {ANIME_SERIES.map(s=>(
                  <Link key={s} to={`/anime/${encodeURIComponent(s)}`} onClick={()=>setAnimeOpen(false)} style={{display:'block',padding:'10px 20px',fontSize:15,fontWeight:600,color:'#4b3a6d',transition:'all 0.15s'}}
                    onMouseEnter={e=>{e.currentTarget.style.background='#f3eeff';e.currentTarget.style.color='#8b5cf6';}}
                    onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color='#4b3a6d';}}>
                    {s}
                  </Link>
                ))}
                <div style={{borderTop:'1px solid #f3eeff',margin:'8px 0'}}/>
                <Link to="/custom-order" onClick={()=>setAnimeOpen(false)} style={{display:'block',padding:'10px 20px',fontSize:15,fontWeight:700,color:'#d97706',transition:'all 0.15s'}}
                  onMouseEnter={e=>{e.currentTarget.style.background='#fffbeb';}}
                  onMouseLeave={e=>{e.currentTarget.style.background='transparent';}}>
                  🎨 Custom Order
                </Link>
              </div>
            )}
          </div>

          {user?.role === 'admin' && (
            <Link to="/admin" style={{padding:'8px 14px',fontWeight:700,fontSize:15,color:'#ef4444',borderRadius:8,transition:'all 0.2s'}} onMouseEnter={e=>{e.target.style.background='#fff1f1';}} onMouseLeave={e=>{e.target.style.background='transparent';}}>Admin ⚡</Link>
          )}
        </div>

        {/* Right */}
        <div style={{display:'flex',alignItems:'center',gap:14}}>
          <Link to="/cart" style={{position:'relative',background:'#f3eeff',borderRadius:10,padding:'8px 14px',display:'flex',alignItems:'center',gap:6,color:'#8b5cf6',fontWeight:700,fontSize:15}}>
            🛒 Cart
            {count>0&&<span style={{position:'absolute',top:-8,right:-8,background:'#ef4444',color:'#fff',borderRadius:'50%',width:20,height:20,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700}}>{count}</span>}
          </Link>

          {user ? (
            <div style={{position:'relative'}} onMouseLeave={()=>setDropOpen(false)}>
              <button onMouseEnter={()=>setDropOpen(true)} style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',border:'none',borderRadius:10,padding:'8px 16px',fontWeight:700,fontSize:14,display:'flex',alignItems:'center',gap:6,cursor:'pointer'}}>
                👤 {user.name?.split(' ')[0]}
              </button>
              {dropOpen && (
                <div style={{position:'absolute',right:0,top:'100%',background:'#fff',border:'1px solid #e2d9f3',borderRadius:14,boxShadow:'0 8px 30px rgba(139,92,246,0.2)',minWidth:170,overflow:'hidden',zIndex:200}}>
                  {[{to:'/dashboard',label:'📦 Dashboard'},{to:'/cart',label:'🛒 Cart'},{to:'/custom-order',label:'🎨 Custom Order'}].map(item=>(
                    <Link key={item.to} to={item.to} onClick={()=>setDropOpen(false)} style={{display:'block',padding:'11px 18px',fontSize:14,fontWeight:600,color:'#4b3a6d',borderBottom:'1px solid #f3eeff'}} onMouseEnter={e=>e.currentTarget.style.background='#f3eeff'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>{item.label}</Link>
                  ))}
                  <button onClick={()=>{setDropOpen(false);logout();navigate('/');}} style={{width:'100%',padding:'11px 18px',background:'none',border:'none',textAlign:'left',fontSize:14,fontWeight:600,color:'#ef4444',cursor:'pointer'}} onMouseEnter={e=>e.currentTarget.style.background='#fff1f1'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',borderRadius:10,padding:'8px 20px',fontWeight:700,fontSize:14}}>Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
