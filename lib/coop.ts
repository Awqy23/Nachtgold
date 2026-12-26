// One row per two-person shift. A single conditional UPDATE ... RETURNING per
// heartbeat avoids read/modify/write races between the two independent seats.
const ttl = 90_000, absent = 32_000;
const response = (data: object, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const bad = () => response({error:"packet"},400);
const closed = () => response({error:"closed"},410);
const num = (x: unknown, min=0, max=2_000_000_000): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x>=min && x<=max;
const coord = (x: unknown) => typeof x === 'number' && Number.isFinite(x) && Math.abs(x)<10000;
const arr = (a: unknown, max: number): a is unknown[] => Array.isArray(a) && a.length<=max;
const flag = (a: unknown) => typeof a==='boolean';
const record = (a: unknown): a is Record<string,unknown> => !!a && typeof a==='object' && !Array.isArray(a);
function pose(a: unknown) {
  if(!arr(a,12) || ![5,12].includes(a.length) || !a.slice(0,4).every(coord) || !flag(a[4]))return false;
  return a.length===5 || (num(a[5],0,67) && a.slice(6,10).every(coord) && flag(a[10]) && flag(a[11]));
}
function piece(i: unknown) {
  return record(i) && num(i.id,1) && num(i.t,0,2) && num(i.m,0,1) && num(i.gem,0,8) &&
    num(i.band,0,2) && num(i.mass,1,6) && num(i.grams,1,4000) && num(i.q,0,3) &&
    flag(i.weighed) && num(i.ask,0,999999) && num(i.box,-1,100) && num(i.slot,-1,10);
}
function stock(s: unknown){
  return arr(s,6) && s.length===6 && s.every((n,i)=>num(n,0,i<2?100:100000));
}
function shop(s:unknown){
  if(!record(s))return false;
  const levels={level:4,tools:3,signage:5,flooring:4,lights:3,showcases:3};
  return Object.entries(levels).every(([k,n])=>num(s[k],0,n)) &&
    ['cash','earned','sales','lifetime','ack','epoch','reject','day'].every(k=>num(s[k])) &&
    ['second','open','power'].every(k=>flag(s[k])) && num(s.lock,-1) && num(s.other_lock,-1) && stock(s.stock) &&
    arr(s.results,40) && s.results.every(r=>arr(r,2) && r.length===2 && num(r[0]) && num(r[1],-1)) && arr(s.ore,9) && s.ore.length===9 && s.ore.every(i=>num(i)) &&
    arr(s.wall_ids,9) && s.wall_ids.length===9 && s.wall_ids.every(i=>num(i,-1,5)) &&
    arr(s.layout,101) && s.layout.every(l=>record(l) && num(l.k,0,5) && coord(l.x) && coord(l.z) && num(l.r,0,5)) &&
    arr(s.items,350) && s.items.every(piece) &&
    arr(s.veins,512) && s.veins.every(v=>num(v,0,8) && v!==6 && v!==7 || num(v,10,18) && v!==16 && v!==17 || v===-1);
}
function command(a:unknown) {
  if(!arr(a,14) || !num(a[0],1) || typeof a[1]!=='string') return false;
  const args=a.slice(2);
  if(!args.every(i=>num(i,-1)))return false;
  const lengths: Record<string,number>={buy:1,second:0,sign:1,power:0,sale:2,release:1,fine:1,
    ore:9,mine:2,smelt:1,craft:7,weigh:1,display:4};
  return Object.hasOwn(lengths,a[1]) && lengths[a[1]]===args.length;
}
type Row={epoch:number;htime:number;gtime:number;frame:string;peer:string;shop:string};
export async function coop(request:Request,db:D1Database,now=Date.now()){
  if(!request.headers.get('content-type')?.startsWith('application/json') ||
    Number(request.headers.get('content-length'))>65536)return bad();
  try{
    const body=await request.text();
    if(body.length>65536)return bad();
    const p:unknown=JSON.parse(body);
    if(!record(p) || p.v!==1) return bad();
    const sql=(q:string,...args:(string|number|null)[])=>db.prepare(q).bind(...args);
    if(p.action==='create'){
      const key=crypto.randomUUID();
      const code=String(10000000+(crypto.getRandomValues(new Uint32Array(1))[0]%90000000));
      await sql("DELETE FROM rooms WHERE code IN (SELECT code FROM rooms WHERE htime < ? LIMIT 64)",now-ttl).run();
      const res=await sql("INSERT OR IGNORE INTO rooms(code,host,htime) VALUES(?,?,?)",code,key,now).run();
      if(!res.meta.changes)return response({error:'retry'},409);
      return response({code,key,epoch:0});
    }
    const {code,key,seq}=p;
    if(typeof code!=='string' || !/^[1-9][0-9]{7}$/.test(code))return bad();
    if(p.action==='join'){
      const token=crypto.randomUUID();
      const row=await sql("UPDATE rooms SET guest=?,epoch=epoch+1,peer='{}',gseq=0,gtime=? WHERE code=? AND htime>=? AND (guest IS NULL OR gtime<?) RETURNING epoch,shop",
        token,now,code,now-ttl,now-absent).first<Row>();
      return row?response({code,key:token,epoch:row.epoch,shop:JSON.parse(row.shop)}):response({error:'full'},409);
    }
    if(typeof key!=='string'||key.length!==36)return bad();
    if(p.action==='leave'){
      await sql("UPDATE rooms SET guest=NULL,peer='{}',gtime=0 WHERE code=? AND guest=?",code,key).run();
      await sql("DELETE FROM rooms WHERE code=? AND host=?",code,key).run();
      return response({left:true});
    }
    if(!num(seq,1) || !pose(p.pose))return bad();
    if(p.action==='host'){
      if(p.shop!==undefined && !shop(p.shop))return bad();
      const row=await sql("UPDATE rooms SET htime=?,hseq=?,frame=?,shop=COALESCE(?,shop) WHERE code=? AND host=? AND htime>=? AND hseq<? RETURNING epoch,gtime,peer",
        now,seq,JSON.stringify(p.pose),p.shop?JSON.stringify(p.shop):null,code,key,now-ttl,seq).first<Row>();
      return row?response({epoch:row.epoch,peer:row.gtime>=now-absent?JSON.parse(row.peer):{}}):closed();
    }
    if(p.action==='guest'){
      if(!(stock(p.stock) || arr(p.stock,0)) || !arr(p.ops,40) || !p.ops.every(command) || !flag(p.free))return bad();
      const peer=JSON.stringify({pose:p.pose,ops:p.ops,free:p.free,stock:p.stock});
      const row=await sql("UPDATE rooms SET gtime=?,gseq=?,peer=? WHERE code=? AND guest=? AND htime>=? AND gtime>=? AND gseq<? RETURNING frame,shop",
        now,seq,peer,code,key,now-ttl,now-absent,seq).first<Row>();
      return row?response({pose:JSON.parse(row.frame),shop:JSON.parse(row.shop)}):closed();
    }
    return bad();
  }catch(e){return e instanceof SyntaxError ? bad() : response({error:'unavailable'},503)}
}
