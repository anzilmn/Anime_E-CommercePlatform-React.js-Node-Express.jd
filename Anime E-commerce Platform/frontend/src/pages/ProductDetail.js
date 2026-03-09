import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LEVEL_COLORS = { Bronze:'#cd7f32', Silver:'#c0c0c0', Gold:'#ffd700', Platinum:'#e5e4e2', Diamond:'#b9f2ff' };
const SORT_OPTIONS = [['newest','Newest First'],['highest','Highest Rated'],['lowest','Lowest Rated'],['helpful','Most Helpful']];

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [alsoBought, setAlsoBought] = useState([]);
  const [qty, setQty] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating:5, title:'', comment:'' });
  const [reviewSort, setReviewSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const loadReviews = async () => {
    const rd = await API.get(`/reviews/${id}?sort=${reviewSort}`);
    setReviews(rd.data.reviews);
  };

  useEffect(() => {
    const load = async () => {
      try {
        const [pd, rd, sim, ab] = await Promise.all([
          API.get(`/products/${id}`),
          API.get(`/reviews/${id}?sort=${reviewSort}`),
          API.get(`/recommendations/similar/${id}`),
          API.get(`/recommendations/also-bought/${id}`)
        ]);
        setProduct(pd.data.product);
        setReviews(rd.data.reviews);
        setSimilar(sim.data.products);
        setAlsoBought(ab.data.products);
      } catch { navigate('/shop'); }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  useEffect(() => { if (reviews.length) loadReviews(); }, [reviewSort]);

  // Countdown timer for limited items
  useEffect(() => {
    if (!product?.isLimited || !product?.limitedUntil) return;
    const tick = () => {
      const diff = new Date(product.limitedUntil) - Date.now();
      if (diff <= 0) { setCountdown('Expired'); return; }
      const d = Math.floor(diff/86400000);
      const h = Math.floor((diff%86400000)/3600000);
      const m = Math.floor((diff%3600000)/60000);
      const s = Math.floor((diff%60000)/1000);
      setCountdown({ d,h,m,s });
    };
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, [product]);

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Login to review'); return; }
    try {
      await API.post('/reviews', { product: id, ...reviewForm });
      toast.success('Review submitted! ⭐');
      loadReviews();
      const pd = await API.get(`/products/${id}`);
      setProduct(pd.data.product);
      setReviewForm({ rating:5, title:'', comment:'' });
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  if (loading) return <div className="page-loader"><div className="spinner"/></div>;
  if (!product) return null;
  const discount = product.originalPrice ? Math.round((1-product.price/product.originalPrice)*100) : 0;
  const rb = product.ratingBreakdown || {};
  const totalRv = reviews.length || 1;

  return (
    <div style={{maxWidth:1400,margin:'0 auto',padding:'40px 24px'}}>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:60,marginBottom:60}}>
        {/* Image */}
        <div>
          <div style={{borderRadius:24,overflow:'hidden',border:'1px solid #e2d9f3',background:'#f8f5ff',height:480,marginBottom:16}}>
            <img src={product.image} alt={product.name} style={{width:'100%',height:'100%',objectFit:'cover'}} onError={e=>e.target.src='https://via.placeholder.com/500x480?text=Anime+Product'}/>
          </div>
        </div>

        {/* Details */}
        <div>
          {product.badge && <span style={{background:product.badge==='HOT'?'#ef4444':product.badge==='NEW'?'#3b82f6':product.badge==='LIMITED'?'#8b5cf6':'#10b981',color:'#fff',borderRadius:6,padding:'4px 12px',fontSize:12,fontFamily:'Orbitron',fontWeight:700,marginBottom:16,display:'inline-block'}}>{product.badge}</span>}
          {product.isLimited && <span style={{background:'#fff7ed',border:'1px solid #fed7aa',color:'#ea580c',borderRadius:6,padding:'4px 12px',fontSize:12,fontFamily:'Orbitron',fontWeight:700,marginLeft:8}}>LIMITED EDITION</span>}
          <Link to={`/anime/${encodeURIComponent(product.animeSeries)}`} style={{display:'block',color:'#8b5cf6',fontWeight:700,marginBottom:8,marginTop:12}}>{product.animeSeries} →</Link>
          <h1 style={{fontFamily:'Orbitron',fontSize:26,fontWeight:700,marginBottom:12,lineHeight:1.3}}>{product.name}</h1>
          
          {/* Stars */}
          <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:16}}>
            <div style={{display:'flex',gap:2}}>
              {[1,2,3,4,5].map(s=>(
                <span key={s} style={{fontSize:20,color:s<=Math.round(product.rating)?'#f59e0b':'#e2d9f3'}}>★</span>
              ))}
            </div>
            <span style={{fontWeight:700,color:'#4b3a6d'}}>{product.rating}</span>
            <span style={{color:'#7c6fa0'}}>({product.numReviews} reviews)</span>
          </div>

          {/* Price */}
          <div style={{display:'flex',alignItems:'baseline',gap:14,marginBottom:16}}>
            <span style={{fontFamily:'Orbitron',fontSize:34,fontWeight:900,color:'#6d28d9'}}>₹{product.price?.toLocaleString()}</span>
            {product.originalPrice && <span style={{fontSize:18,textDecoration:'line-through',color:'#7c6fa0'}}>₹{product.originalPrice?.toLocaleString()}</span>}
            {discount>0 && <span style={{background:'#dcfce7',color:'#16a34a',borderRadius:8,padding:'4px 12px',fontWeight:700}}>{discount}% OFF</span>}
          </div>

          {/* Countdown for limited */}
          {product.isLimited && countdown && typeof countdown === 'object' && (
            <div style={{background:'linear-gradient(135deg,#fff7ed,#fee2e2)',border:'2px solid #fed7aa',borderRadius:16,padding:'16px 20px',marginBottom:16}}>
              <div style={{fontSize:13,fontWeight:700,color:'#ea580c',marginBottom:10,fontFamily:'Orbitron',letterSpacing:1}}>⏰ LIMITED DROP ENDS IN</div>
              <div style={{display:'flex',gap:12}}>
                {[['d','Days'],['h','Hours'],['m','Mins'],['s','Secs']].map(([k,l])=>(
                  <div key={k} style={{textAlign:'center',background:'#ea580c',borderRadius:10,padding:'8px 14px',minWidth:56}}>
                    <div style={{fontFamily:'Orbitron',fontWeight:900,fontSize:20,color:'#fff'}}>{String(countdown[k]).padStart(2,'0')}</div>
                    <div style={{fontSize:10,color:'rgba(255,255,255,0.8)',letterSpacing:1}}>{l}</div>
                  </div>
                ))}
              </div>
              {product.stock <= 5 && <div style={{marginTop:10,color:'#ef4444',fontWeight:700,fontSize:14}}>🔥 Only {product.stock} left in stock!</div>}
            </div>
          )}

          <p style={{color:'#4b3a6d',lineHeight:1.8,marginBottom:20,fontSize:16}}>{product.description}</p>

          {/* Stock */}
          <div style={{background:product.stock>0?'#f0fdf4':'#fff1f1',border:`1px solid ${product.stock>0?'#86efac':'#fecaca'}`,borderRadius:12,padding:'10px 16px',marginBottom:20,display:'inline-flex',alignItems:'center',gap:8}}>
            <span style={{color:product.stock>0?'#16a34a':'#ef4444',fontWeight:700}}>
              {product.stock>10?`✅ In Stock (${product.stock} available)`:product.stock>0?`⚠️ Only ${product.stock} left!`:'❌ Out of Stock'}
            </span>
          </div>

          {/* Qty */}
          <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:20}}>
            <div style={{display:'flex',alignItems:'center',border:'1px solid #e2d9f3',borderRadius:12,overflow:'hidden'}}>
              <button onClick={()=>setQty(q=>Math.max(1,q-1))} style={{padding:'10px 16px',background:'#f3eeff',border:'none',fontSize:18,fontWeight:700,color:'#8b5cf6'}}>−</button>
              <span style={{padding:'10px 20px',fontWeight:700,fontSize:18}}>{qty}</span>
              <button onClick={()=>setQty(q=>Math.min(product.stock,q+1))} style={{padding:'10px 16px',background:'#f3eeff',border:'none',fontSize:18,fontWeight:700,color:'#8b5cf6'}}>+</button>
            </div>
          </div>

          <div style={{display:'flex',gap:12,marginBottom:16}}>
            <button disabled={product.stock===0} onClick={()=>{addToCart(product,qty);toast.success(`${qty}× added! 🛒`);}} style={{flex:1,background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',border:'none',borderRadius:14,padding:'14px',fontWeight:700,fontSize:17,boxShadow:'0 4px 20px rgba(139,92,246,0.4)',opacity:product.stock===0?0.5:1}}>Add to Cart ⚡</button>
            <button onClick={async()=>{try{await API.post('/wishlist/toggle',{productId:product._id});toast.success('Wishlist updated!');}catch{toast.error('Login to save');}}} style={{padding:'14px 20px',background:'#fff1f1',border:'1px solid #fecaca',borderRadius:14,fontSize:20,color:'#ef4444'}}>♡</button>
          </div>

          {product.allowCustomOrder && (
            <Link to={`/custom-order?product=${product._id}`} style={{display:'flex',alignItems:'center',gap:10,background:'linear-gradient(135deg,#fffbeb,#fef3c7)',border:'2px solid #fcd34d',borderRadius:14,padding:'14px 20px',color:'#d97706',fontWeight:700,fontSize:15,textDecoration:'none',marginBottom:16}}>
              <span style={{fontSize:22}}>🎨</span>
              <div><div>Customize This Product</div><div style={{fontSize:13,fontWeight:400,color:'#92400e'}}>{product.customOrderNote}</div></div>
            </Link>
          )}

          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            {[['🚚','Free Shipping','Orders ₹999+'],['↩️','7-Day Returns','Hassle free'],['🔒','Secure Pay','100% safe'],['⭐','5 pts/₹100','Earn rewards']].map(([icon,title,sub])=>(
              <div key={title} style={{background:'#f8f5ff',borderRadius:12,padding:'12px',display:'flex',alignItems:'center',gap:8}}>
                <span style={{fontSize:18}}>{icon}</span><div><div style={{fontWeight:700,fontSize:13}}>{title}</div><div style={{fontSize:11,color:'#7c6fa0'}}>{sub}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rating Breakdown */}
      <div style={{background:'#fff',borderRadius:24,border:'1px solid #e2d9f3',padding:40,marginBottom:32,display:'grid',gridTemplateColumns:'200px 1fr',gap:40,alignItems:'center'}}>
        <div style={{textAlign:'center'}}>
          <div style={{fontFamily:'Orbitron',fontSize:56,fontWeight:900,color:'#6d28d9',lineHeight:1}}>{product.rating}</div>
          <div style={{fontSize:24,color:'#f59e0b',margin:'8px 0'}}>{'★'.repeat(Math.round(product.rating))}</div>
          <div style={{color:'#7c6fa0',fontSize:15}}>{product.numReviews} reviews</div>
        </div>
        <div>
          {[[5,'five'],[4,'four'],[3,'three'],[2,'two'],[1,'one']].map(([n,k])=>{
            const cnt = rb[k]||0; const pct = Math.round((cnt/totalRv)*100);
            return (
              <div key={n} style={{display:'flex',alignItems:'center',gap:12,marginBottom:8}}>
                <span style={{width:16,textAlign:'right',color:'#f59e0b',fontWeight:700}}>{n}</span>
                <span style={{fontSize:14,color:'#f59e0b'}}>★</span>
                <div style={{flex:1,height:10,background:'#f3eeff',borderRadius:5,overflow:'hidden'}}>
                  <div style={{height:'100%',background:'linear-gradient(90deg,#f59e0b,#fbbf24)',width:`${pct}%`,borderRadius:5,transition:'width 0.6s ease'}}/>
                </div>
                <span style={{width:44,fontSize:13,color:'#7c6fa0'}}>{cnt} ({pct}%)</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reviews */}
      <div style={{background:'#fff',borderRadius:24,border:'1px solid #e2d9f3',padding:40,marginBottom:48}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:32,flexWrap:'wrap',gap:16}}>
          <h2 style={{fontFamily:'Orbitron',fontSize:22,fontWeight:700}}>Customer Reviews</h2>
          <select value={reviewSort} onChange={e=>setReviewSort(e.target.value)} style={{padding:'8px 14px',borderRadius:10,border:'1px solid #e2d9f3',fontFamily:'Rajdhani,sans-serif',fontSize:15,outline:'none'}}>
            {SORT_OPTIONS.map(([v,l])=><option key={v} value={v}>{l}</option>)}
          </select>
        </div>

        {/* Add Review */}
        {user ? (
          <form onSubmit={handleReview} style={{background:'#f8f5ff',borderRadius:16,padding:24,marginBottom:40,border:'1px solid #e2d9f3'}}>
            <h3 style={{fontWeight:700,marginBottom:16}}>Write a Review</h3>
            <div style={{marginBottom:14}}>
              <label style={{display:'block',fontWeight:700,marginBottom:8,fontSize:14}}>Your Rating</label>
              <div style={{display:'flex',gap:6}}>
                {[1,2,3,4,5].map(r=>(
                  <button key={r} type="button" onClick={()=>setReviewForm(f=>({...f,rating:r}))} style={{fontSize:30,background:'none',border:'none',color:r<=reviewForm.rating?'#f59e0b':'#d1d5db',cursor:'pointer',transition:'transform 0.1s'}}
                    onMouseEnter={e=>e.target.style.transform='scale(1.2)'}
                    onMouseLeave={e=>e.target.style.transform='scale(1)'}>★</button>
                ))}
                <span style={{marginLeft:8,fontWeight:700,color:'#6d28d9',alignSelf:'center'}}>{['','Terrible','Poor','Average','Good','Excellent'][reviewForm.rating]}</span>
              </div>
            </div>
            <input value={reviewForm.title} onChange={e=>setReviewForm(f=>({...f,title:e.target.value}))} placeholder="Review headline..." style={{width:'100%',padding:'10px 14px',borderRadius:10,border:'1px solid #e2d9f3',marginBottom:12,fontSize:15,fontFamily:'Rajdhani,sans-serif',outline:'none'}}/>
            <textarea value={reviewForm.comment} onChange={e=>setReviewForm(f=>({...f,comment:e.target.value}))} placeholder="Tell others about your experience..." required rows={4} style={{width:'100%',padding:'10px 14px',borderRadius:10,border:'1px solid #e2d9f3',fontSize:15,fontFamily:'Rajdhani,sans-serif',resize:'vertical',outline:'none'}}/>
            <button type="submit" style={{marginTop:12,background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',border:'none',borderRadius:10,padding:'10px 24px',fontWeight:700,fontSize:16}}>Submit Review ⭐</button>
          </form>
        ) : (
          <div style={{background:'#f8f5ff',borderRadius:16,padding:20,marginBottom:32,textAlign:'center'}}>
            <Link to="/login" style={{color:'#8b5cf6',fontWeight:700,fontSize:16}}>Login to write a review →</Link>
          </div>
        )}

        {/* Review List */}
        {reviews.length === 0 ? (
          <div style={{textAlign:'center',padding:'40px',color:'#7c6fa0'}}>
            <div style={{fontSize:48,marginBottom:12}}>💬</div>
            <p style={{fontSize:17}}>No reviews yet. Be the first!</p>
          </div>
        ) : reviews.map(r=>(
          <div key={r._id} style={{borderBottom:'1px solid #f3eeff',paddingBottom:20,marginBottom:20}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:8}}>
              <div style={{display:'flex',alignItems:'center',gap:12}}>
                <div style={{width:42,height:42,borderRadius:'50%',background:'linear-gradient(135deg,#8b5cf6,#ec4899)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:700,fontSize:18}}>{r.user?.name?.[0]}</div>
                <div>
                  <div style={{display:'flex',alignItems:'center',gap:8}}>
                    <span style={{fontWeight:700,fontSize:15}}>{r.user?.name}</span>
                    {r.user?.level && <span style={{background:LEVEL_COLORS[r.user.level]+'33',color:LEVEL_COLORS[r.user.level],border:`1px solid ${LEVEL_COLORS[r.user.level]}`,borderRadius:20,padding:'1px 8px',fontSize:11,fontWeight:700}}>{r.user.level}</span>}
                    {r.verifiedPurchase && <span style={{background:'#dcfce7',color:'#16a34a',borderRadius:20,padding:'1px 8px',fontSize:11,fontWeight:700}}>✅ Verified Purchase</span>}
                  </div>
                  <div style={{color:'#f59e0b',fontSize:16}}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>
                </div>
              </div>
              <span style={{color:'#7c6fa0',fontSize:13}}>{new Date(r.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</span>
            </div>
            {r.title && <p style={{fontWeight:700,margin:'10px 0 4px',fontSize:16}}>{r.title}</p>}
            <p style={{color:'#4b3a6d',lineHeight:1.7,margin:'8px 0'}}>{r.comment}</p>
            <button onClick={async()=>{try{const res=await API.put(`/reviews/${r._id}/helpful`);toast.success(`Marked as helpful!`);}catch{}}} style={{background:'none',border:'1px solid #e2d9f3',borderRadius:8,padding:'4px 12px',fontSize:13,color:'#7c6fa0',cursor:'pointer'}}>👍 Helpful {r.helpful>0?`(${r.helpful})`:''}</button>
          </div>
        ))}
      </div>

      {/* You May Also Like */}
      {similar.length > 0 && (
        <div style={{marginBottom:48}}>
          <h2 style={{fontFamily:'Orbitron',fontSize:22,fontWeight:700,marginBottom:8}}>You May Also Like</h2>
          <p style={{color:'#7c6fa0',marginBottom:24}}>From {product.animeSeries} & similar categories</p>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:20}}>
            {similar.slice(0,4).map(p=>(
              <Link key={p._id} to={`/product/${p._id}`} style={{background:'#fff',borderRadius:16,border:'1px solid #e2d9f3',overflow:'hidden',textDecoration:'none',transition:'all 0.2s'}}
                onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(139,92,246,0.2)';}}
                onMouseLeave={e=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='none';}}>
                <img src={p.image} alt={p.name} style={{width:'100%',height:160,objectFit:'cover'}} onError={e=>e.target.src='https://via.placeholder.com/220x160?text=🎌'}/>
                <div style={{padding:14}}>
                  <p style={{fontWeight:700,fontSize:14,marginBottom:4,lineHeight:1.3}}>{p.name}</p>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                    <span style={{fontFamily:'Orbitron',color:'#6d28d9',fontWeight:700}}>₹{p.price?.toLocaleString()}</span>
                    <span style={{color:'#f59e0b',fontSize:13}}>★ {p.rating}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Customers Also Bought */}
      {alsoBought.length > 0 && (
        <div>
          <h2 style={{fontFamily:'Orbitron',fontSize:22,fontWeight:700,marginBottom:8}}>Customers Also Bought</h2>
          <p style={{color:'#7c6fa0',marginBottom:24}}>Frequently ordered together</p>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:20}}>
            {alsoBought.slice(0,4).map(p=>(
              <Link key={p._id} to={`/product/${p._id}`} style={{background:'#fff',borderRadius:16,border:'1px solid #e2d9f3',overflow:'hidden',textDecoration:'none',transition:'all 0.2s'}}
                onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(139,92,246,0.2)';}}
                onMouseLeave={e=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='none';}}>
                <img src={p.image} alt={p.name} style={{width:'100%',height:160,objectFit:'cover'}} onError={e=>e.target.src='https://via.placeholder.com/220x160?text=🎌'}/>
                <div style={{padding:14}}>
                  <p style={{fontWeight:700,fontSize:14,marginBottom:4,lineHeight:1.3}}>{p.name}</p>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                    <span style={{fontFamily:'Orbitron',color:'#6d28d9',fontWeight:700}}>₹{p.price?.toLocaleString()}</span>
                    <span style={{color:'#f59e0b',fontSize:13}}>★ {p.rating}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
