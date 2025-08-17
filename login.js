import { useState } from 'react';
export default function Login(){
  const [username,setUsername]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState('');
  async function onSubmit(e){ e.preventDefault(); setError(''); const res=await fetch('/api/auth/login',{method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({username,password})}); if(res.ok) window.location.href='/'; else setError((await res.json()).error||'Login failed'); }
  return <div className='min-h-screen flex items-center justify-center p-6'>
    <form onSubmit={onSubmit} className='border rounded p-6 w-full max-w-sm space-y-4 shadow bg-white'>
      <h1 className='text-xl font-bold'>Admin Login</h1>
      <input className='border rounded w-full p-2' placeholder='Username' value={username} onChange={e=>setUsername(e.target.value)} />
      <input className='border rounded w-full p-2' placeholder='Password' type='password' value={password} onChange={e=>setPassword(e.target.value)} />
      {error && <p className='text-red-600 text-sm'>{error}</p>}
      <button className='bg-black text-white rounded px-4 py-2 w-full'>Sign in</button>
    </form>
  </div>;
}