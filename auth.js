import crypto from 'crypto';
import cookie from 'cookie';

const USER = process.env.ADMIN_USER || 'admin';
const PASS = process.env.ADMIN_PASS || 'changeme';
const SECRET = process.env.SESSION_SECRET || 'dev-secret-change-me';
const COOKIE_NAME = 'session';

function sign(payload){
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}
function verify(token){
  const [data, sig] = (token||'').split('.');
  if(!data || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const payload = JSON.parse(Buffer.from(data, 'base64url').toString());
  if (payload.exp && Date.now() > payload.exp) return null;
  return payload;
}

export function createSessionHeaders(username){
  const exp = Date.now() + 1000*60*60*8;
  const token = sign({ sub: username, exp });
  const cookieStr = cookie.serialize(COOKIE_NAME, token, { httpOnly: true, path: '/', sameSite: 'lax', secure: true, maxAge: 60*60*8 });
  return { 'Set-Cookie': cookieStr };
}

export function clearSessionHeaders(){
  const cookieStr = cookie.serialize(COOKIE_NAME, '', { httpOnly:true, path:'/', expires: new Date(0) });
  return { 'Set-Cookie': cookieStr };
}

export function checkCredentials(username, password){
  return username === USER && password === PASS;
}

export function requireAuthExpress(req, res, next){
  try{
    const cookies = cookie.parse(req.headers.cookie || '');
    const token = cookies[COOKIE_NAME];
    const payload = verify(token);
    if(!payload) return res.status(401).json({ error: 'Unauthorized' });
    req.user = payload;
    return next();
  }catch(e){
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

export function verifyNextRequest(req){
  const cookies = cookie.parse(req.headers.cookie || '');
  const token = cookies[COOKIE_NAME];
  const payload = verify(token);
  return payload;
}