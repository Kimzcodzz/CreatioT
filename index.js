import { useEffect, useState } from 'react';
export default function Home(){
  const [queues,setQueues]=useState({}); const [flows,setFlows]=useState([]); const [loading,setLoading]=useState(true);
  useEffect(()=>{(async()=>{try{setQueues(await fetch('/admin/queues').then(r=>r.json())); setFlows((await fetch('/admin/flows').then(r=>r.json())).flows);}catch(e){console.error(e);} setLoading(false);})();},[]);
  if(loading) return <p className='p-4'>Loading...</p>;
  return <div className='p-6 font-sans'>
    <div className='flex justify-between items-center mb-4'>
      <h1 className='text-2xl font-bold'>Unified Intake Dashboard</h1>
      <a className='text-blue-600 underline' href='/api/auth/logout'>Logout</a>
    </div>
    <h2 className='text-xl mt-4 mb-2'>Flows</h2><ul className='list-disc ml-6'>{flows.map(f=><li key={f}>{f}</li>)}</ul>
    <h2 className='text-xl mt-6 mb-2'>Queues</h2>{Object.keys(queues).length===0&&<p>No queues yet</p>}
    {Object.entries(queues).map(([n,d])=>(<div key={n} className='border rounded p-4 mb-4 bg-white shadow'>
      <h3 className='font-semibold'>{n}</h3><p>Size: {d.size}</p>
      <details><summary className='cursor-pointer text-blue-600'>Sample</summary>
        <pre className='bg-gray-100 p-2 rounded text-sm overflow-x-auto'>{JSON.stringify(d.sample,null,2)}</pre>
      </details>
    </div>))}
  </div>;
}
export async function getServerSideProps({ req }){
  const { verifyNextRequest } = await import('../src/auth.js');
  const user = verifyNextRequest(req);
  if(!user){ return { redirect: { destination: '/login', permanent: false } }; }
  return { props: {} };
}