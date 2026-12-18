import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {PNG} from 'pngjs';
const [app,out,filter='.*']=process.argv.slice(2);
if(!out||!['hub','customer'].includes(app)) throw Error('Specify app and output folder');
fs.mkdirSync(out,{recursive:true});
const cases=[...new Map(fs.readdirSync('tools/visual').filter(x=>/^screens.*json$/.test(x)).flatMap(f=>JSON.parse(fs.readFileSync('tools/visual/'+f))).filter(c=>c.app===app).map(c=>[path.basename(c.reference,'.png'),c])).entries()].filter(([n])=>new RegExp(filter).test(n));
let target={index:-1,name:''},ready=-1;
const is=(...names)=>names.includes(target.name);
const adb=(...args)=>execFileSync('adb',args,{timeout:20000,maxBuffer:12000000});
const pause=ms=>new Promise(r=>setTimeout(r,ms));

const date=new Date().toISOString(),future=new Date(Date.now()+1080000).toISOString();
const drop={id:'test',name:'Navrangpura Metro',location:{lat:23.04,lng:72.56}};
const items=[{product_id:'para',name:'Paracetamol 650 mg',qty:2,shelf:'A3',weight_g:100,unit_price_paise:4000},{product_id:'ors',name:'ORS sachet',qty:1,shelf:'B1',weight_g:100,unit_price_paise:2000}];
const route={type:'LineString',coordinates:[[72.54,23.03],[72.55,23.04],[72.56,23.04]]};
const order={id:'ord_2417',mode:'drone',status:'in_flight',status_label:'In flight',priority:false,hub_id:'demo',drop_point:drop,items,totals:{subtotal_paise:10000,gst_paise:0,delivery_fee_paise:0,priority_fee_paise:0,total_paise:10000},created_at:date,delivered_at:null,flight:{drone_name:'Garud-3',drone_id:'G3',phase:'cruise',route,eta_at:future},timeline:[{status:'paid',at:date,note:null},{status:'in_flight',at:date,note:null}],estimate:{eta_range_min:[17,26],promise_by:future}};
const staff={id:'demo',name:'Asha',phone:'+919825012345',role:'hub_staff',is_pharmacist:true,hub_id:'demo',language:'en'};
function reply(p){
 if(p==='/auth/otp/request')return {request_id:'demo',expires_in:300,resend_after:30};
 if(p==='/auth/otp/verify')return {access_token:'local',refresh_token:'local',user:staff};
 if(p==='/hub/orders' && is('S3x-09','HM-02--empty-offline'))return {items:[],counts:{new:0,packing:0,ready:0,in_flight:0}};
 if(p==='/hub/orders')return {items:[{id:'ord_2417',age_min:4,created_at:date,status:'new',priority:true,items_count:2,total_weight_g:300,drop_point_name:drop.name,assigned_drone:{name:'Garud-3',id:'dr_03',battery_pct:86},needs_prescription:false}],counts:{new:1,packing:0,ready:0,in_flight:0}};
 if(p.endsWith('/pick-list'))return {order_id:order.id,items,expected_weight_g:300,tolerance_g:20,box:{size:'S',qr_payload:'test'},prescription_url:null};
 if(p==='/hub/prescriptions')return {items:[{id:'rx_2417',uploaded_at:date,customer_masked_phone:'******2345',lines:2,lowest_confidence:.68,has_blocked:false}]};
 if(p==='/hub/prescriptions/rx_2417')return {id:'rx_2417',image_url:'/test.png',mime:'image/png',parse:{items:items.map((i,k)=>({raw_text:i.name,confidence:k?.68:.98,matched:{product_id:i.product_id,brand:i.name,strength:''}})),blocked:[]},products:items.map(i=>({id:i.product_id,nameEn:i.name,alternatives:[]}))};
 if(p.endsWith('/handoff'))return {order_id:order.id,otp:'4829',qr_payload:'demo',drop_point:drop,locker_slot:'B4',state:'ready_to_collect',expires_at:future};
 if(p.endsWith('/timeline'))return {items:order.timeline};
 if(p==='/orders/bike')return {...order,mode:'bike',flight:null,rider_name:'Amit',road_route:route};
 if(p==='/orders/ord_2417')return order;
 if(p==='/me/orders')return {items:[{...order,items_count:2,total_paise:10000}],next_cursor:null};
 return null
}

const server=http.createServer((req,res)=>{
 req.resume();
 const p=req.url.split('?')[0].replace('/api/v1','');
 if(p==='/test.png'){res.writeHead(200,{'Content-Type':'image/png'});res.end(fs.readFileSync('docs/data/samples/rx-sample-01-handwritten.png'));return}
 if(p.startsWith('/ready/')){ready=Number(p.split('/').pop());res.end('ok');return}
 const o=p==='/scene'?target:reply(p);
 res.writeHead(o?200:404,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(o||{}))
});
server.listen(18080,'127.0.0.1');
try{
 let size='';
 for (const [index,[name,c]] of cases.entries()){
  const {width,height}=c.viewport;
  const next=width*2+'x'+height*2;
  if(next!==size){adb('shell','wm','size',next);size=next;await pause(2000)}
  target={index,name,width,height};
  console.log('request',index,name,size);
  for(let i=0;i<(index===0?400:38)&&ready!==index;i++)await pause(500);
  if(ready!==index){console.log('UNREADY',name);if(index===0)throw Error('Gallery did not start');continue}
  await pause(450);
  const bytes=adb('exec-out','screencap','-p');
  const image=PNG.sync.read(bytes);
  if(image.width!==width*2||image.height!==height*2)throw Error('Viewport changed');
  fs.writeFileSync(path.join(out,name+'.png'),bytes);
  console.log('captured',name,bytes.length);
 }
}finally{server.close();adb('shell','wm','size','reset')}
