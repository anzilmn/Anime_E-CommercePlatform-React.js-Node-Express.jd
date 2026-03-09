import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  { name:'Clothing', icon:'👘', color:'#8b5cf6', bg:'#f3eeff' },
  { name:'Swords',   icon:'⚔️',  color:'#ef4444', bg:'#fff1f1' },
  { name:'Figures',  icon:'🗿', color:'#3b82f6', bg:'#eff6ff' },
  { name:'Gadgets',  icon:'🔮', color:'#10b981', bg:'#f0fdf4' },
  { name:'Toys',     icon:'🎮', color:'#f59e0b', bg:'#fffbeb' },
  { name:'Accessories', icon:'💎', color:'#ec4899', bg:'#fdf2f8' },
];

const ANIME_SERIES = [
  { name:'Naruto',           icon:'🍃', color:'#f97316', count:'120+' },
  { name:'One Piece',        icon:'⚓', color:'#f59e0b', count:'95+' },
  { name:'Attack on Titan',  icon:'🏰', color:'#6b7280', count:'85+' },
  { name:'Demon Slayer',     icon:'🗡️', color:'#ef4444', count:'110+' },
  { name:'Dragon Ball Z',    icon:'🐉', color:'#eab308', count:'75+' },
  { name:'My Hero Academia', icon:'⚡', color:'#3b82f6', count:'90+' },
  { name:'Jujutsu Kaisen',   icon:'🔮', color:'#7c3aed', count:'65+' },
  { name:'Bleach',           icon:'☠️', color:'#8b5cf6', count:'70+' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState({ d:0, h:0, m:0, s:0 });

  useEffect(() => {
    const load = async () => {
      try {
        const [f, t] = await Promise.all([API.get('/products?featured=true&limit=4'), API.get('/products?trending=true&limit=4')]);
        setFeatured(f.data.products);
        setTrending(t.data.products);
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  // Flash sale countdown (24h rolling)
  useEffect(() => {
    const target = new Date(); target.setHours(23,59,59,999);
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) return;
      setCountdown({ d:0, h:Math.floor(diff/3600000), m:Math.floor((diff%3600000)/60000), s:Math.floor((diff%60000)/1000) });
    };
    tick(); const iv = setInterval(tick, 1000); return ()=>clearInterval(iv);
  }, []);

  return (
    <div>
      {/* HERO */}
      <section style={{background:'linear-gradient(135deg,#0f0720 0%,#1a0533 40%,#2d0a5e 70%,#1a0533 100%)',minHeight:580,display:'flex',alignItems:'center',position:'relative',overflow:'hidden',padding:'80px 24px'}}>
        {[{w:300,h:300,top:'5%',left:'2%',c:'#8b5cf6'},{w:200,h:200,bottom:'10%',right:'8%',c:'#ec4899'},{w:150,h:150,top:'50%',right:'28%',c:'#3b82f6'}].map((o,i)=>(
          <div key={i} style={{position:'absolute',width:o.w,height:o.h,background:`radial-gradient(circle,${o.c}30,transparent)`,borderRadius:'50%',top:o.top,left:o.left,right:o.right,bottom:o.bottom,animation:`float ${3+i}s ease-in-out infinite`,animationDelay:`${i*0.5}s`}}/>
        ))}
        <div style={{maxWidth:1400,margin:'0 auto',width:'100%',position:'relative',zIndex:1}}>
          <div style={{maxWidth:620}}>
            <div style={{display:'inline-block',background:'rgba(139,92,246,0.2)',border:'1px solid rgba(139,92,246,0.4)',borderRadius:30,padding:'6px 20px',color:'#c4b5fd',fontSize:13,fontWeight:600,marginBottom:24,letterSpacing:2}}>⚡ ANIME UNIVERSE STORE</div>
            <h1 style={{fontFamily:'Orbitron',fontSize:'clamp(32px,5vw,68px)',fontWeight:900,lineHeight:1.1,marginBottom:24,color:'#fff'}}>
              Bring Your<span style={{display:'block',background:'linear-gradient(135deg,#a855f7,#ec4899)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>Anime World</span>To Life
            </h1>
            <p style={{fontSize:18,color:'#c4b5fd',marginBottom:40,lineHeight:1.8}}>Premium merch from 50+ anime series. Figures, swords, clothing & more.</p>
            <div style={{display:'flex',gap:14,flexWrap:'wrap'}}>
              <Link to="/shop" style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',borderRadius:12,padding:'13px 30px',fontFamily:'Orbitron',fontWeight:700,fontSize:15,boxShadow:'0 0 30px rgba(139,92,246,0.6)'}}>Shop Now ⚡</Link>
              <Link to="/custom-order" style={{background:'rgba(255,255,255,0.1)',border:'1px solid rgba(255,255,255,0.25)',color:'#fff',borderRadius:12,padding:'13px 30px',fontFamily:'Orbitron',fontWeight:700,fontSize:15}}>🎨 Custom Order</Link>
            </div>
          </div>
        </div>
        <div style={{position:'absolute',bottom:0,left:0,right:0,background:'rgba(255,255,255,0.05)',backdropFilter:'blur(10px)',borderTop:'1px solid rgba(255,255,255,0.1)',display:'flex',justifyContent:'center',gap:60,padding:'18px',flexWrap:'wrap'}}>
          {[['10K+','Products'],['50K+','Fans'],['100+','Series'],['4.9★','Rating']].map(([n,l])=>(
            <div key={l} style={{textAlign:'center'}}><div style={{fontFamily:'Orbitron',fontSize:20,fontWeight:700,color:'#a855f7'}}>{n}</div><div style={{fontSize:12,color:'#7c6fa0'}}>{l}</div></div>
          ))}
        </div>
      </section>

      {/* ANIME SERIES FILTER */}
      <section style={{maxWidth:1400,margin:'0 auto',padding:'80px 24px 40px'}}>
        <div style={{textAlign:'center',marginBottom:48}}>
          <h2 style={{fontFamily:'Orbitron',fontSize:28,fontWeight:700,marginBottom:8}}>🌸 Browse By Anime Series</h2>
          <p style={{color:'#7c6fa0'}}>Find merchandise from your favourite series</p>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:20}}>
          {ANIME_SERIES.map(s=>(
            <Link key={s.name} to={`/anime/${encodeURIComponent(s.name)}`} style={{background:'#fff',borderRadius:20,padding:'24px 20px',border:`2px solid ${s.color}22`,textAlign:'center',transition:'all 0.3s',textDecoration:'none',display:'block',position:'relative',overflow:'hidden'}}
              onMouseEnter={e=>{e.currentTarget.style.border=`2px solid ${s.color}`;e.currentTarget.style.transform='translateY(-6px)';e.currentTarget.style.boxShadow=`0 12px 40px ${s.color}30`;}}
              onMouseLeave={e=>{e.currentTarget.style.border=`2px solid ${s.color}22`;e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='none';}}>
              <div style={{position:'absolute',top:0,left:0,right:0,height:4,background:`linear-gradient(90deg,${s.color},transparent)`}}/>
              <div style={{fontSize:42,marginBottom:12}}>{s.icon}</div>
              <div style={{fontFamily:'Orbitron',fontWeight:700,fontSize:14,color:s.color,marginBottom:4}}>{s.name}</div>
              <div style={{fontSize:13,color:'#7c6fa0'}}>{s.count} products</div>
            </Link>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section style={{maxWidth:1400,margin:'0 auto',padding:'40px 24px'}}>
        <h2 style={{fontFamily:'Orbitron',fontSize:26,fontWeight:700,marginBottom:8,textAlign:'center'}}>Shop By Category</h2>
        <p style={{textAlign:'center',color:'#7c6fa0',marginBottom:40}}>Explore our vast anime collection</p>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:16}}>
          {CATEGORIES.map(cat=>(
            <Link key={cat.name} to={`/shop?search=${cat.name}`} style={{background:'#fff',borderRadius:18,padding:'26px 16px',textAlign:'center',border:`2px solid ${cat.bg}`,transition:'all 0.3s',display:'block'}}
              onMouseEnter={e=>{e.currentTarget.style.border=`2px solid ${cat.color}`;e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.boxShadow=`0 8px 24px ${cat.color}30`;}}
              onMouseLeave={e=>{e.currentTarget.style.border=`2px solid ${cat.bg}`;e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='none';}}>
              <div style={{fontSize:38,marginBottom:12}}>{cat.icon}</div>
              <div style={{fontWeight:700,fontFamily:'Orbitron',fontSize:12,color:cat.color}}>{cat.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section style={{maxWidth:1400,margin:'0 auto',padding:'40px 24px'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:36}}>
          <div><h2 style={{fontFamily:'Orbitron',fontSize:26,fontWeight:700,marginBottom:6}}>Featured Products</h2><p style={{color:'#7c6fa0'}}>Handpicked premium selections</p></div>
          <Link to="/shop?featured=true" style={{background:'#f3eeff',color:'#8b5cf6',borderRadius:10,padding:'10px 20px',fontWeight:700,fontSize:14}}>View All →</Link>
        </div>
        {loading ? <div className="spinner"/> : (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))',gap:24}}>
            {featured.map(p=><ProductCard key={p._id} product={p}/>)}
          </div>
        )}
      </section>

      {/* FLASH SALE BANNER */}
      <section style={{margin:'40px 24px',borderRadius:24,background:'linear-gradient(135deg,#1a0533,#2d0a5e)',padding:'50px 40px',display:'grid',gridTemplateColumns:'1fr auto',gap:40,alignItems:'center',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundImage:'radial-gradient(circle at 10% 50%,rgba(139,92,246,0.3) 0%,transparent 50%),radial-gradient(circle at 90% 50%,rgba(236,72,153,0.2) 0%,transparent 50%)'}}/>
        <div style={{position:'relative',zIndex:1}}>
          <div style={{fontFamily:'Orbitron',fontSize:12,letterSpacing:3,color:'#ec4899',marginBottom:12}}>⚡ TODAY ONLY</div>
          <h2 style={{fontFamily:'Orbitron',fontSize:'clamp(24px,4vw,44px)',fontWeight:900,color:'#fff',marginBottom:12}}>UP TO 40% OFF</h2>
          <p style={{color:'rgba(255,255,255,0.7)',fontSize:17,marginBottom:28}}>On all limited edition figures & collectibles. Use code <strong style={{color:'#f59e0b'}}>ANIME20</strong></p>
          <Link to="/shop?featured=true" style={{background:'linear-gradient(135deg,#ec4899,#a855f7)',color:'#fff',borderRadius:12,padding:'12px 30px',fontFamily:'Orbitron',fontWeight:700,fontSize:14,display:'inline-block'}}>Grab Deal</Link>
        </div>
        <div style={{position:'relative',zIndex:1,textAlign:'center'}}>
          <p style={{color:'rgba(255,255,255,0.5)',fontSize:13,marginBottom:12,fontFamily:'Orbitron',letterSpacing:2}}>ENDS IN</p>
          <div style={{display:'flex',gap:10}}>
            {[['h','Hrs'],['m','Min'],['s','Sec']].map(([k,l])=>(
              <div key={k} style={{background:'rgba(255,255,255,0.1)',borderRadius:12,padding:'12px 16px',minWidth:64,textAlign:'center',border:'1px solid rgba(255,255,255,0.2)'}}>
                <div style={{fontFamily:'Orbitron',fontWeight:900,fontSize:24,color:'#fff'}}>{String(countdown[k]).padStart(2,'0')}</div>
                <div style={{fontSize:11,color:'rgba(255,255,255,0.5)',letterSpacing:1}}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING */}
      <section style={{maxWidth:1400,margin:'0 auto',padding:'40px 24px 80px'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:36}}>
          <div><h2 style={{fontFamily:'Orbitron',fontSize:26,fontWeight:700,marginBottom:6}}>🔥 Trending Now</h2><p style={{color:'#7c6fa0'}}>Most popular this week</p></div>
          <Link to="/shop?trending=true" style={{background:'#fff1f1',color:'#ef4444',borderRadius:10,padding:'10px 20px',fontWeight:700,fontSize:14}}>View All →</Link>
        </div>
        {loading ? <div className="spinner"/> : (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))',gap:24}}>
            {trending.map(p=><ProductCard key={p._id} product={p}/>)}
          </div>
        )}
      </section>
    </div>
  );
}
