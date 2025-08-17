import fs from 'fs'; import path from 'path'; import { v4 as uuidv4 } from 'uuid'; import { getDb } from './db.js';
export async function enqueue(queueName, payload){ const db = await getDb(); await db.collection(queueName).insertOne(payload); }
export function loadFlows(configDir){ const files=fs.readdirSync(configDir).filter(f=>f.endsWith('.json')); return files.map(f=>({file:f,...JSON.parse(fs.readFileSync(path.join(configDir,f),'utf-8'))})); }
export function registerHealth(app, flow){ const webhook=flow.nodes.find(n=>n.type==='webhook'); const respond=flow.nodes.find(n=>n.type==='respond'); if(!webhook||!respond)return; app[(webhook.method||'GET').toLowerCase()](webhook.path,(req,res)=>res.status(respond.status||200).json({status:'ok',service:flow.name,time:new Date().toISOString()})); }
export function registerIntake(app, flow){ const webhook=flow.nodes.find(n=>n.type==='webhook'); if(!webhook)return; const validate=flow.nodes.find(n=>n.type==='if'); const setNode=flow.nodes.find(n=>n.type==='set'); const queueNode=flow.nodes.find(n=>n.type==='queue');
  app[(webhook.method||'POST').toLowerCase()](webhook.path, async (req,res)=>{ const body={...(req.body||{})};
    if(validate&&Array.isArray(validate.conditions)){ const missing=validate.conditions.filter(f=>{ if(f==='consent'){return !(body[f]===true||body[f]==='true'||body[f]===1||body[f]==='1');} return !(f in body)||body[f]==null||body[f]==='';}); if(missing.length>0) return res.status(400).json({error:'Validation failed',missing}); }
    let tags=[]; if(setNode&&setNode.values&&Array.isArray(setNode.values.tags)){ tags=setNode.values.tags; }
    const payload={ id:uuidv4(), flow:flow.name, path:webhook.path, receivedAt:new Date().toISOString(), body, tags };
    if(queueNode&&queueNode.queue) await enqueue(queueNode.queue, payload);
    res.status(202).json({ ok:true, flow:flow.name, queue:queueNode?.queue||null, tags, id:payload.id });
  }); } 
export function registerFlows(app, flows){ for(const f of flows){ if(!f.nodes) continue; if(f.nodes.some(n=>n.type==='respond')) registerHealth(app,f); else registerIntake(app,f);} }