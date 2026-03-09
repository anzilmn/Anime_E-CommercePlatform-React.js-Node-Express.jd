import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';

const ANIME_META = {
  'Demon Slayer':    { color:'#ef4444', bg:'#fff1f1', icon:'🗡️',  desc:'The Demon Slayer Corps stands strong. Browse all Kimetsu no Yaiba merchandise.' },
  'Naruto':          { color:'#f97316', bg:'#fff7ed', icon:'🍃',  desc:"Believe it! Explore the Hidden Leaf's finest anime gear." },
  'One Piece':       { color:'#f59e0b', bg:'#fffbeb', icon:'⚓',  desc:'Set sail with the Straw Hat crew. One Piece collectibles & apparel.' },
  'Attack on Titan': { color:'#6b7280', bg:'#f9fafb', icon:'🏰', desc:'Beyond the Walls — Survey Corps gear, figures & weapons.' },
  'Dragon Ball Z':   { color:'#eab308', bg:'#fefce8', icon:'🐉', desc:'Power level over 9000! The best DBZ collection in the galaxy.' },
  'My Hero Academia':{ color:'#3b82f6', bg:'#eff6ff', icon:'⚡', desc:'Plus Ultra! All your MHA hero gear in one place.' },
  'Bleach':          { color:'#8b5cf6', bg:'#f5f3ff', icon:'☠️', desc:"Bankai! Ichigo's world of Soul Reapers and hollows." },
  'Jujutsu Kaisen':  { color:'#7c3aed', bg:'#f5f3ff', icon:'🔮', desc:'Domain Expansion — the cursed energy collection.' },
  'Sword Art Online':{ color:'#06b6d4', bg:'#ecfeff', icon:'🎮', desc:'Dive into Aincrad. SAO figures, blades and more.' },
  'Pokemon':         { color:'#facc15', bg:'#fefce8', icon:'⚡', desc:'Gotta catch em all! Pokemon plushies and collectibles.' },
};

const POPULAR = ['Demon Slayer','Naruto','One Piece','Attack on Titan','Dragon Ball Z','My Hero Academia','Bleach','Jujutsu Kaisen','Sword Art Online','Pokemon'];

export default function AnimeFilter() {
  const { series } = useParams();
  const decoded = decodeURIComponent(series);
  const meta = ANIME_META[decoded] || { color:'#8b5cf6', bg:'#f3eeff', icon:'🎌', desc:`Browse all ${decoded} merchandise.` };
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setLoading(true);
    API.get(`/products?animeSeries=${encodeURIComponent(decoded)}&limit=50`)
      .then(r => { setProducts(r.data.products); setTotal(r.data.total); })
      .catch(console.error).finally(() => setLoading(false));
  }, [decoded]);

  return (
    <div>
      {/* Hero Banner */}
      <div style={{background:`linear-gradient(135deg, ${meta.color}22, ${meta.bg})`,borderBottom:`3px solid ${meta.color}33`,padding:'60px 24px',textAlign:'center',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundImage:`radial-gradient(circle at 20% 50%, ${meta.color}15 0%, transparent 60%), radial-gradient(circle at 80% 50%, ${meta.color}10 0%, transparent 60%)`}}/>
        <div style={{position:'relative',zIndex:1}}>
          <div style={{fontSize:64,marginBottom:16}}>{meta.icon}</div>
          <h1 style={{fontFamily:'Orbitron',fontSize:'clamp(28px,5vw,52px)',fontWeight:900,marginBottom:16,color:'#1a0533'}}>{decoded}</h1>
          <p style={{color:'#7c6fa0',fontSize:18,marginBottom:24,maxWidth:500,margin:'0 auto 24px'}}>{meta.desc}</p>
          <span style={{background:meta.color,color:'#fff',borderRadius:20,padding:'6px 20px',fontWeight:700,fontSize:15}}>{total} Products Found</span>
        </div>
      </div>

      <div style={{maxWidth:1400,margin:'0 auto',padding:'40px 24px'}}>
        {/* Browse Other Series */}
        <div style={{marginBottom:48}}>
          <h3 style={{fontFamily:'Orbitron',fontSize:16,color:'#7c6fa0',marginBottom:20,letterSpacing:2}}>BROWSE OTHER SERIES</h3>
          <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
            {POPULAR.filter(s=>s!==decoded).map(s => {
              const m = ANIME_META[s] || {};
              return (
                <Link key={s} to={`/anime/${encodeURIComponent(s)}`} style={{
                  background:'#fff',border:`2px solid ${m.color||'#e2d9f3'}22`,borderRadius:30,padding:'8px 20px',
                  fontWeight:700,fontSize:14,color:m.color||'#8b5cf6',display:'flex',alignItems:'center',gap:8,
                  transition:'all 0.2s',textDecoration:'none'
                }}
                  onMouseEnter={e=>{e.currentTarget.style.background=m.bg||'#f3eeff';e.currentTarget.style.borderColor=m.color||'#8b5cf6';}}
                  onMouseLeave={e=>{e.currentTarget.style.background='#fff';e.currentTarget.style.borderColor=`${m.color||'#e2d9f3'}22`;}}>
                  {m.icon} {s}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Products */}
        {loading ? <div className="spinner"/> : products.length === 0 ? (
          <div style={{textAlign:'center',padding:'80px 20px',color:'#7c6fa0'}}>
            <div style={{fontSize:64,marginBottom:16}}>{meta.icon}</div>
            <h3 style={{fontFamily:'Orbitron',fontSize:22,marginBottom:12}}>No products yet</h3>
            <p>We're sourcing {decoded} products — check back soon!</p>
            <Link to="/shop" style={{display:'inline-block',marginTop:24,background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',borderRadius:12,padding:'12px 28px',fontWeight:700}}>Browse All Products</Link>
          </div>
        ) : (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))',gap:24}}>
            {products.map(p => <ProductCard key={p._id} product={p}/>)}
          </div>
        )}
      </div>
    </div>
  );
}
