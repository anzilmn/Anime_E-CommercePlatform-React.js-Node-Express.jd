import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

const LEVEL_CONFIG = {
  Bronze:   { color:'#cd7f32', bg:'#fdf6ec', next:'Silver',   points:500,   icon:'🥉' },
  Silver:   { color:'#9ca3af', bg:'#f9fafb', next:'Gold',     points:2000,  icon:'🥈' },
  Gold:     { color:'#f59e0b', bg:'#fffbeb', next:'Platinum', points:5000,  icon:'🥇' },
  Platinum: { color:'#6b7280', bg:'#f8fafc', next:'Diamond',  points:10000, icon:'💎' },
  Diamond:  { color:'#06b6d4', bg:'#ecfeff', next:'Diamond',  points:10000, icon:'👑' },
};

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [rewards, setRewards] = useState(null);
  const [customOrders, setCustomOrders] = useState([]);
  const [tab, setTab] = useState('orders');
  const [profile, setProfile] = useState({ name:user?.name||'', email:'' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ord, wish, rew, co] = await Promise.all([
          API.get('/orders/my'), API.get('/wishlist'),
          API.get('/rewards/my'), API.get('/custom-orders/my')
        ]);
        setOrders(ord.data.orders);
        setWishlist(wish.data.wishlist);
        setRewards(rew.data);
        setCustomOrders(co.data.orders);
        setProfile({ name:user?.name||'', email:user?.email||'' });
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const statusColor = { pending:'#f59e0b', processing:'#8b5cf6', packed:'#3b82f6', shipped:'#06b6d4', out_for_delivery:'#f97316', delivered:'#10b981', cancelled:'#ef4444' };
  const TABS = [['orders','📦 Orders'],['wishlist','❤️ Wishlist'],['rewards','⭐ Rewards'],['custom','🎨 Custom'],['profile','⚙️ Profile']];
  const lvl = rewards?.level || user?.level || 'Bronze';
  const lc = LEVEL_CONFIG[lvl] || LEVEL_CONFIG.Bronze;

  return (
    <div style={{maxWidth:1100,margin:'0 auto',padding:'40px 24px'}}>
      {/* Header */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:32,flexWrap:'wrap',gap:16}}>
        <div>
          <h1 style={{fontFamily:'Orbitron',fontSize:28,fontWeight:700,marginBottom:4}}>My Dashboard</h1>
          <p style={{color:'#7c6fa0'}}>Welcome back, {user?.name}! 👋</p>
        </div>
        <div style={{display:'flex',gap:12,alignItems:'center'}}>
          {rewards && (
            <div style={{background:lc.bg,border:`1px solid ${lc.color}44`,borderRadius:12,padding:'10px 18px',display:'flex',alignItems:'center',gap:10}}>
              <span style={{fontSize:24}}>{lc.icon}</span>
              <div><div style={{fontWeight:700,color:lc.color,fontSize:15}}>{lvl} Member</div><div style={{fontSize:13,color:'#7c6fa0'}}>{rewards.points} points</div></div>
            </div>
          )}
          <button onClick={()=>{logout();navigate('/');}} style={{background:'#fff1f1',color:'#ef4444',border:'none',borderRadius:10,padding:'10px 20px',fontWeight:700}}>Logout</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:'flex',gap:4,background:'#f3eeff',borderRadius:14,padding:4,marginBottom:32,overflowX:'auto',width:'fit-content',maxWidth:'100%'}}>
        {TABS.map(([key,label])=>(
          <button key={key} onClick={()=>setTab(key)} style={{padding:'10px 18px',borderRadius:10,border:'none',fontWeight:700,fontSize:14,background:tab===key?'#8b5cf6':'transparent',color:tab===key?'#fff':'#7c6fa0',cursor:'pointer',whiteSpace:'nowrap'}}>{label}</button>
        ))}
      </div>

      {loading ? <div className="spinner"/> : (
        <>
          {/* ORDERS */}
          {tab==='orders' && (
            <div>
              {orders.length===0 ? (
                <div style={{textAlign:'center',padding:'60px',color:'#7c6fa0'}}><div style={{fontSize:60,marginBottom:16}}>📦</div><h3 style={{fontFamily:'Orbitron',fontSize:20,marginBottom:12}}>No Orders Yet</h3><Link to="/shop" style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',borderRadius:12,padding:'12px 28px',fontWeight:700,fontSize:16}}>Start Shopping</Link></div>
              ) : orders.map(order=>(
                <div key={order._id} style={{background:'#fff',borderRadius:16,border:'1px solid #e2d9f3',padding:24,marginBottom:16}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:14,flexWrap:'wrap',gap:8}}>
                    <div>
                      <p style={{fontFamily:'Orbitron',fontWeight:700,fontSize:13,color:'#7c6fa0',marginBottom:4}}>ORDER #{order._id.slice(-8).toUpperCase()}</p>
                      <p style={{color:'#7c6fa0',fontSize:14}}>{new Date(order.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'})}</p>
                    </div>
                    <div style={{display:'flex',gap:10,alignItems:'center'}}>
                      <span style={{background:statusColor[order.orderStatus]+'20',color:statusColor[order.orderStatus],borderRadius:8,padding:'5px 12px',fontWeight:700,fontSize:13,textTransform:'capitalize'}}>{order.orderStatus?.replace(/_/g,' ')}</span>
                      <Link to={`/order/${order._id}`} style={{background:'#f3eeff',color:'#8b5cf6',border:'none',borderRadius:8,padding:'6px 14px',fontWeight:700,fontSize:13,textDecoration:'none'}}>Track 🚚</Link>
                    </div>
                  </div>
                  <div style={{display:'flex',gap:10,marginBottom:12,flexWrap:'wrap'}}>
                    {order.items.map(item=>(
                      <div key={item._id} style={{display:'flex',alignItems:'center',gap:8,background:'#f8f5ff',borderRadius:10,padding:'8px 12px'}}>
                        <img src={item.image} alt={item.name} style={{width:38,height:38,objectFit:'cover',borderRadius:6}} onError={e=>e.target.src='https://via.placeholder.com/38?text=🎌'}/>
                        <div><p style={{fontWeight:700,fontSize:13}}>{item.name}</p><p style={{color:'#7c6fa0',fontSize:12}}>×{item.quantity}</p></div>
                      </div>
                    ))}
                  </div>
                  <div style={{display:'flex',justifyContent:'space-between',borderTop:'1px solid #f3eeff',paddingTop:10}}>
                    <span style={{color:'#7c6fa0',fontSize:14}}>{order.paymentMethod} {order.pointsEarned>0?`· +${order.pointsEarned}pts⭐`:''}</span>
                    <span style={{fontFamily:'Orbitron',fontWeight:700,color:'#6d28d9'}}>₹{order.total?.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* WISHLIST */}
          {tab==='wishlist' && (
            <div>
              {wishlist.length===0 ? (
                <div style={{textAlign:'center',padding:'60px',color:'#7c6fa0'}}><div style={{fontSize:60,marginBottom:16}}>❤️</div><h3 style={{fontFamily:'Orbitron',fontSize:20}}>Wishlist Empty</h3></div>
              ) : (
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:20}}>
                  {wishlist.map(item=>(
                    <Link key={item._id} to={`/product/${item._id}`} style={{background:'#fff',borderRadius:16,border:'1px solid #e2d9f3',overflow:'hidden',textDecoration:'none',transition:'all 0.2s'}}
                      onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(139,92,246,0.2)';}}
                      onMouseLeave={e=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='none';}}>
                      <img src={item.image} alt={item.name} style={{width:'100%',height:160,objectFit:'cover'}} onError={e=>e.target.src='https://via.placeholder.com/220x160?text=🎌'}/>
                      <div style={{padding:16}}><p style={{fontWeight:700,marginBottom:4}}>{item.name}</p><p style={{fontFamily:'Orbitron',color:'#6d28d9',fontWeight:700}}>₹{item.price?.toLocaleString()}</p></div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* REWARDS */}
          {tab==='rewards' && rewards && (
            <div>
              {/* Level Card */}
              <div style={{background:`linear-gradient(135deg, ${lc.color}22, ${lc.bg})`,borderRadius:24,border:`2px solid ${lc.color}44`,padding:40,marginBottom:32,textAlign:'center'}}>
                <div style={{fontSize:72,marginBottom:16}}>{lc.icon}</div>
                <h2 style={{fontFamily:'Orbitron',fontSize:28,fontWeight:900,color:lc.color,marginBottom:8}}>{lvl} Member</h2>
                <p style={{color:'#7c6fa0',fontSize:17,marginBottom:24}}>{rewards.points} points available · {rewards.totalEarned} total earned</p>
                {lvl !== 'Diamond' && (
                  <>
                    <p style={{fontSize:15,color:'#4b3a6d',marginBottom:12}}>Earn <strong>{rewards.pointsToNextLevel}</strong> more points to reach <strong style={{color:LEVEL_CONFIG[rewards.nextLevel]?.color}}>{rewards.nextLevel}</strong></p>
                    <div style={{background:'rgba(255,255,255,0.6)',borderRadius:30,height:14,maxWidth:400,margin:'0 auto',overflow:'hidden',border:'1px solid rgba(0,0,0,0.1)'}}>
                      <div style={{height:'100%',background:`linear-gradient(90deg,${lc.color},${LEVEL_CONFIG[rewards.nextLevel]?.color||lc.color})`,borderRadius:30,width:`${Math.min(100,100-(rewards.pointsToNextLevel/LEVEL_CONFIG[rewards.nextLevel||'Diamond']?.points||1)*100)}%`,transition:'width 1s ease'}}/>
                    </div>
                  </>
                )}
              </div>

              {/* Levels */}
              <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:16,marginBottom:32}}>
                {Object.entries(LEVEL_CONFIG).map(([name,cfg])=>(
                  <div key={name} style={{background:name===lvl?cfg.bg:'#fff',borderRadius:16,border:`2px solid ${name===lvl?cfg.color:'#e2d9f3'}`,padding:20,textAlign:'center',transition:'all 0.2s'}}>
                    <div style={{fontSize:36,marginBottom:8}}>{cfg.icon}</div>
                    <div style={{fontWeight:700,color:cfg.color,fontSize:14,marginBottom:4}}>{name}</div>
                    <div style={{fontSize:12,color:'#7c6fa0'}}>{cfg.points.toLocaleString()} pts</div>
                  </div>
                ))}
              </div>

              {/* How to earn */}
              <div style={{background:'#fff',borderRadius:20,border:'1px solid #e2d9f3',padding:32}}>
                <h3 style={{fontFamily:'Orbitron',fontSize:18,marginBottom:24}}>How to Earn Points</h3>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:20}}>
                  {[['🛒','Purchase','5 pts per ₹100 spent'],['⭐','Write Review','50 pts per review'],['👥','Refer Friend','200 pts per referral'],['🎂','Birthday Bonus','500 pts on birthday']].map(([icon,act,pts])=>(
                    <div key={act} style={{background:'#f8f5ff',borderRadius:14,padding:20,textAlign:'center'}}>
                      <div style={{fontSize:32,marginBottom:10}}>{icon}</div>
                      <div style={{fontWeight:700,marginBottom:4}}>{act}</div>
                      <div style={{color:'#8b5cf6',fontSize:14,fontWeight:700}}>{pts}</div>
                    </div>
                  ))}
                </div>
                <div style={{background:'linear-gradient(135deg,#fffbeb,#fef3c7)',borderRadius:14,padding:16,marginTop:20,textAlign:'center'}}>
                  <p style={{fontWeight:700,color:'#d97706'}}>💡 Redeem at checkout: 10 points = ₹1 discount (max 20% of order)</p>
                </div>
              </div>
            </div>
          )}

          {/* CUSTOM ORDERS */}
          {tab==='custom' && (
            <div>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
                <h2 style={{fontFamily:'Orbitron',fontSize:20}}>My Custom Orders</h2>
                <Link to="/custom-order" style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',borderRadius:12,padding:'10px 22px',fontWeight:700,fontSize:15,textDecoration:'none'}}>+ New Custom Order</Link>
              </div>
              {customOrders.length===0 ? (
                <div style={{textAlign:'center',padding:'60px',color:'#7c6fa0'}}><div style={{fontSize:60,marginBottom:16}}>🎨</div><h3>No custom orders yet</h3></div>
              ) : customOrders.map(o=>(
                <div key={o._id} style={{background:'#fff',borderRadius:16,border:'1px solid #e2d9f3',padding:20,marginBottom:14}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
                    <div><p style={{fontWeight:700,fontSize:16}}>{o.productName||o.product?.name}</p><p style={{color:'#7c6fa0',fontSize:13,textTransform:'capitalize'}}>{o.customization?.type?.replace(/_/g,' ')} · {new Date(o.createdAt).toLocaleDateString()}</p></div>
                    <span style={{background:({pending:'#fef3c7',approved:'#dbeafe',in_production:'#ede9fe',ready:'#dcfce7',rejected:'#fee2e2'})[o.status],color:({pending:'#d97706',approved:'#2563eb',in_production:'#7c3aed',ready:'#16a34a',rejected:'#dc2626'})[o.status],borderRadius:8,padding:'5px 12px',fontWeight:700,fontSize:13,height:'fit-content',textTransform:'capitalize'}}>{o.status?.replace(/_/g,' ')}</span>
                  </div>
                  {o.customization?.details&&<p style={{color:'#4b3a6d',background:'#f8f5ff',borderRadius:8,padding:'8px 12px',fontSize:14,margin:'8px 0'}}>{o.customization.details}</p>}
                  {o.adminNote&&<div style={{background:'#fffbeb',borderRadius:8,padding:'8px 12px',marginTop:8,fontSize:14,color:'#92400e'}}><strong>Note:</strong> {o.adminNote}</div>}
                </div>
              ))}
            </div>
          )}

          {/* PROFILE */}
          {tab==='profile' && (
            <div style={{background:'#fff',borderRadius:20,border:'1px solid #e2d9f3',padding:40,maxWidth:540}}>
              <h2 style={{fontFamily:'Orbitron',fontSize:18,fontWeight:700,marginBottom:32}}>Update Profile</h2>
              {[['Full Name','name','text'],['Email','email','email'],['Phone','phone','tel']].map(([l,k,t])=>(
                <div key={k} style={{marginBottom:18}}>
                  <label style={{display:'block',fontWeight:700,fontSize:14,marginBottom:8}}>{l}</label>
                  <input type={t} value={profile[k]||''} onChange={e=>setProfile(p=>({...p,[k]:e.target.value}))} style={{width:'100%',padding:'12px 14px',border:'1px solid #e2d9f3',borderRadius:10,fontSize:16,fontFamily:'Rajdhani,sans-serif',outline:'none'}}/>
                </div>
              ))}
              <button onClick={async()=>{try{await API.put('/users/profile',profile);toast.success('Profile updated!');}catch{toast.error('Error');}}} style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',border:'none',borderRadius:12,padding:'12px 28px',fontWeight:700,fontSize:16}}>Save Changes</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
