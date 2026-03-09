import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const ANIME_COLORS = ['#8b5cf6','#ef4444','#f59e0b','#3b82f6','#10b981','#ec4899'];
const STATUS_COLOR = { pending:'#f59e0b', processing:'#8b5cf6', packed:'#3b82f6', shipped:'#06b6d4', out_for_delivery:'#f97316', delivered:'#10b981', cancelled:'#ef4444' };

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [data, setData] = useState({});
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [customOrders, setCustomOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productForm, setProductForm] = useState({ name:'',description:'',price:'',originalPrice:'',stock:'',animeSeries:'',badge:'',image:'',category:'',featured:false,trending:false,isLimited:false,allowCustomOrder:false,customOrderNote:'' });
  const [editId, setEditId] = useState(null);
  const [showPF, setShowPF] = useState(false);
  const [couponForm, setCouponForm] = useState({ code:'',description:'',discountType:'percentage',discountValue:'',minOrderAmount:'',maxDiscount:'',usageLimit:100,expiresAt:'' });

  useEffect(() => { loadTab(); }, [tab]);

  const loadTab = async () => {
    setLoading(true);
    try {
      if (tab==='overview') {
        const [an, ord] = await Promise.all([API.get('/analytics'), API.get('/orders')]);
        setData(an.data);
        setOrders(ord.data.orders.slice(0,5));
      } else if (tab==='products') {
        const [pd, cd] = await Promise.all([API.get('/products?limit=200'), API.get('/categories')]);
        setProducts(pd.data.products); setCategories(cd.data.categories);
      } else if (tab==='orders') {
        const { data: d } = await API.get('/orders');
        setOrders(d.orders);
      } else if (tab==='users') {
        const { data: d } = await API.get('/users');
        setUsers(d.users);
      } else if (tab==='categories') {
        const { data: d } = await API.get('/categories');
        setCategories(d.categories);
      } else if (tab==='coupons') {
        const { data: d } = await API.get('/coupons');
        setCoupons(d.coupons);
      } else if (tab==='custom') {
        const { data: d } = await API.get('/custom-orders');
        setCustomOrders(d.orders);
      }
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete?')) return;
    await API.delete(`/products/${id}`); toast.success('Deleted'); loadTab();
  };
  const saveProduct = async () => {
    try {
      if (editId) await API.put(`/products/${editId}`, productForm);
      else await API.post('/products', productForm);
      toast.success(editId?'Updated!':'Created!');
      setShowPF(false); setEditId(null);
      setProductForm({ name:'',description:'',price:'',originalPrice:'',stock:'',animeSeries:'',badge:'',image:'',category:'',featured:false,trending:false,isLimited:false,allowCustomOrder:false,customOrderNote:'' });
      loadTab();
    } catch(err) { toast.error(err.response?.data?.message||'Error'); }
  };
  const updateOrderStatus = async (id, status) => {
    await API.put(`/orders/${id}`, { orderStatus: status }); toast.success('Updated!'); loadTab();
  };
  const saveCoupon = async () => {
    try {
      await API.post('/coupons', couponForm);
      toast.success('Coupon created!');
      setCouponForm({ code:'',description:'',discountType:'percentage',discountValue:'',minOrderAmount:'',maxDiscount:'',usageLimit:100,expiresAt:'' });
      loadTab();
    } catch(err) { toast.error(err.response?.data?.message||'Error'); }
  };
  const updateCustomOrder = async (id, val) => {
    await API.put(`/custom-orders/${id}`, val); toast.success('Updated!'); loadTab();
  };

  const inputS = { width:'100%',padding:'9px 12px',border:'1px solid rgba(139,92,246,0.3)',borderRadius:8,fontSize:13,background:'rgba(255,255,255,0.05)',color:'#fff',fontFamily:'Rajdhani,sans-serif',marginBottom:10,outline:'none' };
  const TABS = [['overview','📊'],['products','📦'],['orders','🛒'],['categories','🏷️'],['users','👥'],['coupons','🎟️'],['custom','🎨']];

  return (
    <div style={{minHeight:'100vh',background:'#0a0118',display:'flex',fontFamily:'Rajdhani,sans-serif'}}>
      {/* Sidebar */}
      <aside style={{width:220,background:'rgba(255,255,255,0.03)',borderRight:'1px solid rgba(139,92,246,0.2)',padding:'0 0 24px',display:'flex',flexDirection:'column',position:'sticky',top:0,height:'100vh'}}>
        <div style={{padding:'24px 20px 28px',borderBottom:'1px solid rgba(139,92,246,0.2)'}}>
          <div style={{fontFamily:'Orbitron',fontWeight:900,fontSize:22,background:'linear-gradient(135deg,#a855f7,#ec4899)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>ANZIL</div>
          <div style={{fontSize:11,color:'rgba(196,181,253,0.5)',letterSpacing:2,marginTop:3}}>ADMIN v2</div>
        </div>
        <nav style={{flex:1,padding:'12px 10px'}}>
          {TABS.map(([key,icon])=>(
            <button key={key} onClick={()=>setTab(key)} style={{width:'100%',padding:'11px 14px',borderRadius:10,border:'none',textAlign:'left',marginBottom:3,fontWeight:700,fontSize:14,cursor:'pointer',transition:'all 0.2s',background:tab===key?'rgba(139,92,246,0.2)':'transparent',color:tab===key?'#c4b5fd':'rgba(196,181,253,0.45)',borderLeft:tab===key?'3px solid #8b5cf6':'3px solid transparent',textTransform:'capitalize'}}>
              {icon} {key}
            </button>
          ))}
        </nav>
        <div style={{padding:'0 10px'}}>
          <Link to="/" style={{display:'block',padding:'9px 14px',borderRadius:8,color:'rgba(196,181,253,0.4)',fontWeight:600,fontSize:13,marginBottom:6}}>← Store</Link>
          <button onClick={()=>{logout();navigate('/login');}} style={{width:'100%',padding:'9px 14px',borderRadius:8,background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.3)',color:'#ef4444',fontWeight:700,fontSize:13}}>Logout</button>
        </div>
      </aside>

      {/* Main */}
      <main style={{flex:1,padding:'28px',overflowY:'auto'}}>
        {loading ? <div style={{color:'#c4b5fd',textAlign:'center',padding:'80px',fontSize:20}}>Loading...</div> : (
          <>
            {/* OVERVIEW */}
            {tab==='overview' && (
              <div>
                <h1 style={{fontFamily:'Orbitron',fontSize:22,color:'#fff',marginBottom:24}}>📊 Analytics Dashboard</h1>
                {/* Stat Cards */}
                <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:28}}>
                  {[
                    { label:'Total Revenue', val:`₹${data.stats?.totalRevenue?.toLocaleString()||0}`, icon:'💰', color:'#a855f7' },
                    { label:'Total Orders', val:data.stats?.totalOrders||0, icon:'📦', color:'#3b82f6' },
                    { label:'Total Users', val:data.stats?.totalUsers||0, icon:'👥', color:'#10b981' },
                    { label:'Products', val:data.stats?.totalProducts||0, icon:'🎌', color:'#f59e0b' },
                  ].map(c=>(
                    <div key={c.label} style={{background:'rgba(255,255,255,0.04)',border:`1px solid ${c.color}30`,borderRadius:18,padding:22}}>
                      <div style={{fontSize:28,marginBottom:10}}>{c.icon}</div>
                      <div style={{fontFamily:'Orbitron',fontSize:22,fontWeight:700,color:c.color,marginBottom:3}}>{c.val}</div>
                      <div style={{color:'rgba(196,181,253,0.5)',fontSize:13}}>{c.label}</div>
                    </div>
                  ))}
                </div>

                {/* Charts Row */}
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,marginBottom:20}}>
                  {/* Revenue */}
                  {data.salesData?.length > 0 && (
                    <div style={{background:'rgba(255,255,255,0.04)',borderRadius:18,border:'1px solid rgba(139,92,246,0.2)',padding:24}}>
                      <h3 style={{fontFamily:'Orbitron',fontSize:14,color:'#c4b5fd',marginBottom:20}}>Monthly Revenue</h3>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={data.salesData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.1)"/>
                          <XAxis dataKey="month" stroke="#7c6fa0" fontSize={11}/>
                          <YAxis stroke="#7c6fa0" fontSize={11}/>
                          <Tooltip contentStyle={{background:'#1a0533',border:'1px solid #8b5cf6',borderRadius:8,color:'#fff',fontSize:12}} formatter={v=>[`₹${v.toLocaleString()}`,'Revenue']}/>
                          <Bar dataKey="revenue" fill="#8b5cf6" radius={[4,4,0,0]}/>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                  {/* Best Anime */}
                  {data.bestAnime?.length > 0 && (
                    <div style={{background:'rgba(255,255,255,0.04)',borderRadius:18,border:'1px solid rgba(139,92,246,0.2)',padding:24}}>
                      <h3 style={{fontFamily:'Orbitron',fontSize:14,color:'#c4b5fd',marginBottom:20}}>Best Selling Anime</h3>
                      <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                          <Pie data={data.bestAnime} dataKey="sold" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                            {data.bestAnime.map((_,i)=><Cell key={i} fill={ANIME_COLORS[i%ANIME_COLORS.length]}/>)}
                          </Pie>
                          <Tooltip contentStyle={{background:'#1a0533',border:'1px solid #8b5cf6',borderRadius:8,color:'#fff',fontSize:12}}/>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* Status Breakdown + Top Products */}
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,marginBottom:20}}>
                  {data.statusBreakdown && (
                    <div style={{background:'rgba(255,255,255,0.04)',borderRadius:18,border:'1px solid rgba(139,92,246,0.2)',padding:24}}>
                      <h3 style={{fontFamily:'Orbitron',fontSize:14,color:'#c4b5fd',marginBottom:20}}>Order Status</h3>
                      {Object.entries(data.statusBreakdown).map(([s,n])=>(
                        <div key={s} style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                          <div style={{display:'flex',alignItems:'center',gap:10}}>
                            <div style={{width:10,height:10,borderRadius:'50%',background:STATUS_COLOR[s]||'#7c6fa0'}}/>
                            <span style={{color:'rgba(196,181,253,0.7)',textTransform:'capitalize',fontSize:14}}>{s.replace(/_/g,' ')}</span>
                          </div>
                          <span style={{color:STATUS_COLOR[s]||'#7c6fa0',fontFamily:'Orbitron',fontWeight:700}}>{n}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Recent Orders */}
                  <div style={{background:'rgba(255,255,255,0.04)',borderRadius:18,border:'1px solid rgba(139,92,246,0.2)',padding:24}}>
                    <h3 style={{fontFamily:'Orbitron',fontSize:14,color:'#c4b5fd',marginBottom:20}}>Recent Orders</h3>
                    {orders.slice(0,5).map(o=>(
                      <div key={o._id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12,padding:'8px 10px',background:'rgba(255,255,255,0.02)',borderRadius:8}}>
                        <div><p style={{color:'#fff',fontWeight:700,fontSize:13}}>{o.user?.name}</p><p style={{color:'rgba(196,181,253,0.5)',fontSize:11}}>#{o._id.slice(-6).toUpperCase()}</p></div>
                        <div style={{textAlign:'right'}}><p style={{color:'#a855f7',fontWeight:700,fontSize:13}}>₹{o.total?.toLocaleString()}</p><span style={{background:STATUS_COLOR[o.orderStatus]+'20',color:STATUS_COLOR[o.orderStatus],borderRadius:4,padding:'2px 8px',fontSize:10,fontWeight:700,textTransform:'capitalize'}}>{o.orderStatus}</span></div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Products */}
                {data.topProducts?.length > 0 && (
                  <div style={{background:'rgba(255,255,255,0.04)',borderRadius:18,border:'1px solid rgba(139,92,246,0.2)',padding:24}}>
                    <h3 style={{fontFamily:'Orbitron',fontSize:14,color:'#c4b5fd',marginBottom:20}}>Top Selling Products</h3>
                    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:16}}>
                      {data.topProducts.map((p,i)=>(
                        <div key={p._id} style={{background:'rgba(255,255,255,0.03)',borderRadius:12,overflow:'hidden'}}>
                          <img src={p.image} alt={p.name} style={{width:'100%',height:100,objectFit:'cover'}} onError={e=>e.target.src='https://via.placeholder.com/160x100?text=🎌'}/>
                          <div style={{padding:'10px 12px'}}>
                            <div style={{fontFamily:'Orbitron',fontSize:11,color:'#a855f7',marginBottom:4}}>#{i+1}</div>
                            <p style={{color:'#fff',fontSize:12,fontWeight:700,lineHeight:1.3,marginBottom:4}}>{p.name}</p>
                            <p style={{color:'rgba(196,181,253,0.5)',fontSize:11}}>{p.sold} sold · ★{p.rating}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* PRODUCTS */}
            {tab==='products' && (
              <div>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:20}}>
                  <h1 style={{fontFamily:'Orbitron',fontSize:20,color:'#fff'}}>📦 Products ({products.length})</h1>
                  <button onClick={()=>{setShowPF(true);setEditId(null);}} style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',border:'none',borderRadius:10,padding:'9px 20px',fontWeight:700,fontSize:14}}>+ Add Product</button>
                </div>
                {showPF && (
                  <div style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(139,92,246,0.3)',borderRadius:18,padding:28,marginBottom:24}}>
                    <h3 style={{fontFamily:'Orbitron',color:'#c4b5fd',fontSize:16,marginBottom:20}}>{editId?'Edit':'Add'} Product</h3>
                    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
                      {[['Name','name'],['Anime Series','animeSeries'],['Price','price'],['Original Price','originalPrice'],['Stock','stock'],['Badge','badge']].map(([l,k])=>(
                        <div key={k}><label style={{color:'rgba(196,181,253,0.6)',fontSize:12,display:'block',marginBottom:4}}>{l}</label><input value={productForm[k]} onChange={e=>setProductForm(f=>({...f,[k]:e.target.value}))} style={inputS}/></div>
                      ))}
                      <div style={{gridColumn:'1/-1'}}><label style={{color:'rgba(196,181,253,0.6)',fontSize:12,display:'block',marginBottom:4}}>Image URL</label><input value={productForm.image} onChange={e=>setProductForm(f=>({...f,image:e.target.value}))} style={inputS}/></div>
                      <div><label style={{color:'rgba(196,181,253,0.6)',fontSize:12,display:'block',marginBottom:4}}>Category</label>
                        <select value={productForm.category} onChange={e=>setProductForm(f=>({...f,category:e.target.value}))} style={inputS}>
                          <option value="">Select...</option>{categories.map(c=><option key={c._id} value={c._id} style={{background:'#1a0533'}}>{c.name}</option>)}
                        </select>
                      </div>
                      <div><label style={{color:'rgba(196,181,253,0.6)',fontSize:12,display:'block',marginBottom:4}}>Custom Order Note</label><input value={productForm.customOrderNote} onChange={e=>setProductForm(f=>({...f,customOrderNote:e.target.value}))} style={inputS}/></div>
                      <div style={{gridColumn:'1/-1'}}><label style={{color:'rgba(196,181,253,0.6)',fontSize:12,display:'block',marginBottom:4}}>Description</label><textarea value={productForm.description} onChange={e=>setProductForm(f=>({...f,description:e.target.value}))} rows={3} style={{...inputS,resize:'vertical'}}/></div>
                    </div>
                    <div style={{display:'flex',gap:20,marginBottom:16,flexWrap:'wrap'}}>
                      {[['featured','Featured'],['trending','Trending'],['isLimited','Limited Edition'],['allowCustomOrder','Allow Custom Order']].map(([k,l])=>(
                        <label key={k} style={{display:'flex',alignItems:'center',gap:8,color:'#c4b5fd',cursor:'pointer',fontSize:14}}>
                          <input type="checkbox" checked={productForm[k]} onChange={e=>setProductForm(f=>({...f,[k]:e.target.checked}))} style={{accentColor:'#8b5cf6',width:16,height:16}}/>{l}
                        </label>
                      ))}
                    </div>
                    <div style={{display:'flex',gap:12}}>
                      <button onClick={saveProduct} style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',border:'none',borderRadius:10,padding:'10px 24px',fontWeight:700,fontSize:15}}>Save</button>
                      <button onClick={()=>{setShowPF(false);setEditId(null);}} style={{background:'rgba(255,255,255,0.05)',color:'#c4b5fd',border:'1px solid rgba(139,92,246,0.3)',borderRadius:10,padding:'10px 20px',fontWeight:700,fontSize:15}}>Cancel</button>
                    </div>
                  </div>
                )}
                <div style={{background:'rgba(255,255,255,0.02)',borderRadius:14,border:'1px solid rgba(139,92,246,0.15)',overflow:'hidden'}}>
                  <table style={{width:'100%',borderCollapse:'collapse'}}>
                    <thead><tr style={{borderBottom:'1px solid rgba(139,92,246,0.2)'}}>
                      {['Product','Series','Price','Stock','Rating','Actions'].map(h=><th key={h} style={{padding:'12px 14px',textAlign:'left',color:'rgba(196,181,253,0.5)',fontSize:12,fontFamily:'Orbitron'}}>{h}</th>)}
                    </tr></thead>
                    <tbody>
                      {products.map(p=>(
                        <tr key={p._id} style={{borderBottom:'1px solid rgba(139,92,246,0.08)'}} onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                          <td style={{padding:'12px 14px'}}><div style={{display:'flex',alignItems:'center',gap:10}}><img src={p.image} style={{width:42,height:42,objectFit:'cover',borderRadius:8}} onError={e=>e.target.src='https://via.placeholder.com/42?text=🎌'}/><div><p style={{color:'#fff',fontWeight:700,fontSize:13}}>{p.name}</p><p style={{color:'rgba(196,181,253,0.4)',fontSize:11}}>{p.category?.name}{p.isLimited?'  🔴LIMITED':''}{p.allowCustomOrder?'  🎨':''}</p></div></div></td>
                          <td style={{padding:'12px 14px',color:'#a855f7',fontSize:13}}>{p.animeSeries}</td>
                          <td style={{padding:'12px 14px',color:'#c4b5fd',fontWeight:700,fontSize:13}}>₹{p.price?.toLocaleString()}</td>
                          <td style={{padding:'12px 14px',color:p.stock<5?'#ef4444':p.stock<20?'#f59e0b':'#10b981',fontWeight:700}}>{p.stock}</td>
                          <td style={{padding:'12px 14px',color:'#f59e0b'}}>★{p.rating}</td>
                          <td style={{padding:'12px 14px'}}><div style={{display:'flex',gap:8}}>
                            <button onClick={()=>{setEditId(p._id);setProductForm({name:p.name,description:p.description,price:p.price,originalPrice:p.originalPrice||'',stock:p.stock,animeSeries:p.animeSeries||'',badge:p.badge||'',image:p.image||'',category:p.category?._id||'',featured:p.featured,trending:p.trending,isLimited:p.isLimited||false,allowCustomOrder:p.allowCustomOrder||false,customOrderNote:p.customOrderNote||''});setShowPF(true);}} style={{background:'rgba(59,130,246,0.2)',border:'none',color:'#3b82f6',borderRadius:6,padding:'5px 10px',fontWeight:700,fontSize:12}}>Edit</button>
                            <button onClick={()=>deleteProduct(p._id)} style={{background:'rgba(239,68,68,0.2)',border:'none',color:'#ef4444',borderRadius:6,padding:'5px 10px',fontWeight:700,fontSize:12}}>Del</button>
                          </div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ORDERS */}
            {tab==='orders' && (
              <div>
                <h1 style={{fontFamily:'Orbitron',fontSize:20,color:'#fff',marginBottom:20}}>🛒 Orders ({orders.length})</h1>
                <div style={{background:'rgba(255,255,255,0.02)',borderRadius:14,border:'1px solid rgba(139,92,246,0.15)',overflow:'hidden'}}>
                  <table style={{width:'100%',borderCollapse:'collapse'}}>
                    <thead><tr style={{borderBottom:'1px solid rgba(139,92,246,0.2)'}}>{['Order','Customer','Items','Total','Status','Update'].map(h=><th key={h} style={{padding:'12px 14px',textAlign:'left',color:'rgba(196,181,253,0.5)',fontSize:12,fontFamily:'Orbitron'}}>{h}</th>)}</tr></thead>
                    <tbody>
                      {orders.map(o=>(
                        <tr key={o._id} style={{borderBottom:'1px solid rgba(139,92,246,0.08)'}} onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                          <td style={{padding:'12px 14px'}}><p style={{color:'#c4b5fd',fontFamily:'Orbitron',fontSize:11}}>#{o._id.slice(-8).toUpperCase()}</p><p style={{color:'rgba(196,181,253,0.4)',fontSize:11}}>{new Date(o.createdAt).toLocaleDateString()}</p></td>
                          <td style={{padding:'12px 14px'}}><p style={{color:'#fff',fontWeight:700,fontSize:13}}>{o.user?.name}</p><p style={{color:'rgba(196,181,253,0.4)',fontSize:11}}>{o.user?.email}</p></td>
                          <td style={{padding:'12px 14px',color:'#c4b5fd',fontSize:13}}>{o.items?.length}</td>
                          <td style={{padding:'12px 14px',color:'#a855f7',fontWeight:700,fontSize:13}}>₹{o.total?.toLocaleString()}</td>
                          <td style={{padding:'12px 14px'}}><span style={{background:STATUS_COLOR[o.orderStatus]+'20',color:STATUS_COLOR[o.orderStatus],borderRadius:6,padding:'4px 10px',fontWeight:700,fontSize:11,textTransform:'capitalize'}}>{o.orderStatus?.replace(/_/g,' ')}</span></td>
                          <td style={{padding:'12px 14px'}}>
                            <select value={o.orderStatus} onChange={e=>updateOrderStatus(o._id,e.target.value)} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(139,92,246,0.3)',borderRadius:6,color:'#c4b5fd',padding:'5px 8px',fontSize:12,outline:'none'}}>
                              {['pending','processing','packed','shipped','out_for_delivery','delivered','cancelled'].map(s=><option key={s} value={s} style={{background:'#1a0533'}}>{s.replace(/_/g,' ')}</option>)}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CATEGORIES */}
            {tab==='categories' && (
              <div>
                <h1 style={{fontFamily:'Orbitron',fontSize:20,color:'#fff',marginBottom:20}}>🏷️ Categories</h1>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:16}}>
                  {categories.map(c=>(
                    <div key={c._id} style={{background:'rgba(255,255,255,0.04)',borderRadius:16,border:'1px solid rgba(139,92,246,0.2)',padding:24,textAlign:'center'}}>
                      <div style={{fontSize:42,marginBottom:10}}>{c.icon}</div>
                      <h3 style={{fontFamily:'Orbitron',fontSize:14,color:'#c4b5fd',marginBottom:6}}>{c.name}</h3>
                      <p style={{color:'rgba(196,181,253,0.4)',fontSize:12}}>{c.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* USERS */}
            {tab==='users' && (
              <div>
                <h1 style={{fontFamily:'Orbitron',fontSize:20,color:'#fff',marginBottom:20}}>👥 Users ({users.length})</h1>
                <div style={{background:'rgba(255,255,255,0.02)',borderRadius:14,border:'1px solid rgba(139,92,246,0.15)',overflow:'hidden'}}>
                  <table style={{width:'100%',borderCollapse:'collapse'}}>
                    <thead><tr style={{borderBottom:'1px solid rgba(139,92,246,0.2)'}}>{['User','Email','Level','Points','Role','Joined'].map(h=><th key={h} style={{padding:'12px 14px',textAlign:'left',color:'rgba(196,181,253,0.5)',fontSize:12,fontFamily:'Orbitron'}}>{h}</th>)}</tr></thead>
                    <tbody>
                      {users.map(u=>(
                        <tr key={u._id} style={{borderBottom:'1px solid rgba(139,92,246,0.08)'}} onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                          <td style={{padding:'12px 14px'}}><div style={{display:'flex',alignItems:'center',gap:10}}><div style={{width:34,height:34,borderRadius:'50%',background:'linear-gradient(135deg,#8b5cf6,#ec4899)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:700,fontSize:15}}>{u.name?.[0]}</div><span style={{color:'#fff',fontWeight:700,fontSize:13}}>{u.name}</span></div></td>
                          <td style={{padding:'12px 14px',color:'rgba(196,181,253,0.6)',fontSize:13}}>{u.email}</td>
                          <td style={{padding:'12px 14px',color:'#f59e0b',fontWeight:700,fontSize:13}}>{u.level||'Bronze'}</td>
                          <td style={{padding:'12px 14px',color:'#a855f7',fontWeight:700,fontSize:13}}>{u.points||0}</td>
                          <td style={{padding:'12px 14px'}}><span style={{background:u.role==='admin'?'rgba(239,68,68,0.2)':'rgba(16,185,129,0.2)',color:u.role==='admin'?'#ef4444':'#10b981',borderRadius:6,padding:'3px 10px',fontWeight:700,fontSize:12}}>{u.role}</span></td>
                          <td style={{padding:'12px 14px',color:'rgba(196,181,253,0.4)',fontSize:12}}>{new Date(u.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* COUPONS */}
            {tab==='coupons' && (
              <div>
                <h1 style={{fontFamily:'Orbitron',fontSize:20,color:'#fff',marginBottom:20}}>🎟️ Coupons</h1>
                {/* Create form */}
                <div style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(139,92,246,0.3)',borderRadius:18,padding:24,marginBottom:24}}>
                  <h3 style={{fontFamily:'Orbitron',color:'#c4b5fd',fontSize:15,marginBottom:18}}>Create New Coupon</h3>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:14}}>
                    {[['Code','code','text'],['Discount Value','discountValue','number'],['Min Order (₹)','minOrderAmount','number'],['Max Discount (₹)','maxDiscount','number'],['Usage Limit','usageLimit','number'],['Expires At','expiresAt','date']].map(([l,k,t])=>(
                      <div key={k}><label style={{color:'rgba(196,181,253,0.6)',fontSize:12,display:'block',marginBottom:4}}>{l}</label><input type={t} value={couponForm[k]} onChange={e=>setCouponForm(f=>({...f,[k]:e.target.value}))} style={inputS}/></div>
                    ))}
                    <div><label style={{color:'rgba(196,181,253,0.6)',fontSize:12,display:'block',marginBottom:4}}>Type</label>
                      <select value={couponForm.discountType} onChange={e=>setCouponForm(f=>({...f,discountType:e.target.value}))} style={inputS}>
                        <option value="percentage" style={{background:'#1a0533'}}>Percentage %</option>
                        <option value="flat" style={{background:'#1a0533'}}>Flat ₹</option>
                      </select>
                    </div>
                    <div><label style={{color:'rgba(196,181,253,0.6)',fontSize:12,display:'block',marginBottom:4}}>Description</label><input value={couponForm.description} onChange={e=>setCouponForm(f=>({...f,description:e.target.value}))} style={inputS}/></div>
                  </div>
                  <button onClick={saveCoupon} style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',border:'none',borderRadius:10,padding:'10px 24px',fontWeight:700,fontSize:14,marginTop:4}}>Create Coupon</button>
                </div>
                {/* List */}
                <div style={{background:'rgba(255,255,255,0.02)',borderRadius:14,border:'1px solid rgba(139,92,246,0.15)',overflow:'hidden'}}>
                  <table style={{width:'100%',borderCollapse:'collapse'}}>
                    <thead><tr style={{borderBottom:'1px solid rgba(139,92,246,0.2)'}}>{['Code','Discount','Min Order','Used','Expires','Status'].map(h=><th key={h} style={{padding:'12px 14px',textAlign:'left',color:'rgba(196,181,253,0.5)',fontSize:12,fontFamily:'Orbitron'}}>{h}</th>)}</tr></thead>
                    <tbody>
                      {coupons.map(c=>(
                        <tr key={c._id} style={{borderBottom:'1px solid rgba(139,92,246,0.08)'}}>
                          <td style={{padding:'12px 14px',fontFamily:'Orbitron',color:'#a855f7',fontWeight:700,fontSize:13}}>{c.code}</td>
                          <td style={{padding:'12px 14px',color:'#10b981',fontWeight:700,fontSize:13}}>{c.discountType==='percentage'?`${c.discountValue}%`:`₹${c.discountValue}`}</td>
                          <td style={{padding:'12px 14px',color:'rgba(196,181,253,0.6)',fontSize:13}}>₹{c.minOrderAmount}</td>
                          <td style={{padding:'12px 14px',color:'rgba(196,181,253,0.6)',fontSize:13}}>{c.usedCount}/{c.usageLimit}</td>
                          <td style={{padding:'12px 14px',color:'rgba(196,181,253,0.4)',fontSize:12}}>{new Date(c.expiresAt).toLocaleDateString()}</td>
                          <td style={{padding:'12px 14px'}}><span style={{background:c.isActive&&new Date()<new Date(c.expiresAt)?'rgba(16,185,129,0.2)':'rgba(239,68,68,0.2)',color:c.isActive&&new Date()<new Date(c.expiresAt)?'#10b981':'#ef4444',borderRadius:6,padding:'3px 10px',fontWeight:700,fontSize:11}}>{c.isActive&&new Date()<new Date(c.expiresAt)?'Active':'Expired'}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CUSTOM ORDERS */}
            {tab==='custom' && (
              <div>
                <h1 style={{fontFamily:'Orbitron',fontSize:20,color:'#fff',marginBottom:20}}>🎨 Custom Orders ({customOrders.length})</h1>
                <div style={{display:'flex',flexDirection:'column',gap:16}}>
                  {customOrders.map(o=>(
                    <div key={o._id} style={{background:'rgba(255,255,255,0.04)',borderRadius:14,border:'1px solid rgba(139,92,246,0.2)',padding:20}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
                        <div><p style={{color:'#fff',fontWeight:700,fontSize:15}}>{o.productName||o.product?.name}</p><p style={{color:'rgba(196,181,253,0.5)',fontSize:13}}>{o.user?.name} · {o.user?.email} · {new Date(o.createdAt).toLocaleDateString()}</p><p style={{color:'#a855f7',fontSize:13,textTransform:'capitalize'}}>{o.customization?.type?.replace(/_/g,' ')}</p></div>
                        <select value={o.status} onChange={e=>updateCustomOrder(o._id,{status:e.target.value})} style={{background:'rgba(255,255,255,0.08)',border:'1px solid rgba(139,92,246,0.3)',borderRadius:8,color:'#c4b5fd',padding:'6px 10px',fontSize:13,outline:'none'}}>
                          {['pending','approved','in_production','ready','rejected'].map(s=><option key={s} value={s} style={{background:'#1a0533'}}>{s.replace(/_/g,' ')}</option>)}
                        </select>
                      </div>
                      {o.customization?.details&&<p style={{color:'rgba(196,181,253,0.7)',background:'rgba(255,255,255,0.03)',borderRadius:8,padding:'8px 12px',fontSize:13,marginBottom:10}}>{o.customization.details}</p>}
                      <div style={{display:'flex',gap:12,alignItems:'center'}}>
                        <input placeholder="Add admin note..." defaultValue={o.adminNote||''} onBlur={e=>{if(e.target.value!==o.adminNote)updateCustomOrder(o._id,{adminNote:e.target.value});}} style={{flex:1,background:'rgba(255,255,255,0.05)',border:'1px solid rgba(139,92,246,0.2)',borderRadius:8,color:'#fff',padding:'8px 12px',fontSize:13,outline:'none',fontFamily:'Rajdhani,sans-serif'}}/>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
