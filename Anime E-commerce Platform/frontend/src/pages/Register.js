import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ name:'', username:'', email:'', password:'' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be 6+ characters'); return; }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to Anzil! ⚡');
      navigate('/');
    } catch (err) { toast.error(err.response?.data?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg, #0f0720, #1a0533, #2d0a5e)', padding:24 }}>
      <div style={{ width:'100%', maxWidth:440 }}>
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div style={{ fontFamily:'Orbitron', fontWeight:900, fontSize:36, background:'linear-gradient(135deg, #a855f7, #ec4899)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginBottom:8 }}>ANZIL</div>
          <p style={{ color:'#c4b5fd', fontSize:16 }}>Join the anime universe</p>
        </div>
        <div style={{ background:'rgba(255,255,255,0.05)', backdropFilter:'blur(20px)', border:'1px solid rgba(139,92,246,0.3)', borderRadius:24, padding:40 }}>
          <h2 style={{ fontFamily:'Orbitron', fontSize:20, fontWeight:700, color:'#fff', marginBottom:32, textAlign:'center' }}>CREATE ACCOUNT</h2>
          <form onSubmit={handleSubmit}>
            {[['Full Name','name','text'],['Username','username','text'],['Email','email','email'],['Password','password','password']].map(([label,key,type]) => (
              <div key={key} style={{ marginBottom:18 }}>
                <label style={{ display:'block', fontSize:13, fontWeight:700, color:'#c4b5fd', marginBottom:6, letterSpacing:1 }}>{label.toUpperCase()}</label>
                <input type={type} value={form[key]} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} required style={{ width:'100%', padding:'12px 16px', background:'rgba(255,255,255,0.08)', border:'1px solid rgba(139,92,246,0.4)', borderRadius:12, color:'#fff', fontSize:16, fontFamily:'Rajdhani,sans-serif', outline:'none' }} />
              </div>
            ))}
            <button type="submit" disabled={loading} style={{ width:'100%', background:'linear-gradient(135deg, #8b5cf6, #6d28d9)', color:'#fff', border:'none', borderRadius:14, padding:'14px', fontWeight:700, fontSize:18, marginTop:8, boxShadow:'0 0 30px rgba(139,92,246,0.5)', opacity:loading?0.7:1 }}>
              {loading ? 'Creating account...' : 'Join Anzil ⚡'}
            </button>
          </form>
          <p style={{ textAlign:'center', color:'#7c6fa0', marginTop:24, fontSize:15 }}>
            Already a member? <Link to="/login" style={{ color:'#a855f7', fontWeight:700 }}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
