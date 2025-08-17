export default async function handler(req,res){
  const { clearSessionHeaders } = await import('../../../src/auth.js');
  const headers = clearSessionHeaders();
  Object.entries(headers).forEach(([k,v])=>res.setHeader(k,v));
  res.redirect('/login');
}