import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: '', maxPrice: '',
    animeSeries: '', rating: '',
    featured: searchParams.get('featured') || '',
    trending: searchParams.get('trending') || '',
    page: 1
  });

  useEffect(() => {
    API.get('/categories').then(r => setCategories(r.data.categories));
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([k,v]) => { if (v) params.set(k,v); });
        params.set('limit', '12');
        const { data } = await API.get(`/products?${params}`);
        setProducts(data.products);
        setTotal(data.total);
        setPages(data.pages);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [filters]);

  const setFilter = (key, val) => setFilters(prev => ({ ...prev, [key]: val, page: 1 }));

  const inputStyle = {
    width: '100%', padding: '10px 14px', border: '1px solid #e2d9f3',
    borderRadius: 10, fontSize: 15, background: '#fff',
    outline: 'none', color: '#1a0533', fontFamily: 'Rajdhani, sans-serif'
  };

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto', padding: '40px 24px' }}>
      <h1 style={{ fontFamily: 'Orbitron', fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Anime Shop</h1>
      <p style={{ color: '#7c6fa0', marginBottom: 40 }}>{total} products found</p>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 32, alignItems: 'start' }}>
        {/* Filters */}
        <aside style={{ background: '#fff', borderRadius: 20, padding: 24, border: '1px solid #e2d9f3', position: 'sticky', top: 90 }}>
          <h3 style={{ fontFamily: 'Orbitron', fontSize: 16, marginBottom: 24, color: '#6d28d9' }}>⚡ FILTERS</h3>
          
          {/* Search */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: '#4b3a6d', display: 'block', marginBottom: 8 }}>SEARCH</label>
            <input value={filters.search} onChange={e => setFilter('search', e.target.value)} placeholder="Search anime products..." style={inputStyle} />
          </div>

          {/* Category */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: '#4b3a6d', display: 'block', marginBottom: 8 }}>CATEGORY</label>
            <select value={filters.category} onChange={e => setFilter('category', e.target.value)} style={inputStyle}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
            </select>
          </div>

          {/* Price Range */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: '#4b3a6d', display: 'block', marginBottom: 8 }}>PRICE RANGE (₹)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="number" placeholder="Min" value={filters.minPrice} onChange={e => setFilter('minPrice', e.target.value)} style={{ ...inputStyle, width: '50%' }} />
              <input type="number" placeholder="Max" value={filters.maxPrice} onChange={e => setFilter('maxPrice', e.target.value)} style={{ ...inputStyle, width: '50%' }} />
            </div>
          </div>

          {/* Anime Series */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: '#4b3a6d', display: 'block', marginBottom: 8 }}>ANIME SERIES</label>
            <input value={filters.animeSeries} onChange={e => setFilter('animeSeries', e.target.value)} placeholder="e.g. Naruto, One Piece..." style={inputStyle} />
          </div>

          {/* Rating */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: '#4b3a6d', display: 'block', marginBottom: 8 }}>MIN RATING</label>
            <select value={filters.rating} onChange={e => setFilter('rating', e.target.value)} style={inputStyle}>
              <option value="">Any Rating</option>
              {[4.5,4,3.5,3].map(r => <option key={r} value={r}>{'★'.repeat(Math.floor(r))} {r}+</option>)}
            </select>
          </div>

          {/* Quick filters */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
            {[['Featured','featured'],['Trending 🔥','trending']].map(([label, key]) => (
              <button key={key} onClick={() => setFilter(key, filters[key] ? '' : 'true')} style={{
                padding: '6px 14px', borderRadius: 20, border: 'none', fontWeight: 600, fontSize: 13, cursor: 'pointer',
                background: filters[key] ? '#8b5cf6' : '#f3eeff', color: filters[key] ? '#fff' : '#8b5cf6'
              }}>{label}</button>
            ))}
          </div>

          <button onClick={() => setFilters({ search:'',category:'',minPrice:'',maxPrice:'',animeSeries:'',rating:'',featured:'',trending:'',page:1 })}
            style={{ width:'100%', padding:'10px', background:'#f3eeff', border:'none', borderRadius:10, color:'#8b5cf6', fontWeight:700, fontSize:15 }}>
            Clear All Filters
          </button>
        </aside>

        {/* Products */}
        <div>
          {loading ? <div className="spinner" /> : products.length === 0 ? (
            <div style={{ textAlign:'center', padding:'80px 20px', color:'#7c6fa0' }}>
              <div style={{ fontSize: 60, marginBottom: 20 }}>🔍</div>
              <h3 style={{ fontFamily:'Orbitron', fontSize:20, marginBottom:12 }}>No Products Found</h3>
              <p>Try adjusting your filters</p>
            </div>
          ) : (
            <>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(240px, 1fr))', gap:24, marginBottom:40 }}>
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
              {/* Pagination */}
              {pages > 1 && (
                <div style={{ display:'flex', justifyContent:'center', gap:8 }}>
                  {Array.from({length:pages},(_,i)=>i+1).map(p => (
                    <button key={p} onClick={() => setFilters(prev => ({...prev, page:p}))} style={{
                      width:40, height:40, borderRadius:10, border:'none', fontWeight:700, fontSize:16,
                      background: filters.page === p ? '#8b5cf6' : '#f3eeff',
                      color: filters.page === p ? '#fff' : '#8b5cf6', cursor:'pointer'
                    }}>{p}</button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
