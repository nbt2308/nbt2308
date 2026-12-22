import {readFileSync as read} from 'node:fs'
const names=['Luffy','Zoro','Nami','Usopp','Sanji','Chopper','Robin','Franky','Brook','Jinbe']
const labels=['Contributions','Commits','Stars earned','Issues closed','PRs merged','Bugs fixed','Repositories','PRs opened','Best streak','Code reviews']
const rates=[1000,800,10000,2000,3000,5000,5000,2000,10000,3000]
const g=(x,y,s,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a})">${s}</g>`
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
const p=(d,c,b='none',sw=1)=>`<path d="${d}" fill="${c}" stroke="${b}" stroke-width="${sw}"/>`
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const txt=(x,y,t,sz,c='#ffebc7',misc='',font='Georgia,Times New Roman,serif')=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${sz}" fill="${c}" font-weight="bold" text-anchor="middle" ${misc}>${t}</text>`
const base=(f)=>read(f).toString('base64')
const image=(id,f,w,h)=>`<image id="${id}" width="${w}" height="${h}" xlink:href="data:image/jpeg;base64,${base(f)}"/>`
const slice=(id,x,y,w,h,X,Y,W,H)=>`<svg x="${X}" y="${Y}" width="${W}" height="${H}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none" overflow="hidden"><use xlink:href="#${id}"/></svg>`
const gold='#f6bf5a',brown='#3c1e16',bg='#070b11'
const icon=p('M0 -6V13M-7 -3H7M-12 1Q-10 10 0 10Q10 10 12 1M-15 6L-12 1L-7 4M15 6L12 1L7 4','none',gold,2.6)+circle(0,-11,5,gold)+circle(0,-11,2.2,bg)
const heading=(y,name,end)=>g(25,y,icon+txt(25,9,name,27,'#fff0cf','style="text-anchor:start" letter-spacing="1.1"')+rect(end,1,762-end,1.8,gold)+g(764,2,rect(-2.6,-2.6,5.2,5.2,gold),45))
export function bounties(raw){
const money=i=>raw[i]*rates[i]*1000
const total=raw.reduce((s,v,i)=>s+money(i),0),fmt=n=>n.toLocaleString('en-US')
const defs=`<defs>
<linearGradient id="paper" x1="0%" y1="0%" x2="80%" y2="100%"><stop stop-color="#be7d42"/><stop offset=".1" stop-color="#f3c988"/><stop offset=".4" stop-color="#ffedbc"/><stop offset=".85" stop-color="#efc98d"/><stop offset="1" stop-color="#b3733e"/></linearGradient>
<linearGradient id="wood" x2="0%" y2="100%"><stop stop-color="#874527"/><stop offset=".12" stop-color="#452017"/><stop offset=".65" stop-color="#291615"/><stop offset=".96" stop-color="#4d291b"/><stop offset="1" stop-color="#130c10"/></linearGradient>
<radialGradient id="pin" cx="28%" cy="22%" r="80%"><stop stop-color="#fff7ac"/><stop offset=".5" stop-color="#e2a14a"/><stop offset="1" stop-color="#662d12"/></radialGradient>
${image('faces',new URL('./portraits.jpg',import.meta.url),1510,1041)}
</defs>`
let seed=42;const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
function poster(i){
 const x=8+(i%5)*159, y=1097+Math.floor(i/5)*250
 const a=[-1.4,.7,-.5,1.4,-.9,.4,-1.25,.85,-.7,1][i]
 const X=[18,324,618,914,1209][i%5],Y=i<5?102:544
 let d='M0 3'
 for(let k=1;k<=30;k++)d+='L'+k*5+' '+(rand()*3).toFixed(1)
 for(let k=1;k<=47;k++)d+='L'+(147+rand()*3).toFixed(1)+' '+k*5
 for(let k=29;k>=0;k--)d+='L'+k*5+' '+(234+rand()*3).toFixed(1)
 for(let k=46;k>=1;k--)d+='L'+(rand()*3).toFixed(1)+' '+k*5
 let t=p(d+'Z','url(#paper)','#6d351a',.8)
 for(let j=0;j<75;j++)t+=circle((rand()*142+4).toFixed(1),(rand()*225+5).toFixed(1),(rand()*.7).toFixed(1),'#723413')
 t='<g opacity="1">'+t.replace(/(<circle )/g,'$1opacity=".14" ')+'</g>'
 t+=p('M7 9H143V228H7Z','none','#9b653d',.8)+rect(10,34,130,104,brown)+slice('faces',X,Y+12,277,220,12,36,126,100)
 t+=txt(75,30,'WANTED',24,brown,'letter-spacing=".55"')+txt(75,156,names[i].toUpperCase(),18,brown,'letter-spacing="1.2"')
 t+=rect(13,162,124,1,'#a77141')+txt(75,178,labels[i],12.6,brown,'','Arial,sans-serif')+txt(75,199,fmt(raw[i])+(i===8?' days':''),20,'#952d19')
 t+=txt(75,220,'฿ '+fmt(money(i)),Math.min(16.3,184/(fmt(money(i)).length+2)),brown,'','Georgia,Times New Roman,serif')
 t+=circle(76,7,4.6,'#51250d')+circle(75,6,4.3,'url(#pin)')
 return g(x+75,y+118,g(-75,-118,t),a)
}
let s=rect(0,1048,803,660,bg)
s+=heading(1070,'BOUNTY RECORDS',325)
for(let i=0;i<10;i++)s+=poster(i)
s+=rect(5,1599,793,100,'url(#wood)',6)
for(let i=0;i<36;i++){
 const y=1603+rand()*92
 s+='<g opacity=".19">'+p('M10 '+y+'q 115 '+(rand()*10-5)+' 236 0t 270 0t 280 0','none',i%2?'#d49157':'#000',.55)+'</g>'
}
s+=p('M16 1617L23 1610H780L787 1617V1681L780 1688H23L16 1681Z','none','#b78347',1.4)
for(const x of [29,774])for(const y of [1623,1675])s+=circle(x,y,4,'url(#pin)')
s+=txt(401,1637,'TOTAL CREW BOUNTY',18,gold,'letter-spacing="3.2"')+txt(401,1677,'฿ '+fmt(total),34,'#fff0ce','','Georgia,Times New Roman,serif')
for(const x of [142,661])s+=g(x,1650,icon)
return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="803" height="660" viewBox="0 1048 803 660"><title>${names.map((n,i)=>n+' · '+labels[i]+' '+fmt(raw[i])).join(', ')} · Total ${fmt(total)} Belly</title>${defs}${s}</svg>\n`
}
