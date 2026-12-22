import { readFileSync } from 'node:fs'
const W=803,H=426
const group=(x,y,s,body,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
const path=(d,c,stroke='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
const circ=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const gradient=(id,a,b)=>`<linearGradient id="${id}" x2="0" y2="100%"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const glow=(x,y,r)=>circ(x,y,r,'url(#glow)')
const defs=`<defs><clipPath id="header"><rect width="803" height="411"/></clipPath>
<clipPath id="sky"><rect width="803" height="212"/></clipPath><clipPath id="lake"><rect y="392" width="803" height="34"/></clipPath>
<radialGradient id="glow"><stop stop-color="#fff7be"/><stop offset=".25" stop-color="#ffaf38" stop-opacity=".7"/><stop offset="1" stop-color="#ff6a17" stop-opacity="0"/></radialGradient>
${gradient('roof','#456397','#111733')+gradient('timber','#402034','#0e142b')+gradient('base','#17132b','#080d21')+gradient('gold','#fff2a6','#ff9e1a')+gradient('hat','#9ffdf8','#049da9')+gradient('skin','#ffda93','#cc7c37')+gradient('horn','#f0b061','#965028')+gradient('petal','#fff3ef','#fc689e')}
</defs>`
const pi=Math.PI,{sin,cos}=Math
const ink='#281832',outline=(d,c,w=3)=>path(d,c,ink,w)
function chopper(u,air,bend,n){
 const t=sin(pi*air),sway=sin(2*pi*u),f=sin(air*2*pi),tilt=6*f-4*t+4*bend
 const leg=(x,angle)=>group(x,-17+4*bend,1,outline('M-3 -3 L3 -3 L4 11 Q7 19 1 17 L-9 16Q-11 11 -4 10Z','#f6b064',2.6)+path('M-9 12L-7 16H-10Z',ink),angle)
 const arm=(x,y,angle)=>group(x,y,1,outline('M-5 0Q-3 -6 3 -3L4 18L-4 19Z','#fabb71',2.4)+outline('M-5 13H5L6 20L0 23L-6 20Z','#3a2634',1.8),angle)
 const tail=outline('M14 -23Q22 -34 25 -26Q28 -21 16 -18Z','#ffce87')
 let body=leg(7,-12-60*t+6*sway)+leg(-6,8+52*t-11*f)
 const chest=tail+arm(-8,-39,26+46*t)+outline('M-13 -26L16 -26L14 -13Q2 -7 -14 -14Z','#fa7425')+outline('M-9 -46Q-18 -32 -14 -21L13 -21L10 -44Z','#fff2c3')+path('M-9 -41L-10 -22M0 -41L1 -22','none','#ffbc20',5)+outline('M5 -42Q25 -43 25 -24Q23 -15 9 -18L3 -24Z','#1973bd',2.7)+path('M10 -34L20 -24M10 -24L20 -34','none','#f6f6ff',3.7)+arm(0,-41,-10-48*t+8*f)
 const head=outline('M10 -13 L15 -29 L19 -29 L21 -21 L27 -30 L33 -27L28 -11Z','url(#horn)')+
 outline('M-22 -16Q-38 5 -22 16Q-5 29 14 11L16 -10Z','url(#skin)')+
 outline('M-27 -5Q-33 -37 -4 -41Q28 -46 34 -15Q41 19 11 21L-2 18L-5 29L-12 27L-11 0Z','url(#hat)')+
 outline('M-27 -10L-43 -11Q-48 -4 -38 1L-10 1L-12 -12Z','#fc536b',2.6)+
 path('M-28 -9L-21 -1M-28 -1L-20 -9','none','white',3.8)+
 outline('M-8 -30Q-3 -35 2 -31Q-6 -13 4 -13Q11 -13 12 -25L20 -23Q22 -10 10 -5Q-15 2 -8 -30Z','url(#horn)',2.7)+
 outline('M-5 1Q8 -6 10 4L-3 10Z','#f2b16b',2.4)+
 circ(-22,7,3.7,'#191331')+circ(-23,6,1.25,'white')+circ(-31,9,3.2,ink)+circ(-31,8.5,2,'#1c83df')+path('M-27 13Q-21 18 -19 12','none','#512033',1.7)+path('M-15 -33Q-10 -40 -2 -38','none','#dbffff',2.6)
 body+=group(0,7*bend,1,chest,tilt*.65)+group(-2-3*t,-62+9*bend+1.8*f,1,head,tilt)+
 ''
 return '<g stroke-linejoin="round" stroke-linecap="round">'+body+'</g>'
}

export function town(weeks,total,video) {
const colors=['#293858','#e38429','#ffae33','#ffda55','#fff6ac']
const days=weeks.flatMap(week=>{
  const slots=new Array(7).fill(null)
  for(const d of week.contributionDays)slots[d.weekday]=d
  return slots
})
const photo=readFileSync(new URL('./town.jpg',import.meta.url)).toString('base64')
const width=weeks.length
const sizes=[3,5,4,5,3,4,5,4,3,5,4,4,4],heights=[219,179,205,159,182,214,177,200,222,195,164,201,186]
sizes[12]+=width-53
let scene='<g clip-path="url(#sky)">'+'<use xlink:href="#backdrop"/>'+'</g>'+box(0,211,803,183,'#171932')+'<g clip-path="url(#lake)">'+'<use xlink:href="#backdrop" y="81"/>'+'</g>'
scene+=box(66,52,318,29,'#051336',4)+'<text x="71" y="75" fill="#ffcf5c" font-family="Georgia,serif" font-size="22" font-weight="bold">'+total+' contributions · 12 months</text>'
const peaks=[[-36,223]]
const lamp=(x,y,s=1)=>group(x,y,s,glow(0,0,13)+box(-3,-5,6,10,'#411520',1)+box(-3.5,-4,7,8,'#fa692a',2)+box(-2,-3.5,4,7,'#ffda76',2)+box(-.6,-2.8,1.2,5.6,'#fff6ba',1)+box(-.6,5,1.2,3,'#e7432b'))
let col=0
sizes.forEach((count,i)=>{
 const x=Math.round(col*W/width),w=Math.round((col+count)*W/width)-x,c=x+w/2,y=heights[i],r= (i%3===0?19:15),e=y+r+13
 peaks.push([c,y])
 const gap=(366-e)/7,step=w/count
 scene+=box(x,e-8,w,399-e,i%2?'url(#base)':'url(#timber)')
 scene+=box(x,e-6,3,392-e,'#070c20')+box(x+3,e,1.2,385-e,'#6d4050')+box(x+w-3,e,3,392-e,'#14102b')
 for(let j=0;j<count;j++){
  const a=x+j*step
  if(j)scene+=box(a-.8,e,1.6,368-e,'#131027')
  for(let k=0;k<7;k++){
   const day=days[(col+j)*7+k],v=day && colors[day.level],Y=e+gap*k,wx=a+(step-9.2)/2,wh=Math.min(15,gap-4),lit=v&&v!=='#293858'
   scene+=box(wx-1.3,Y+1,11.8,wh+2.2,'#080d1e',.6)
   if(lit)scene+=glow(wx+4.6,Y+wh/2+2,11)
   if(v)scene+='<g><title>'+day.date+'</title>'+box(wx,Y+2,9.2,wh,lit?(v==='#ffae33'?'url(#gold)':v):['#243052','#29345a','#293858'][(i+k)%3],.7)+box(wx+4.25,Y+2,.65,wh,lit?'#aa6226':'#1c2442')+box(wx,Y+wh*.46+2,9.2,.65,lit?'#c27c38':'#161e39')+'</g>'
  }
 }
 for(let j=0;j<=7;j++){
  const Y=e+gap*j
  scene+=box(x,Y-1.6,w,2.7,'#090b20')+box(x+2,Y-1.6,w-4,.7,'#65404a')
  if(j===3||j===5)scene+=box(x,Y-2,w,1.5,'#445078')
 }
 scene+=box(x+3,369,w-6,18,'#171126')
 for(let p=0;p<w-9;p+=4)scene+=box(x+4+p,369,1.5,18,'#523139')
 scene+=box(c-8,368,16,19,'#0a1026')+box(c-6,370,12,16,'#3e2833')+box(c-1,369,2,18,'#120e22')
 scene+=path(`M${x} 367h${w}l-3 4h-${w-6}Z`,'url(#roof)','#080b19',1.3)+box(x,386,w,6,'#151529')+box(x,386,w,1.2,'#7a5261')
 scene+=lamp(x+5,374,.87)+(i%2?lamp(x+w-5,374,.87):'')
 col+=count
})
peaks.push([843,210])
function rooftile(c,y,w,h,i){
 const u=w/2, crest= i%2?4:2
 const edge=`M${-u} ${h-4} Q-10 ${h} 0 1 Q10 ${h} ${u} ${h-4}`
 let d=path(`M${-u+3} ${h} L0 0 L${u-3} ${h}v10H${-u+3}Z`,'#492934','#090c1a',1.5)
 d+=box(-u+3,h+4,w-6,4,'#0e122e')+box(-u+4,h+4,w-8,1,'#b77750')
 d+=path(edge+`l-4 8H${-u+4}Z`,'url(#roof)','#070d22',2)
 for(let p=-u+6;p<u-4;p+=4)d+=path(`M${p} ${h+3}l${-p*.085} -5`,'none','#192142',1.25)
 d+=path(edge,'none','#060e23',5)+path(edge,'none','#50699a',2.4)+path(edge,'none','#a4a4c4',.65)
 d+=box(-u+4,h+3,w-8,1.5,'#060b1e')
 d+=circ(0,1,crest,'#0e132c')+circ(0,1,1.6,'#e9a456')
 for(const s of [-1,1])d+=circ(s*(u-1),h-4,2,'#9794ac')+circ(s*(u-1),h-4,1.2,'#141434')
 return group(c,y,1,d)
}
col=0
sizes.forEach((n,i)=>{const [c,y]=peaks[i+1];scene+=rooftile(c,y,n*W/width+7,i%3===0?19:15,i);col+=n})

// The same peak coordinates drive the skyline and the landing points.
const jumps=peaks.length-1, frames=28, duration=12, route=[]
let poses='', keys='', sparks=''
const still=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="803" height="426">${defs}<defs><image id="backdrop" width="803" height="345" xlink:href="data:image/jpeg;base64,${photo}"/></defs>${scene}</svg>`
const sprites=[]
for(let j=0;j<jumps;j++){
 const from=peaks[jumps-j], to=peaks[jumps-1-j]
 const h=34+Math.abs(from[1]-to[1])*.37
 for(let k=0;k<frames;k++){
   const u=k/frames,v=Math.max(0,Math.min(1,(u-.14)/.82))
   const x=from[0]+(to[0]-from[0])*v
   const y=from[1]+(to[1]-from[1])*v-4*h*v*(1-v)
   const pct=100*(j+u)/jumps
   const bend=u<.14?sin(pi*(u+.04)/.18):u>.96?sin(pi*(u-.96)/.18):0
   if(video){
     // Limit the highest leaps under the counter so the hat clears the type.
     const lift=from[0]<430 ? Math.min(h,(from[1]+to[1])/2-150) : h
     const footY=y-1+4*(h-lift)*v*(1-v)
     sprites.push(group(x,footY,.59,chopper(u,v,bend,j)))
   }
   route.push(`${pct.toFixed(4)}%{transform:translate(${x.toFixed(1)}px,${(y-1).toFixed(1)}px)}`)
   if(j===0){
     const start=(100*u).toFixed(4), end=(100*(k+1)/frames).toFixed(4)
     keys+=`@keyframes pose${k}{0%{opacity:0}${start}%{opacity:1}${end}%{opacity:0}100%{opacity:0}}\n`
     poses+=`<g opacity="${k===0?1:0}" style="animation:pose${k} ${duration/jumps}s steps(1,end) infinite">${chopper(u,v,bend,j)}</g>\n`
   }
 }
 if(j>0){
    let flowers=''
    for(let k=0;k<6;k++){
      const colour=k%2?'#ff9dc4':'#fff3cf'
      flowers+=group((k-2.5)*6,-6-(k%3+1)*6,.44,path('M-6 0Q0 -6 6 -2Q3 4 -6 0Z',colour),k*79)
    }
    if(video) for(let k=0;k<10;k++){
      const n=j*frames+k
      sprites[n]=group(...from,.25+.09*k,'<g opacity="'+(1-k/10)+'">'+flowers+'</g>')+sprites[n]
    }
    sparks+=group(...from,1,`<g opacity="0" style="animation:bloom 12s linear ${duration*j/jumps}s infinite">${flowers}</g>`)
 }
}
route.push('100%{transform:translate(-36px,222px)}')
if(video){
  // Start with Chopper in view, including in the first-frame preview.
  const timeline=Array.from({length:240},(_,i)=>defs+sprites[(Math.round(i*sprites.length/240)+frames*5+13)%sprites.length])
  video(still,timeline,W,H)
}
return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="803" height="426" viewBox="0 0 803 426">
<title>Wano at night · ${total} contributions in the last year</title>
${defs}
<defs><image id="backdrop" width="803" height="345" xlink:href="data:image/jpeg;base64,${photo}"/></defs>
<style>
${keys}
@keyframes route{${route.join('\n')}}
@keyframes bloom{0%{opacity:1;transform:scale(.2)}2.7%,100%{opacity:0;transform:scale(1)}}
#runner{animation:route 12s linear infinite}
@media(prefers-reduced-motion:reduce){#runner,#runner g,#sparks g{animation:none!important}#sparks{display:none}}
</style>
${scene}
<g id="sparks">${sparks}</g>
<g id="runner" transform="translate(${peaks[6][0]} ${peaks[6][1]-1})"><g transform="scale(.52)">${poses}</g></g>
</svg>\n`
}
