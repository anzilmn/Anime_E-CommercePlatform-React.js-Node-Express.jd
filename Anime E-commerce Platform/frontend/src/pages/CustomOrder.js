import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';

const TYPES = [
  { key:'name_print',     label:'Name Print',       icon:'✏️',  desc:'Print your name or text on the product', fee:199 },
  { key:'design_upload',  label:'Upload Design',    icon:'🎨',  desc:'Upload your own design/artwork',          fee:399 },
  { key:'size_custom',    label:'Custom Size',      icon:'📐',  desc:'Special sizing requirements',            fee:149 },
  { key:'color_custom',   label:'Color Choice',     icon:'🎨',  desc:'Choose specific colors',                 fee:249 },
  { key:'text_custom',    label:'Custom Text',      icon:'💬',  desc:'Add custom message or quote',            fee:149 },
];

export default function CustomOrder() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [tab, setTab] = useState('new');
  const [form, setForm] = useState({ product: searchParams.get('product') || '', productName:'', type:'name_print', details:'', imageUrl:'', notes:'' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    API.get('/products?limit=100').then(r => setProducts(r.data.products.filter(p=>p.allowCustomOrder)));
    API.get('/custom-orders/my').then(r => setMyOrders(r.data.orders)).catch(()=>{});
  }, []);

  const fee = TYPES.find(t=>t.key===form.type)?.fee || 299;
  const selectedProduct = products.find(p=>p._id===form.product);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.product && !form.productName) { toast.error('Please select or name a product'); return; }
    setSubmitting(true);
    try {
      await API.post('/custom-orders', {
        product: form.product||undefined, productName: form.productName||selectedProduct?.name,
        customization: { type:form.type, details:form.details, imageUrl:form.imageUrl, additionalNotes:form.notes },
        basePrice: selectedProduct?.price || 0, customizationFee: fee
      });
      setSuccess(true);
      API.get('/custom-orders/my').then(r=>setMyOrders(r.data.orders));
      toast.success('Custom order submitted! 🎨');
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSubmitting(false); }
  };

  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  const statusColor = { pending:'#f59e0b', approved:'#3b82f6', in_production:'#8b5cf6', ready:'#10b981', rejected:'#ef4444' };

  const inputStyle = { width:'100%', padding:'12px 14px', border:'1px solid #e2d9f3', borderRadius:12, fontSize:15, fontFamily:'Rajdhani,sans-serif', outline:'none' };

  return (
    <div style={{maxWidth:900,margin:'0 auto',padding:'40px 24px'}}>
      <h1 style={{fontFamily:'Orbitron',fontSize:28,fontWeight:700,marginBottom:8}}>🎨 Custom Orders</h1>
      <p style={{color:'#7c6fa0',marginBottom:32}}>Personalize your anime merchandise — make it uniquely yours!</p>

      {/* Tabs */}
      <div style={{display:'flex',gap:4,background:'#f3eeff',borderRadius:14,padding:4,marginBottom:32,width:'fit-content'}}>
        {[['new','✏️ New Order'],['history','📋 My Orders']].map(([key,label])=>(
          <button key={key} onClick={()=>{setTab(key);setSuccess(false);}} style={{padding:'10px 24px',borderRadius:10,border:'none',fontWeight:700,fontSize:16,background:tab===key?'#8b5cf6':'transparent',color:tab===key?'#fff':'#7c6fa0',cursor:'pointer'}}>{label}</button>
        ))}
      </div>

      {tab === 'new' && (
        <>
          {success ? (
            <div style={{textAlign:'center',padding:'80px 20px',background:'#f3eeff',borderRadius:24}}>
              <div style={{fontSize:64,marginBottom:16}}>🎉</div>
              <h2 style={{fontFamily:'Orbitron',fontSize:24,color:'#6d28d9',marginBottom:12}}>Custom Order Submitted!</h2>
              <p style={{color:'#7c6fa0',marginBottom:32}}>Our team will review and get back to you within 24-48 hours.</p>
              <div style={{display:'flex',gap:12,justifyContent:'center'}}>
                <button onClick={()=>{setSuccess(false);setForm({product:'',productName:'',type:'name_print',details:'',imageUrl:'',notes:''})} } style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',border:'none',borderRadius:12,padding:'12px 28px',fontWeight:700,fontSize:16}}>New Order</button>
                <button onClick={()=>setTab('history')} style={{background:'#f3eeff',color:'#8b5cf6',border:'none',borderRadius:12,padding:'12px 28px',fontWeight:700,fontSize:16}}>View Orders</button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {/* Product Selection */}
              <div style={{background:'#fff',borderRadius:20,border:'1px solid #e2d9f3',padding:28,marginBottom:24}}>
                <h2 style={{fontFamily:'Orbitron',fontSize:18,marginBottom:20}}>1. Select Product</h2>
                {products.length > 0 ? (
                  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:16,marginBottom:16}}>
                    {products.map(p=>(
                      <div key={p._id} onClick={()=>set('product',p._id)} style={{
                        borderRadius:14,border:`2px solid ${form.product===p._id?'#8b5cf6':'#e2d9f3'}`,
                        overflow:'hidden',cursor:'pointer',transition:'all 0.2s',
                        background:form.product===p._id?'#f3eeff':'#fff',
                        transform:form.product===p._id?'scale(1.02)':'scale(1)'
                      }}>
                        <img src={p.image} alt={p.name} style={{width:'100%',height:120,objectFit:'cover'}} onError={e=>e.target.src='https://via.placeholder.com/180x120?text=🎌'}/>
                        <div style={{padding:'10px 12px'}}>
                          <p style={{fontWeight:700,fontSize:13,lineHeight:1.3,marginBottom:4}}>{p.name}</p>
                          <p style={{color:'#8b5cf6',fontWeight:700,fontSize:14}}>₹{p.price?.toLocaleString()}</p>
                          {p.customOrderNote && <p style={{color:'#7c6fa0',fontSize:11,marginTop:4}}>{p.customOrderNote}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
                <p style={{color:'#7c6fa0',fontSize:14,marginBottom:8}}>Or describe the product you want customized:</p>
                <input value={form.productName} onChange={e=>set('productName',e.target.value)} placeholder="e.g. Demon Slayer hoodie with my name on the back..." style={inputStyle}/>
              </div>

              {/* Customization Type */}
              <div style={{background:'#fff',borderRadius:20,border:'1px solid #e2d9f3',padding:28,marginBottom:24}}>
                <h2 style={{fontFamily:'Orbitron',fontSize:18,marginBottom:20}}>2. Customization Type</h2>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:12}}>
                  {TYPES.map(t=>(
                    <div key={t.key} onClick={()=>set('type',t.key)} style={{
                      padding:16,borderRadius:14,border:`2px solid ${form.type===t.key?'#8b5cf6':'#e2d9f3'}`,
                      cursor:'pointer',textAlign:'center',background:form.type===t.key?'#f3eeff':'#fff',transition:'all 0.2s'
                    }}>
                      <div style={{fontSize:28,marginBottom:8}}>{t.icon}</div>
                      <div style={{fontWeight:700,fontSize:14,marginBottom:4}}>{t.label}</div>
                      <div style={{color:'#7c6fa0',fontSize:12,marginBottom:6}}>{t.desc}</div>
                      <div style={{color:'#8b5cf6',fontWeight:700,fontSize:13}}>+₹{t.fee}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Details */}
              <div style={{background:'#fff',borderRadius:20,border:'1px solid #e2d9f3',padding:28,marginBottom:24}}>
                <h2 style={{fontFamily:'Orbitron',fontSize:18,marginBottom:20}}>3. Customization Details</h2>
                <div style={{marginBottom:16}}>
                  <label style={{display:'block',fontWeight:700,fontSize:14,marginBottom:8}}>Details *</label>
                  <textarea value={form.details} onChange={e=>set('details',e.target.value)} required rows={3} placeholder="Describe exactly what you want — text, colors, placement..." style={{...inputStyle,resize:'vertical'}}/>
                </div>
                {form.type === 'design_upload' && (
                  <div style={{marginBottom:16}}>
                    <label style={{display:'block',fontWeight:700,fontSize:14,marginBottom:8}}>Design Image URL</label>
                    <input value={form.imageUrl} onChange={e=>set('imageUrl',e.target.value)} placeholder="Paste your design image URL..." style={inputStyle}/>
                  </div>
                )}
                <div>
                  <label style={{display:'block',fontWeight:700,fontSize:14,marginBottom:8}}>Additional Notes</label>
                  <textarea value={form.notes} onChange={e=>set('notes',e.target.value)} rows={2} placeholder="Any other requirements..." style={{...inputStyle,resize:'vertical'}}/>
                </div>
              </div>

              {/* Summary */}
              <div style={{background:'linear-gradient(135deg,#f3eeff,#ede9ff)',borderRadius:20,border:'1px solid #c4b5fd',padding:24,marginBottom:24,display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:16}}>
                <div>
                  <p style={{fontWeight:700,fontSize:16,marginBottom:4}}>Customization Fee</p>
                  <p style={{color:'#7c6fa0',fontSize:14}}>Product price + customization charged at checkout</p>
                </div>
                <div style={{textAlign:'right'}}>
                  <div style={{fontFamily:'Orbitron',fontSize:24,fontWeight:900,color:'#6d28d9'}}>+₹{fee}</div>
                  <div style={{color:'#7c6fa0',fontSize:13}}>customization fee</div>
                </div>
              </div>

              <button type="submit" disabled={submitting} style={{width:'100%',background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',border:'none',borderRadius:16,padding:'16px',fontWeight:700,fontSize:18,boxShadow:'0 4px 20px rgba(139,92,246,0.4)',opacity:submitting?0.7:1}}>
                {submitting ? 'Submitting...' : 'Submit Custom Order 🎨'}
              </button>
            </form>
          )}
        </>
      )}

      {tab === 'history' && (
        <div>
          {myOrders.length === 0 ? (
            <div style={{textAlign:'center',padding:'80px 20px',color:'#7c6fa0'}}>
              <div style={{fontSize:60,marginBottom:16}}>🎨</div>
              <h3 style={{fontFamily:'Orbitron',fontSize:20,marginBottom:12}}>No Custom Orders Yet</h3>
              <button onClick={()=>setTab('new')} style={{background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',color:'#fff',border:'none',borderRadius:12,padding:'12px 28px',fontWeight:700,fontSize:16}}>Create Custom Order</button>
            </div>
          ) : myOrders.map(o=>(
            <div key={o._id} style={{background:'#fff',borderRadius:16,border:'1px solid #e2d9f3',padding:24,marginBottom:16}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
                <div>
                  <p style={{fontWeight:700,fontSize:17}}>{o.productName || o.product?.name}</p>
                  <p style={{color:'#7c6fa0',fontSize:14,textTransform:'capitalize'}}>{o.customization?.type?.replace(/_/g,' ')} · {new Date(o.createdAt).toLocaleDateString()}</p>
                </div>
                <span style={{background:statusColor[o.status]+'20',color:statusColor[o.status],borderRadius:8,padding:'6px 14px',fontWeight:700,fontSize:14,textTransform:'capitalize'}}>{o.status?.replace(/_/g,' ')}</span>
              </div>
              {o.customization?.details && <p style={{color:'#4b3a6d',background:'#f8f5ff',borderRadius:10,padding:'10px 14px',fontSize:14}}>{o.customization.details}</p>}
              {o.adminNote && <div style={{background:'#fffbeb',borderRadius:10,padding:'10px 14px',marginTop:8,fontSize:14,color:'#92400e'}}><strong>Admin Note:</strong> {o.adminNote}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
