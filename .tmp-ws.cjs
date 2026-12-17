const http=require("http"),crypto=require("crypto"),net=require("net");
function connect(url){const u=new URL(url);const key=crypto.randomBytes(16).toString("base64");
return new Promise((resolve,reject)=>{const sock=net.connect(Number(u.port),u.hostname,()=>{sock.write("GET "+u.pathname+" HTTP/1.1\r\nHost: "+u.host+"\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: "+key+"\r\nSec-WebSocket-Version: 13\r\n\r\n")});
let buf=Buffer.alloc(0),up=false,onmsg=()=>{};
sock.on("data",(d)=>{buf=Buffer.concat([buf,d]);
if(!up){const i=buf.indexOf("\r\n\r\n");if(i<0)return;up=true;buf=buf.slice(i+4);resolve({sock,send:(o)=>writeText(sock,JSON.stringify(o)),on:(f)=>(onmsg=f)})}
while(buf.length>=2){const l0=buf[1]&0x7f;let off=2,len=l0;
if(l0===126){len=buf.readUInt16BE(2);off=4}else if(l0===127){len=Number(buf.readBigUInt64BE(2));off=10}
if(buf.length<off+len)return;const p=buf.slice(off,off+len);buf=buf.slice(off+len);onmsg(p.toString("utf8"))}});
sock.on("error",reject)})}
function writeText(sock,str){const p=Buffer.from(str,"utf8");const mask=crypto.randomBytes(4);let head;
if(p.length<126)head=Buffer.from([0x81,0x80|p.length]);
else if(p.length<65536){head=Buffer.alloc(4);head[0]=0x81;head[1]=0xfe;head.writeUInt16BE(p.length,2)}
else{head=Buffer.alloc(10);head[0]=0x81;head[1]=0xff;head.writeBigUInt64BE(BigInt(p.length),2)}
const m=Buffer.alloc(p.length);for(let i=0;i<p.length;i++)m[i]=p[i]^mask[i%4];sock.write(Buffer.concat([head,mask,m]))}
module.exports={connect};