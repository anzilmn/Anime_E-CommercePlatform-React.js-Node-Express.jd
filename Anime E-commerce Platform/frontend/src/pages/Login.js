import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ username:'', password:'' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.username, form.password);
      toast.success(`Welcome back, ${user.name}! ⚡`);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (err) { toast.error(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg, #0f0720, #1a0533, #2d0a5e)', padding:24 }}>
      <div style={{ width:'100%', maxWidth:420 }}>
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div style={{ fontFamily:'Orbitron', fontWeight:900, fontSize:36, background:'linear-gradient(135deg, #a855f7, #ec4899)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginBottom:8 }}>ANZIL</div>
          <p style={{ color:'#c4b5fd', fontSize:16 }}>Login to your anime universe</p>
        </div>

        <div style={{ background:'rgba(255,255,255,0.05)', backdropFilter:'blur(20px)', border:'1px solid rgba(139,92,246,0.3)', borderRadius:24, padding:40 }}>
          <h2 style={{ fontFamily:'Orbitron', fontSize:20, fontWeight:700, color:'#fff', marginBottom:32, textAlign:'center' }}>SIGN IN</h2>
          <form onSubmit={handleSubmit}>
            {[['Username / Email','username','text'],['Password','password','password']].map(([label,key,type]) => (
              <div key={key} style={{ marginBottom:20 }}>
                <label style={{ display:'block', fontSize:13, fontWeight:700, color:'#c4b5fd', marginBottom:8, letterSpacing:1 }}>{label.toUpperCase()}</label>
                <input type={type} value={form[key]} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} required style={{ width:'100%', padding:'12px 16px', background:'rgba(255,255,255,0.08)', border:'1px solid rgba(139,92,246,0.4)', borderRadius:12, color:'#fff', fontSize:16, fontFamily:'Rajdhani,sans-serif', outline:'none' }} />
              </div>
            ))}
            <button type="submit" disabled={loading} style={{ width:'100%', background:'linear-gradient(135deg, #8b5cf6, #6d28d9)', color:'#fff', border:'none', borderRadius:14, padding:'14px', fontWeight:700, fontSize:18, marginTop:8, boxShadow:'0 0 30px rgba(139,92,246,0.5)', opacity:loading?0.7:1 }}>
              {loading ? 'Signing in...' : 'Sign In ⚡'}
            </button>
          </form>
          <div style={{ background:'rgba(139,92,246,0.1)', border:'1px solid rgba(139,92,246,0.3)', borderRadius:10, padding:'12px 16px', marginTop:24, textAlign:'center' }}>
            <p style={{ color:'#c4b5fd', fontSize:14 }}>Admin login: <span style={{ color:'#a855f7', fontWeight:700 }}>username: admin / password: admin</span></p>
          </div>
          <p style={{ textAlign:'center', color:'#7c6fa0', marginTop:24, fontSize:15 }}>
            Don't have an account? <Link to="/register" style={{ color:'#a855f7', fontWeight:700 }}>Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
