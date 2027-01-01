/*! Anteikul/tideline | urn:uuid:238fb66c-f7a3-481d-b08b-a994f2cd89b8 */
import { locales } from './locales.mjs';
import { requestMove, checkSnapshot } from './backend.mjs';

(()=>{
'use strict';
const offline=false;
const languageKey='tideline.locale';
function detectLanguage(){
  try{
    const saved=localStorage.getItem(languageKey);
    if(Object.hasOwn(locales,saved))return saved;
  }catch{}
  for(const name of navigator.languages || [navigator.language]){
    const code=name?.split('-')[0].toLowerCase();
    if(Object.hasOwn(locales,code))return code;
  }
  return 'en';
}
let language=detectLanguage(),ui=locales[language];

const glyph={
A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
a:[0,0,14,1,15,17,15],b:[16,16,22,25,17,17,30],c:[0,0,15,16,16,16,15],d:[1,1,13,19,17,17,15],e:[0,0,14,17,31,16,15],f:[6,9,8,30,8,8,8],g:[0,0,15,17,17,15,1,14],h:[16,16,22,25,17,17,17],i:[4,0,12,4,4,4,14],j:[2,0,6,2,2,2,18,12],k:[16,16,18,20,24,20,18],l:[12,4,4,4,4,4,14],m:[0,0,26,21,21,17,17],n:[0,0,22,25,17,17,17],o:[0,0,14,17,17,17,14],p:[0,0,30,17,17,30,16,16],q:[0,0,15,17,17,15,1,1],r:[0,0,22,25,16,16,16],s:[0,0,15,16,14,1,30],t:[0,8,30,8,8,9,6],u:[0,0,17,17,17,19,13],v:[0,0,17,17,17,10,4],w:[0,0,17,17,21,21,10],x:[0,0,17,10,4,10,17],y:[0,0,17,17,17,15,1,14],z:[0,0,31,2,4,8,31],
0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],
'’':[6,6,4,8],'·':[0,0,0,4,0,0,0],'.':[0,0,0,0,0,0,4],',':[0,0,0,0,0,0,4,8],':':[0,4,4,0,4,4,0],'#':[10,10,31,10,31,10,10],'-':[0,0,0,31],'+':[0,4,4,31,4,4],'?':[14,17,1,2,4,0,4],'∞':[0,0,10,21,21,10],'/':[1,1,2,4,8,16,16],'⟲':[0,14,17,16,21,9,6],'!':[4,4,4,4,4,0,4],'▸':[0,8,12,14,12,8]
};
// Pixel accents sit above or below the seven-row Latin alphabet.
const accents={'\u0301':[2,4],'\u030c':[10,4],'\u0308':[10,0],'\u030a':[4,10,4],'\u0307':[4,0],'\u0302':[4,10]};
for(const char of 'ÁČĎÉĚÍĹĽŇÓÔŘŠŤÚŮÝŽÄÖÜĄĆĘŁŃŚŹŻáčďéěíĺľňóôřšťúůýžäöüąćęłńśźż'){
  const [base,mark]=char.normalize('NFD');
  if(char==='Ł'||char==='ł'){
    glyph[char]=char==='Ł'?[8,8,14,24,8,8,15]:[12,4,6,12,4,4,14];
    continue;
  }
  const rows=glyph[base].slice();
  if(base==='i')rows[0]=0;
  if(mark==='\u0328')rows.push(2,3);
  const extra=accents[mark]||[];
  const offset=base===base.toUpperCase()?extra.length:Math.max(0,extra.length-2);
  glyph[char]=[...extra,...rows.slice(extra.length-offset)];
  glyph[char].offset=offset;
}
glyph['ß']=[12,18,18,20,18,18,22];
const {round:r,floor,ceil,sin,cos,min,max,sqrt,abs,pow}=Math;
const clip=(v,l,h)=>max(l,min(h,v));
const wrap=(v,length)=>v-floor(v/length)*length;
const smooth=v=>{const x=clip(v,0,1);return x*x*(3-2*x)};
const alpha=(c,a)=>c+r(clip(a,0,1)*255).toString(16).padStart(2,'0');
// One continuous camera coordinate. Zero is the sea surface and each zone is one unit apart.
function camera(from,to,start,duration,now,moving){
  const u=duration?clip((now-start)/duration,0,1):1;
  return from+(to-from)*(moving?1-pow(1-u,3):smooth(u))
}

const colors=['#ff618c','#fabc4e','#59e2bc','#b49dff'];
const palettes=[
 ['#86c6eb','#eaf7fd','#fff1ab','#fcfdff','#dce9f3','#458eb8','#123654','#080f21'],
 ['#544489','#ffd495','#ffdc7f','#ffddaa','#e19495','#b36a92','#372d5c','#0c1123'],
 ['#09162e','#3d6990','#dcf6ff','#7292b4','#456786','#427896','#1d395a','#070c1e']
];
let seed=197;
const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
const dust=Array.from({length:135},()=>[random(),random(),random(),random()]);
const hexCache={};
function mix(a,b,x){
 let A=hexCache[a]??(hexCache[a]=parseInt(a.slice(1),16)),B=hexCache[b]??(hexCache[b]=parseInt(b.slice(1),16));
 let f=n=>r((A>>n&255)*(1-x)+(B>>n&255)*x);
 return '#'+(0x1000000+f(16)*65536+f(8)*256+f(0)).toString(16).slice(1)
}
const icons={
 menu:[0,0,254,0,0,254,0,0,254],
 audio:[0,16,49,117,501,117,49,16,0],
 mute:[0,16,48,117,498,117,48,16,0],
 tune:[16,186,254,238,199,238,254,186,16],
 style:[0,108,254,511,511,124,124,124,124]
};
const white='#eaf3ff',ice='#80e5ff',pink='#ff648f',dark='#070e1c',panel='#111e34',slate='#a4b9d7';
function layout(W,H){
 const mob=W<565,short=H<660;
 const width=min(600,W-36),x=(W-width)/2;
 const ht=short?47:mob?58:66,bottom=mob?H-39:H-min(88,H*.091),bar=mob?58:32;
 const primary=bottom-bar-ht-12,secondary=primary-ht-26;
 const horizon=r(min(H*.55,secondary-(short&&!mob?60:mob?89:103)));
 const pad=clip((W-1080)/2,10,180), guide=min(340,width-(W<370?4:20));
 return {mob,short,width,x,ht,bottom,bar,primary,secondary,horizon,pad,guide}
}

const biomes=[28,550,2100,4700,7700].map(depth=>['',depth,'']);
// A single record is enough to reconstruct the field guide on any visit.
const thresholds=[28,300,550,1200,2100,3200,4700,6000,7700,9000];
const tones=['#d0deef','#69efbb','#55dfff','#bd9aff','#ffcf59','#ff75c7'];
const waterColors=['#9ce8ff','#55bbfb','#7b91ef','#a791e5','#d983c4'];
// Each zone has its own scale, so short surface dives still move the pointer.
function depthToOceanZonePosition(m){
  const z=biomeAt(m), start=z?biomes[z][1]:0, end=biomes[z+1]?.[1]??11000;
  return z+clip((m-start)/(end-start),0,1);
}
const dropDuration=metres=>1700+metres*1.04;
const revealDuration=2000;
function roundResult(answer,levels){
  if(!answer)return {title:ui.timeout,tone:miss,metres:0};
  const {name,tier,metres}=answer;
  return {title:levels[tier].name,name,tier,tone:tones[tier],metres};
}
function resultOpacity(ms,still){
  if(ms==null)return 0;
  if(still)return 1;
  return smooth(ms/220)*smooth((revealDuration-ms)/230);
}
const dropProgress=u=>smooth((u-.08)/.58);
const castDepth=.34;
const screenHeightsPerMetre=.00113;
// Let the lure fall through the first 200 m in a stationary view. On a
// longer drop the camera trails it, then settles after the lines fade out.
function lureCameraDepthMetres(drop,u){
  const distance=(drop.to-drop.from)*dropProgress(u);
  const excess=max(0,distance-200);
  const pan=excess*excess/(excess+84);
  return drop.from+pan+(distance-pan)*smooth((u-.82)/.18);
}
// The surface and every submerged object use the same vertical translation.
// A level's absolute depth stays fixed for the duration of a question.
function waterView(s,H,horizon){
  const metres=s.playing?(s.drop?lureCameraDepthMetres(s.drop,s.progress):s.metres):0;
  const scale=H*screenHeightsPerMetre;
  const approach=s.playing?min(s.depth,castDepth):s.depth;
  const scroll=r(H*.81*approach+metres*scale);
  const waterline=horizon-scroll;
  const origin=max(H*.34,horizon-H*.81*castDepth+52);
  const at=m=>origin+H*.81*castDepth+m*scale-scroll;
  return {waterline,scroll,at};
}
const miss='#ff755f';
const format=m=>m.toLocaleString(language)+' m';
const recordKey='tideline.bestDepth.v1';
function readBest(){
  try{
    const m=Number(localStorage.getItem(recordKey));
    return Number.isInteger(m)&&m>=0&&m<=11000?m:0;
  }catch{return 0}
}
function record(m){
  if(m<=S.best)return;
  S.best=max(m,S.best,readBest());
  try{localStorage.setItem(recordKey,String(S.best))}catch{}
}
const logKey='tideline.log.v1';
const dayName=(ago=0)=>{const d=new Date();d.setDate(d.getDate()-ago);return d.toLocaleDateString('sv')};
function readLog(){
  try{
    const {dives,total,streak,day}=JSON.parse(localStorage.getItem(logKey));
    if([dives,total,streak].every(n=>Number.isSafeInteger(n)&&n>=0)&&dives)return {dives,total,streak,day};
  }catch{}
  return {dives:0,total:0,streak:0,day:''}
}
function logDive(m){
  const old=readLog(),today=dayName();
  const streak=old.day===today?old.streak:old.day===dayName(1)?old.streak+1:1;
  const log={dives:old.dives+1,total:old.total+m,streak,day:today};
  try{localStorage.setItem(logKey,JSON.stringify(log))}catch{}
  return log
}
// A backend with daily questions sends nextMs. Until then this browser keeps one
// dive, first its ID so a reload can't restart it and then its result.
const fillIn=(s,value)=>s.replace('{0}',value);
const todayKey='tideline.today.v1';
function readToday(){
  if(offline)return null;
  try{
    const t=JSON.parse(localStorage.getItem(todayKey));
    if(!(t?.until>Date.now()))return null;
    if(t.result)checkSnapshot(t.result);
    if(t.result?.finished||typeof t.id==='string')return t;
  }catch{}
  return null
}
let today=readToday();
function saveToday(value){
  today=value;
  try{value?localStorage.setItem(todayKey,JSON.stringify(value)):localStorage.removeItem(todayKey)}catch{}
}
const dailyDive=()=>today?.until>Date.now()?today:null;
const startLabel=()=>dailyDive()?.result?ui.recap.today:dailyDive()?ui.resume:ui.start;
function untilNext(){
  const s=max(0,ceil((today.until-Date.now())/1000));
  return fillIn(ui.recap.next,[s/3600,s/60%60,s%60].map(n=>String(floor(n)).padStart(2,'0')).join(':'))
}
// A whole dive is ranked halfway between five catches of one rarity and five of the next.
const rankStarts=levels=>levels.map((l,i)=>i?r((levels[i-1].metres+l.metres)*2.5):0);
const rankOf=(m,levels)=>rankStarts(levels).findLastIndex(start=>m>=start);
const biomeAt=m=>biomes.reduce((z,[,d],i)=>m>=d?i:z,0);
// Compress the long distances below the shelf without losing the surface cast.
function seaCamera(m){
  if(m<=0)return castDepth;
  const z=biomeAt(m),floorM=biomes[z][1],end=biomes[z+1]?.[1]??11000;
  return z+1+(z===4?.36:.85)*clip((m-floorM)/(end-floorM),0,1);
}
const artwork=[
 ['#ff9045','#c7483a','#fff6d0',[
 '       bbbbbb','      baaawaab','    bbawaawaawbb    bbb','  bbaaawaawaaawbwo bbaa',' baawaawaawaaawbwwbaaaa','baokawwaaaawaawaawwaabb','baakawaabbawaawaaawaabb','baaaawabbbawaawbaabaaaa',' baawaawaawaaawbbb bbaa','  bowwwwaawaawb     bbb','    bbbwwawbb','       bbabb','         bb']],
 ['#8fd6aa','#308080','#d9e991',[
 '         aaaa','         aabba','        bbbbbbb','       bawbawbabb','  aaa bwwabbawawbb',' aakaabbabwaabababb',' aaaaaawbbabbbbabbbb','  wwwwaaawwwwwwawwaaa','      aabbbwwwbb  baaa','      baaab   ba   bb','       baaab','        baab','         bb']],
 ['#55c4e7','#216298','#d6fffc',[
 '         bb','        baab','    abbbbbbbbb         a','  aaaabbaaabbbbbb    baa',' abwwaabbbbbbabbbbbbbaa',' abkwaabaaabbbbaabbbbb','aabbbaabbbbabbbabbbbbaa',' aaawaawwbawwbawbb   baa','   waawawawbbaabb      a','        ab  baab','              bb']],
 ['#d69afd','#7e61ce','#ffdafa',[
 '      aaaaaa','    aawwwwaaaa','   awwaabaabbaa','  awabaawwaabaab',' aabawaabbaawwaba',' aaaaabwwwwbaaaaa','bbaaaabbaabbaaaabb',' babbababbababbab','  b  a abba a  b','  a  b  aa   b a','   a b a  a  b','   a  a   a b','    b a  a   a','      b   a','          b']],
 ['#987bd9','#4f418e','#8affff',[
 '     bbbbb','    b     b','   b      b','  www    aaabb','  www  aaaaabbb   b','   w aaaaaaaaaabbab   b','   aaaaawkaaaabbbb  bab','  aaabbakkaabbbabbbaabb',' bbbbbbbbbbbbbbbbbaaabb','  w w  wbbbabbbbbb baab','        bbbaabbb    bab',' w w w wbbbbbbb       b','aaaaaaaaaaabbb','  bbbbbbbbbb']],
 ['#ff927e','#cd577d','#ffdfc5',[
 '  aa    aaaaaa    aa',' aaa  aawwwaaaaa  aaa',' aaaaawwaaaaaaaabaaaa','  baaawaaaaaaaaaabbb','    aaaaaaaaaaaabb','    aawkaaaaakwaab','    aakkaaaaakkaab','    baaabbaabbaabb','    bbbaaaabaabbbb','  aabbbaabbaabbbaaaa',' babbaaabbaabbaabbaba','  b aabb aa babbaa b','   abb  abba  bbaa','     b   bb   b']],
 ['#89daee','#4286b7','#ffe3ad',[
 '         aaaa','       bbbaabbb','   abbbababbbabbb    ba',' aawkaaaabbbbbbbbbbbbaaa','aaaaaaaabaaaaabbbbbba',' bbbwwwbbabbbbb   ba baa','      b  b        b','     a   a         a','     a    a         a','    b     b         b','    b      b         b','   a       a          b','   a        b          a','  w         w          w']],
 ['#f1a3b6','#b96191','#ffdacc',[
 '         a     a','      a  ab   ab  a','     aabaaabaaabaabb','   baaawwwaaaaaaaaabb','abbaaawawaaaaaaabaabbb',' aabaaabaaaaabaaabbbbb',' aabbaabbabbbbabbbbbb','ab bbbbbbbbbbbbbb b','   bb  b  ab  bb','          b']],
 ['#ffbdc3','#dc8694','#fff4d8',[
 '     aaaaa','   aawwwwwaa','  awwaaaaaaabaa',' aaokaaaaaaaaaabaa','aawkaaaabbbaaaaaaaba   a','aaaaaaaabbabaaaaaaabaaba',' baaawwaabaaabbbbaaaaabb','  bwwwwaabbab    bbbbaaa','    bbbaaabbb          a','        bb']],
 ['#ffae79','#c86360','#ffe5b6',[
 'a',' a   aaaaaaaa','  a awabbaabaaa','   awoaabawbaaba','aaakawabaawbaabba',' abaaawabbbbaabbab','b   babbbbbbb aaab','    bb a a b  aabb','   b  b b  a  aabb','     a   a  aabab','           aawabb','        aaawabb','      aabbabb','      b  aa']]
];
const animals=artwork.map(sprite=>['','',...sprite]);
// Pose each sprite in its own pixel grid, with joints anchored to the body.
// The field guide and the ocean share the same poses.
const sprites=animals.map(([, ,a,b,w,rows])=>({
  width:max(...rows.map(row=>row.length)),height:rows.length,
  palette:{a,b,w,o:'#fffce6',k:dark},rows
}));
function drawAnimal(i,cx,cy,k,flip,t,box){
  const {width,height,palette,rows}=sprites[i];
  const phase=t*(i===0?6.6:i===2?5.3:3.3)+i*1.7;
  const stroke=sin(phase),pulse=(1+sin(t*3.1))*.5;
  const lure=sin(t*2.7)*.95;
  const at=(x,y,w,h,c)=>{
    const u=flip?width/2-x-w:x-width/2;
    box(cx+u*k,cy+(y-height/2)*k,k*w,k*h,c);
  };
  if(i===4){
    for(let n=4;n>0;n--)at(3.5+lure-n,4-n,n*2,n*2,alpha(ice,.023+pulse*.03));
  }
  for(let y=0;y<height;y++)for(let x=0;x<rows[y].length;x++){
    const ch=rows[y][x];
    if(ch===' ')continue;
    let u=x,v=y,w=1,h=1,color=palette[ch];
    if(i===1){
      // Front flipper sweeps back on the power stroke and folds on recovery.
      if(y>=8&&x<13){
        const angle=(stroke*.65-.23),dx=x-8,dy=y-8;
        u=8+dx*cos(angle)-dy*sin(angle);
        v=8+dx*sin(angle)+dy*cos(angle);
        w=h=1.19
      }else if(x>=18&&y>=7)v+=.34*(x-18)*sin(phase-.9);
      else if(y<3)v-=.24*(3-y)*stroke;
    }else if(i===3){
      // A jelly's bell closes first. The wave travels down each separate arm.
      const close=pulse*pulse;
      if(y<8){
        const spread=1-.19*close;
        u=9+(x-9)*spread;w=spread;
        v=7+(y-7)*(1+.13*close);h=1+.13*close;
      }else{
        const q=y-7;
        u+=(9-x)*.19*close*max(0,1-q/5)+sin(t*3.1-q*.55+x*.32)*q*.18;
        v+=.13*q*sin(t*3.1-q*.32);h=1.25;
      }
    }else if(i===5){
      if(y<4&&(x<5||x>16)){v+=stroke*max(0,abs(x-10)-5)*.38;h=1.2}
      if(y>=9){u+=sin(phase+x*.4-y*.58)*(y-8)*.21;v+=cos(phase+x*.52)*(y-8)*.16;h=1.14}
    }else if(i===6){
      if(y>5)u+=sin(t*1.8+y*.4)*(y-5)*.09;
    }else if(i===7){
      v-=.45*sin(t*2.3-x*.4);
      if(y>6)u+=.6*cos(t*3+x);
    }else if(i===9){
      if(y>8)u+=stroke*(y-8)*.34;
      if(x<6&&y<4)u+=sin(phase*1.8)*.4*(4-y);
    }else{
      if(i===4&&y<=5&&x<10){u+=lure*min(1,(10-x)/5);w=1.12}
      const q=clip((x/width-.48)/.52,0,1);
      const bend=sin(phase-q*1.7);
      v+=bend*q*q*1.85;
      u-=q*q*abs(bend)*1.25;
      if(i===2&&y>=6&&ch==='w')color=mix('#5cb5df','#e4ffff',.5+.5*cos(t*4-x*.45));
    }
    at(u,v,w,h,color);
  }
}
function paint(el,t=0){
  const i=+el.dataset.art,{width,height}=sprites[i];
  const W=(width+4)*3,H=(height+6)*3;
  if(el.width!==W||el.height!==H){el.width=W;el.height=H}
  const g=el.getContext('2d');
  g.clearRect(0,0,W,H);
  drawAnimal(i,W/2,H/2,3,false,t,(x,y,w,h,c)=>{
    g.fillStyle=c;g.fillRect(r(x),r(y),r(x+w)-r(x),r(y+h)-r(y))
  })
}

function scene(W,H,time,s,fill,g){
 const {mob,short,width,x,ht,bottom,bar,primary,secondary,horizon,pad,guide}=layout(W,H);
 const {theme,hover,zone,depth,flag,sound}=s, t=s.still?0:time, p=palettes[theme], hits=[];
 const unit=mob?1.6:clip(W/470,1.9,3.8);
 const {waterline:y0,scroll,at:waterY}=waterView(s,H,horizon);
 const drop=s.drop,u=s.progress;
 const reveal=drop&&!s.still?smooth(u/.075)*(1-smooth((u-.73)/.09)):0;
 const result=resultOpacity(s.result?.elapsed,s.still);
 const caught=drop&&s.metres>=drop.to;
 function box(x,y,w,h,c){fill(r(x),r(y),r(x+w)-r(x),r(y+h)-r(y),c)}
 const heat=key=>s.warmth?.[key]??(hover===key?1:0);
 function layer(opacity,dy,draw){
   if(opacity<=0)return;
   const before=g.globalAlpha;
   g.globalAlpha=before*opacity;g.translate(0,r(dy));draw();g.translate(0,-r(dy));g.globalAlpha=before
 }
 let interactive=true;
 function hit(key,label,x,y,w,h){if(interactive)hits.push({key,label,x:r(x),y:r(y),w:r(w),h:r(h)})}
 function text(str,cx,cy,size,step,c,align='center',phase=0){
   const u=size/7,v=min(u,step/(phase?7.25:6.4));
   const length=(str.length-1)*step+5*v;
   const ox=cx-(align==='left'?0:align==='right'?length:length/2);
   for(let j=0;j<str.length;j++){
    const rows=glyph[str[j]];
    if(!rows)continue;
    const px=ox+j*step,py=cy-size/2-(rows.offset||0)*u+phase*sin(t*1.92+j*.61);
    for(let i=0;i<rows.length;i++){
     let start=-1;
     for(let k=0;k<=5;k++){
       if(k<5&&(rows[i]&(16>>k))){if(start<0)start=k}
       else if(start>=0){box(px+v*start,py+u*i,v*(k-start),u,c);start=-1}
     }
    }
   }
 }
 // Both catches and missed questions appear below the lure.
 function showResult(){
   const {title,tier=0,name,tone,metres,elapsed}=s.result;
   const rank=title.toUpperCase(),gain='+'+format(metres);
   const cx=r(W/2),cy=r(H*.505);
   const size=min(49,floor(H/17),floor((W-76)/rank.length));
   const step=size*.99,span=step*rank.length/2;
   const nameY=cy+size*.87+19,metresY=nameY+(name?clip(size,37,48):0);
   const beat=(delay,length)=>s.still?1:smooth((elapsed-delay)/length);
   const rise=beat(0,260);
   const shine=1-beat(140,310);
   const star=(x,y,n,c)=>{
     box(x-n,y-1,n*2,2,c);box(x-1,y-n,2,n*2,c);
     if(n>=6)box(x-2,y-2,4,4,c)
   };
   // A few glints rise on both sides. More unusual catches have a wider spray.
   for(const dir of [-1,1]){
     for(let i=0;i<3+tier;i++){
       const [a,b,c]=dust[30+i+(dir<0?10:0)];
       const q=beat(c*300,950+b*770);
       if(q===0||q===1)continue;
       const tight=cx-span<80;
       const offset=tight?span*(.39+a*.5+.11*q):span+16+(20+a*64)*q;
       const x=cx+dir*min(cx-8,offset);
       const y=tight?cy-size*(.74+(1+b*2)*q):nameY-(b*.75+.55)*q*size*4;
       star(x,y,2+r(a*4),alpha(i%3?tone:white,sin(Math.PI*q)*.87));
     }
   }
   layer(1,(1-rise)*20,()=>{
     text(rank,cx,cy+6,size,step,dark);
     text(rank,cx,cy+3,size,step,mix(dark,tone,.45));
     text(rank,cx,cy,size,step,mix(tone,'#ffffff',shine*.7));
     for(const dir of [-1,1]){
       star(cx+dir*(span+16),cy,5+rise*3,tone);
       star(cx+dir*(span+16),cy,3,white)
     }
   });
   // Use a system font for names so all accents in the answer bank survive.
   const showName=name?beat(110,220):0;
   layer(showName,(1-showName)*10,()=>{
     const font=clip(r(size*.58),18,27);
     g.save();
     g.font='bold '+font+'px "Courier New",monospace';
     g.textAlign='center';g.textBaseline='middle';
     g.fillStyle=dark;g.fillText(name,cx,r(nameY)+2,W-34);
     g.fillStyle=white;g.fillText(name,cx,r(nameY),W-34);
     g.restore()
   });
   const showGain=beat(225,200);
   layer(showGain,(1-showGain)*7,()=>{
     const h=clip(r(size*.46),15,21),edge=gain.length*h*.44+14;
     text(gain,cx,metresY+2,h,h*.88,dark);
     text(gain,cx,metresY,h,h*.88,tone);
     for(const dir of [-1,1]){
       for(let j=0;j<5;j++){
         const x=cx+dir*(edge+j*8);
         box(x-3,metresY-1,6,2,alpha(tone,(1-j/5)*showGain))
       }
     }
   })
 }
 function ball(cx,cy,rad,c){
   for(let i=-rad;i<=rad;i++){let dx=r(sqrt(rad*rad-i*i));box(cx-dx*unit,cy+i*unit,unit*(2*dx+1),unit,c)}
 }
 function cloud(cx,cy,k,variant){
   const chunks=[
    [[0,2,7],[5,4,8],[11,7,9],[17,11,7],[23,14,9],[30,12,6],[36,9,5],[40,6,6],[45,3,7],[49,4,5],[54,2,7]],
    [[0,1,7],[5,4,7],[12,7,8],[19,5,4],[22,9,7],[27,11,7],[33,9,5],[38,6,5],[43,4,8],[50,1,7]],
    [[0,2,12],[8,5,5],[12,7,6],[18,4,6],[23,3,5],[27,6,8],[32,9,9],[40,7,6],[45,5,5],[50,2,7]]
   ][variant];
   const a=cx-k*30;
   for(const [u,h,w] of chunks)box(a+u*k,cy-k*h,k*(w+1),k*h,p[4]);
   for(const [u,h,w] of chunks)box(a+(u+1)*k,cy-k*h,k*(w+1),k*max(0,h-(u%3)*.65-1.6),p[3]);
   box(a+7*k,cy,20*k,k,p[4]);box(a+32*k,cy,16*k,k,p[4])
 }
 function seaBird(x,y,n){
   const f=sin(t*4.9+n*.9+sin(t*.72+n))*smooth(.55+.65*cos(t*1.16+n));
   const c=theme?'#ffe6ce':'#517496';
   box(x-unit,y,unit*3,unit,c);
   for(const dir of [-1,1])for(let j=1;j<=4;j++){
     const wing=j*.58*f-.5*sin(j*.8);
     box(x+dir*j*unit,y+wing*unit,unit,unit,c)
   }
 }
 // The hull rides the same two sampled wave heights as the visible waterline.
 function wave(v){
   return (sin(v*.016+t*1.45)*2.65+sin(v*.032-t*1.24)*1.6+
     cos(v*.009+t*.72)*1.85+cos(v*.064+t*2.1)*.52)*(mob?.61:1)
 }
 const sunX=mob&&s.playing?.746:mob?.843:min(.83,(W-pad-64-unit*21)/W);
 const boatX=W*(mob?.26:W<820?.204:.236)+sin(t*.38)*W*.011;
 const boatK=mob?W*.0047:clip(W*.00377,3.2,6.5);
 function vessel(cx,k){
   const rear=wave(cx-k*10),bow=wave(cx+k*10);
   const roll=clip((bow-rear)/(20*k),-.066,.066);
   const cy=y0+(rear+bow)*.5+sin(t*2.12)*.6+1;
   const dark='#102138',accent=colors[flag];
   // Step the slope in whole pixels, keeping neighbouring planks flush.
   const b=(a,z,w,h,col=dark)=>{
     const x0=r(cx+a*k),x1=r(cx+(a+w)*k);
     const y=r(cy+z*k),height=max(1,r(cy+(z+h)*k)-y);
     for(let x=x0;x<x1;x+=2)box(x,y+r((x-cx)*roll),min(2,x1-x),height,col);
   };
   b(-7,-16,1,16);b(-7,-16,1,.6,'#f8ffff');
   for(let j=0;j<7;j++){
     const dy=sin(t*5.2-j*.85)*(.14+j*.083)+j*.16;
     b(-8-j,-15+dy,1,4-j*.38,j===3?mix(accent,white,.25):accent)
   }
   b(-4,-12,1,5);b(-4,-12,1,1,accent);b(1,-10,2,2);
   b(-6,-9,10,1);b(-5,-8,8,4);
   const glass=theme===2?'#ffd27c':'#90ccdd';
   b(-4,-8,2,2,glass);b(0,-8,2,2,glass);
   b(-4,-8,2,.52,'#fffada');b(0,-8,2,.52,'#fffada');
   b(-12,-7,4,1);b(-12,-6,1,2);b(-9,-6,1,2);b(6,-6,1,2);b(10,-6,1,2);
   b(6,-6,8,1);b(12,-5,2,1);b(-14,-5,3,1);b(-14,-4,27,2);b(-13,-2,24,1);b(-11,-1,20,1);b(-10,0,17,1);
   b(-10,-2.8,17,.42,'#294258');b(5,-3,1,.62,accent);
   if(theme===2)b(-7.5,-16.5,2,2,alpha('#fff4ab',.23+.16*sin(t*2.8)));
 }

 if(y0>=-7){
  for(let y=0;y<y0+10;y+=2)box(0,y,W,2,mix(p[0],p[1],clip(.15+.87*(y+horizon-y0)/horizon,0,1)));
  if(theme===2)for(let [a,b,c] of dust)if(c>.25)box(W*a,y0-horizon*b,2,2,alpha('#d7f0ff',.65+.35*sin(t*2+a*27)));
  let sx=r(W*sunX),sy=r(y0-horizon*(mob?.244:.814)),rad=clip(r(W*.042/unit),11,23);
  for(let h=rad*2;h>=rad;h--)ball(sx,sy,h,p[2]+'0b');
  ball(sx,sy,rad,p[2]);
  if(theme===2)ball(sx-rad*unit*.41,sy-rad*unit*.31,rad-1,'#11223d');
  else for(let j=1;j<=4;j++)box(sx-rad*unit*.87,sy+rad*unit*(.26+j*.14),rad*unit*1.76,1,'#ffffff8c');
  const clouds=mob?[[.18,.88,2.1,2],[.86,.94,1.36,0],[.09,.21,2.12,1],[.49,.14,1.4,0],[.98,.1,1.86,2],[.57,.26,1.12,1]]:[[.22,.91,.00575,0],[.625,.97,.0036,2],[.458,.764,.00313,1],[-.015,.66,.0035,2],[.96,.671,.00368,1],[.919,.15,.0016,1],[.08,.56,.00127,0]];
  clouds.forEach(([a,b,k,type],i)=>{const sz=mob?k:k*W,edge=sz*32;const u=wrap(W*a+edge+t*(1.9+sz*.4),W+edge*2)-edge;cloud(u,y0-b*horizon+sin(t*.19+i)*1.6,sz,type)});
  for(let j=0;j<3;j++){
    const bx=wrap(W*(mob?.31:.69)+t*(mob?6:11),W+200);
    seaBird(bx+(mob?23:W*.028)*j-((bx>W+80)?W+200:0),y0-((mob?.16:.185)-j*.027)*horizon+[3,-10,0][j]+sin(t*.81+j)*5,j);
  }
  vessel(boatX,boatK);
 }
 const L=max(0,y0);
 const deep=clip((depth-1)/4,0,1),inside=smooth(depth);
 const tint=(a,b,c)=>mix(a,mix(b,c,deep),inside);
 const surface=tint(p[5],'#237fa2','#081931');
 const mid=tint(p[6],'#134d76','#060e23');
 const base=mix(p[7],'#030918',deep);
 // Each strip has a unique crest. Draw the water once, then the narrow band of foam.
 const strip=2;
 for(let y=max(0,y0+7);y<H;y+=strip){
   const u=clip((y-L)/max(1,H-L),0,1);
   const shade=u<.33?mix(surface,mid,u/.33):mix(mid,base,min(1,(u-.33)/.61));
   const dim=(1-inside)*(.12+smooth((y-L)/144)*.68);
   box(0,y,W,strip,dim?mix(shade,'#070f20',dim):shade)
 }
 if(y0>=-7){
   for(let x=0;x<W;x+=3){
     const y=y0+r(wave(x));
     box(x,y,3,8+y0-y,surface);
     box(x,y,3,2,mix(p[1],ice,.48+.4*sin(x*.05+t)));
     if(sin(x*.076-t*2+sin(x*.012+t))>.53)box(x,y+3,3,1.5,'#c7fcff88');
   }
 }
 // Shafts appear through the ripples. Shorter wavelengths move faster.
 const rayTop=max(-H*.17,y0+7);
 if(depth<3.6)for(let i=0;i<9;i++){
   const x0=W*(.02+i*.137)+sin(i*4.4+t*.33)*W*.023;
   const drift=.16+sin(t*.38+i)*.047;
   const strength=(1-smooth((depth-1)/2.6))*(.033+.042*inside)*(.67+.33*sin(t*1.1+i*3.1));
   for(let a=0;a<39;a++){
     const l=H*.72/39,q=a/39,span=W*(.012+.012*(i%3)+q*.054);
     const xx=x0-W*q*drift,yy=rayTop+a*l;
     const c=alpha('#acf4ff',strength*(1-q)*(1-q));
     box(xx,yy,span,l,c);
     if(i%2===0)box(xx+span+W*.007,yy,span*.19,l,c)
   }
 }
 if(y0> -H*.17){
   const shimmer=theme===2?'#bce3ff':theme===1?'#ffcd96':'#fffbc1';
   for(let i=0;i<110;i++){
     const [a,b,c,d]=dust[i],u=W*(sunX+(b-.5)*(.08+a*.26))+sin(t*.8+d*33)*6;
     const glow=.5+.5*cos(t*(1.55+d)+44*c);
     const yy=y0+8+a*a*H*.163+sin(t*1.8+i)*2;
     box(u,yy,unit*(1+7*c)*(.32+glow),max(1,unit*.62),alpha(shimmer,(1-.9*a)*(.08+glow*.58)));
     if(glow>.88&&c>.72)box(u+unit,yy-unit,unit*.62,unit*2.7,alpha(shimmer,(glow-.88)*4))
   }
   for(let i=0;i<68;i++){
     const [a,b,c,d]=dust[i],xx=a*W+11*sin(t*.58+d*7),yy=y0+8+b*b*H*.082+sin(t*1.67+i)*2;
     box(xx,yy,unit*(1+c*10),unit*.63,alpha('#adfaff',(.065+.054*cos(i+t*2.3))*(1-b)))
   }
   for(let i=0;i<17;i++){
     const z=i/17,dx=sin(t*2.12+i*1.82)*(1.2+3*z);
     box(boatX+dx-boatK*(11-z*7),y0+7+i*2.4,boatK*(21-14*z),1.46,alpha('#061c39',.36*(1-z)*(.4+.6*smooth((secondary-y0-78)/38))));
   }
   for(let i=0;i<24;i++){
     const q=wrap(i/24+t*.37,1),xx=boatX-boatK*(10+q*29);
     const yy=y0+wave(xx)+2+q*(i%4)*3;
     box(xx,yy,boatK*(2.3-q),max(1,boatK*.39),alpha('#d8fcff',.85*(1-q)))
   }
 }

 // Draw the marks inside the water, behind shoals, particles and reefs.
 if(reveal)layer(reveal,0,()=>{
   const left=mob?14:pad+18,right=W-pad-(mob?104:120);
   const size=mob?10:12,step=mob?7:9;
   for(const [i,level] of drop.levels.entries()){
     const mark=drop.from+level.metres;
     const yy=r(waterY(mark));
     if(yy<max(102,L+12)||yy>H+size+4)continue;
     const arrived=i===drop.tier&&s.metres>=mark;
     const passed=s.metres>mark;
     const c=tones[i],light=arrived?1:passed?.43:.82;
     const weight=light*smooth((yy-max(102,L+12))/50);
     const pulse=arrived?1-smooth((u-.66)/.09):0;
     const edge=mob?22:54;
     for(let j=left-edge;j<right;j+=10){
       const fade=weight*smooth((j-left+edge)/edge)*smooth((right-j)/edge);
       const width=arrived?10:6;
       if(arrived)box(j,yy-3,width,7,alpha(c,fade*(.08+.16*pulse)));
       box(j,yy,width,arrived?2:1,alpha(c,fade*(arrived?.96:.77)));
     }
     const title=level.name.toUpperCase(),labelY=yy-size-2;
     const labelX=max(left,r(W*.14));
     text(title,labelX+1,labelY+2,size,step,alpha(dark,.88*weight),'left');
     text(title,labelX,labelY,size,step,alpha(c,weight),'left');
   }
 });
 // Fish travel in shoals. Position is a function of elapsed time and camera depth.
 for(let j=0;j<5;j++){
   const dir=j%2===0?1:-1,speed=11+j*3.3;
   const lead=wrap([.26,.67,.91,.08,.51][j]*(W+300)+speed*t,W+300)-150;
   for(let i=0;i<(mob?5:9);i++){
     const [a,b,c,e]=dust[j*9+i],k=unit*(.43+.58*e);
     const xx=(dir===1?lead:W-lead)-dir*(a*96+i*6)+sin(t*.93+i)*6;
     const yy=wrap(H*(.63+j*.184)-scroll/.81*(.24+j*.075)+37*b+cos(t*.8+i)*3,H+40)-20;
     if(yy<L+9||xx<-24||xx>W+24)continue;
     const col=alpha('#01091c',(.26+c*.36)*smooth((yy-L-9)/22));
     const flick=.56+abs(sin(t*(4.7+c*2)+i))*.64;
     box(xx-k*2,yy,4*k,k*2,col);box(xx-k,yy-k,2*k,k,col);
     box(xx+(dir<0?2:-3)*k,yy,k,k,col);
     box(xx+(dir<0?3:-3-flick)*k,yy-k,flick*k,k*3,col);
     if(depth>1.3)box(xx+dir*k,yy,1,1,alpha(ice,min(.6,(depth-1.3)*.65)))
   }
 }
 function bubble(x,y,size,a){
   const c=alpha('#a5eaff',a),edge=max(1,size*.19);
   box(x-size*.6,y-size,size*1.2,edge,c);box(x-size*.6,y+size-edge,size*1.2,edge,c);
   box(x-size,y-size*.6,edge,1.2*size,c);box(x+size-edge,y-size*.6,edge,1.2*size,c);
   box(x-size*.55,y-size*.56,edge*1.6,edge*1.38,alpha('#e4ffff',a*1.9))
 }
 dust.forEach(([a,b,c,e],i)=>{
   const isBubble=i<21&&c>.17;
   const travel=scroll*(.33+c*.76)/.81;
   const speed=isBubble?15+e*16:i%4===0?-3:2+3.1*e;
   const xx=W*a+sin(t*(isBubble?1.1:.51)+23*b)*(.45+c)*8;
   const yy=wrap(b*(H+24)-t*speed-travel,H+24)-12;
   const strength=smooth((yy-L-7)/40);
   if(!strength)return;
   if(isBubble)bubble(xx,yy,2+e*3.6,strength*(.13+.16*c));
   else box(xx,yy,1.2+e,1.2+e,alpha('#c6eaff',strength*(i%3===0?.31:.12)*(.76+sin(t*1.23+i)*.24)))
 });
 // A short trail of entrained air at the sides of the camera during the dive.
 if(s.progress>0&&s.progress<1&&!s.still){
   const q=s.progress;
   for(let i=0;i<38;i++){
     const [a,b,c,e]=dust[90+i];
     const x=W*(i%2?.04+.28*a:.96-.28*a)+sin(b*50+t*3)*8;
     const y=H*wrap(b-q*(.52+c),1);
     if(y>L+9)bubble(x,y,unit*(1+e*2.7),sin(q*Math.PI)*(.16+.48*e)*smooth((y-L-9)/30));
   }
 }

 // Multiple planes of rock, coral fans and kelp pass the camera at different speeds.
 // Nothing reaches into the middle of the play area.
 function reef(z,offset,near){
   const stride=r(near?unit*2:unit*3.2);
   const stone=near?'#030a1b':mix('#0c3851','#0a1531',deep);
   const accent=z===1?'#44afad':z===2?'#5878c9':z===3?'#7b58b2':'#4a6087';
   const high=z===5?1.9:z===1?1.15:1;
   const bank=(v,dir)=>{
     const shape=max(0,1-v/(mob?.25:.30));
     const tip=sin(v*41+z*7+dir)*.042+sin(v*97+dir)*.02+cos(v*192)*.01;
     return H+offset-r(H*((near?.018:.068)+shape*shape*high*((near?.19:.25)+tip)+.005*sin(v*71+z*2+dir)+.004*cos(v*31+dir+z)+.003*cos(v*132+dir)));
   };
   for(const dir of [-1,1]){
     const edge=dir<0?W:0;
     for(let j=0;j<W/2;j+=stride){
       const y=bank(j/W,dir),xx=edge+dir*j-(dir<0?stride:0);
       if(y>H)continue;
       const left=dir<0?max(r(W/2),xx):xx;
       const right=dir>0?min(r(W/2),xx+stride):xx+stride;
       box(left,y,right-left,H-y,stone);
       if(near&&j<W*.24&&sin(j*.37+z)>.44){
         box(xx,y,stride,unit,alpha(accent,.24));
         box(xx,y+unit,unit*1.6,unit,alpha(accent,.17));
       }
     }
     if(z===5&&near)continue;
     for(let i=0;i<9;i++){
       const [a,b,c]=dust[i+z*10+(dir===1?21:40)];
       const v=.008+a*(mob?.21:.256),xx=edge+dir*v*W,yy=bank(v,dir)+3*unit;
       const length=(near?H*.105:H*.068)*(.6+b*1.08)*(z===0?.75:1);
       if(yy-length>H)continue;
       const color=near?mix(stone,accent,z===0?.08:.18+.16*c):mix(stone,accent,.17);
       if(z>=3){
          const glow=.5+.4*cos(t*1.62+i);
          for(let n=0;n<3;n++){
            const l=length*(.23+.085*n),twig=xx+n*unit*2.7;
            box(twig,yy-l,unit*1.4,l,color);
            box(twig-unit*.55,yy-l,unit*2.5,unit*2.5,alpha(n===1?pink:ice,glow));
          }
       }else{
         const coral=z===1&&near&&i%3===0;
         const tint=coral?mix('#dc5474','#ffaf7a',b):color;
         for(let j=0;j<=16;j++){
           const p=j/16,drift=sin(t*.93+i+dir+p*2)*p*unit*2.25;
           const tx=xx+drift+dir*p*unit*2,ty=yy-p*length;
           const u=unit*(1.9-.94*p);
           box(tx,ty,u,length/16+1,tint);
           if(j>2&&j%3===0){
             const side=j%2?1:-1;
             for(let n=1;n<=(coral?6:3);n++){
               const dx=side*min(n,4)*unit;
               box(tx+dx,ty-n*unit,u*1.17,unit*1.3,coral&&n===6?'#ffcd95':tint);
             }
           }
         }
       }
     }
   }
 }
 const plane=floor(depth);
 for(const near of [false,true])for(const z of [plane,plane+1]){
   const gap=z-depth;
   const visibility=1-smooth(abs(gap));
   if(visibility<=0||z>5)continue;
   layer(visibility*(near?1:z===0?.32:.68),0,()=>reef(z,H*gap*(near?.60:.25),near));
 }
 const ruler=W-pad-10;
 if(!s.playing){
   box(ruler,L+5,1,H-L,'#8dc0ed26');
   for(let v=wrap(-depth*270,90)-90;v<H-L;v+=18){
     if(v<0)continue;
     const major=wrap(v+depth*270+.1,90)<.2;
     box(ruler-(major?12:5),L+5+v,major?12:5,1,'#a3d3ff2b')
   }
 }
 function image(i,cx,cy,k,flip=false){drawAnimal(i,cx,cy,k,flip,t,box)}

 // Keep both neighbouring groups in world space while the camera passes them.
 if(depth>0){
   const maxHeight=s.playing && s.quizY>0?s.quizY:H;
   for(const z of [plane-1,plane]){
     if(!biomes[z])continue;
     const gap=z+1-depth;
     const zoneOpacity=1-smooth((abs(gap)-.06)/.76);
     const here=s.playing&&s.metres>=thresholds[0]&&z===biomeAt(s.metres);
     const wasHere=s.drop&&z===biomeAt(s.drop.from);
     const visible=s.playing?(here?1:wasHere?1-smooth((s.progress-.22)/.46):0):zoneOpacity;
     if(!visible)continue;
     for(let i=0;i<2;i++){
       const n=z*2+i,phase=t*(n===1?.59:.83)+n*2.1;
       const drift=(n===7||n===6)?.28:1;
       const swim=(sin(phase*.6)*W*.034+cos(phase*1.42)*5)*drift;
       const band=s.playing?min(.61*H,maxHeight):H;
       const center=s.playing?max(band*(i?(mob?.75:.65):.455),i?218:164):H*(i?.49:.302);
       const arriving=s.drop&&thresholds[n]>s.drop.from;
       const motion=arriving?1-smooth((s.progress-.42)/.51):0;
       const slide=s.playing?(here?motion*.31:-smooth(s.progress)*.34):gap*.74;
       const yy=center+(cos(phase)*9+(n===3?sin(3.1*t+.93)*6:0))*drift+slide*H;
       const target='fish'+n;
       const k=min(clip(W/105,3.1,min(7.35,H/(s.playing?137:107))),band/65)*(1+.088*heat(target));
       // Leave room for the zone labels, including the widest moving sprite.
       const rightLimit=ruler-(mob?84:104)-k*(sprites[n].width/2+1);
       const xx=s.playing&&i
         ?min(W*.716,rightLimit-W*.017-3)+swim*.5
         :W*(s.playing?.269:i?.65:.314)+swim;
       const known=thresholds[n]<=s.best;
       if(s.playing&&thresholds[n]>s.metres)continue;
       const tag=animals[n][0];
       layer(visible*(1-motion),0,()=>{
         if(n===3||n===4||n===8){
           const hue=n===4?ice:animals[n][2];
           for(let j=5;j>0;j--){
             const rad=k*(5+j*2);
             const glow=alpha(hue,.017+.008*sin(t*2.1));
             for(let v=-6;v<=6;v++){
               const half=rad*sqrt(1-v*v/43);
               box(xx-half,yy+(v-.5)*rad*.1,half*2,rad*.1,glow)
             }
           }
         }
         if([0,1,2,4,8].includes(n)&&!s.still){
           for(let j=0;j<3;j++){
             const u=wrap(t*.29+n*.43+j*.085,1);
             if(u>.65)continue;
             const x=xx+(i?-1:1)*k*(11+u*5)+sin(u*14)*3;
             bubble(x,yy-u*k*19,k*(.36+j*.12),sin(u/.65*Math.PI)*.44)
           }
         }
         if(!known){
           drawAnimal(n,xx,yy,k,!i,t,(x,y,w,h)=>box(x,y,w,h,'#101d34'));
           text('?',xx,yy,14,12,slate);
         }else image(n,xx,yy,k,!i);
         if(s.playing||!known)return;
         layer(1-smooth((abs(gap)-.035)/.19),0,()=>text(tag,xx,yy+9*k+12,10.5,min(7.4,max(65,min(xx,W-xx)*2-12)/tag.length),hover===target?pink:white));
       });
       if(known&&z===zone&&visible>.65&&!s.drop)hit(target,tag,xx-k*12.7,yy-k*8,k*25.4,k*18+24);
     }
   }
 }

 // Tackle stays in screen space while the sea floor travels behind the line.
 // Follow the same wave and roll samples as the hull, even on a narrow screen.
 function segment(ax,ay,bx,by,width,color,bend=0){
   const steps=max(1,ceil(max(abs(bx-ax),abs(by-ay),abs(bend)*3)/max(width*.55,1)));
   for(let j=0;j<=steps;j++){
     const v=j/steps;
     box(ax+(bx-ax)*v-width/2,ay+(by-ay)*v+4*v*(1-v)*bend-width/2,width,width,color)
   }
 }
 const cast=s.playing?s.cast:0;
 const stroke=clip(boatK*.68,2.1,4);
 const pivotX=boatX+boatK*9;
 const pivotY=y0+(wave(boatX-boatK*10)+wave(boatX+boatK*10))*.5+
    clip((wave(boatX+boatK*10)-wave(boatX-boatK*10))*.45,-boatK*.594,boatK*.594)+sin(t*2.12)*.6-boatK*5;
 const windup=sin(Math.PI*clip(cast/.38,0,1));
 const angle=.76+windup*.98-.29*smooth((cast-.21)/.2);
 const length=min(boatK*22,W*.136);
 const tipX=pivotX+cos(angle)*length,tipY=pivotY-sin(angle)*length+sin(t*1.52)*1.6;
 const bow=-length*(.08+.045*windup+.014*sin(t*1.52));
 if(y0>=-7){
   segment(pivotX,pivotY,tipX,tipY,stroke,'#102138',bow);
   for(const v of [.16,.43,.72,1]){
     const rx=pivotX+(tipX-pivotX)*v,ry=pivotY+(tipY-pivotY)*v+bow*4*v*(1-v);
     box(rx-stroke,ry-stroke,stroke*2,stroke*2,'#0d2038');
     box(rx-stroke*.65,ry-stroke*.65,stroke*1.3,stroke*1.3,v===1?colors[flag]:'#ecbc6c')
   }
   box(pivotX-stroke*2,pivotY-stroke*2,stroke*4,stroke*3,'#d98952');
   box(pivotX-stroke,pivotY-stroke,stroke*2,stroke*2,dark)
 }
 if(interactive)s.toy=[boatX,y0,boatK*12];
 if(s.playing){
   if(result)layer(result,0,()=>{
     box(0,0,W,H,'#020a1a99');
     const bloom=g.createRadialGradient(W/2,H*.36,0,W/2,H*.36,min(W*.66,H*.49));
     bloom.addColorStop(0,alpha(s.result.tone,.16));
     bloom.addColorStop(1,alpha(s.result.tone,0));
     g.save();g.fillStyle=bloom;g.fillRect(0,0,W,H);g.restore()
   });
   const aim=W*.5+sin(t*.93)*min(10,W*.014);
   const baitY=waterY(s.metres);
   const flight=clip((cast-.28)/.46,0,1),settle=smooth((cast-.74)/.26);
   const xx=tipX+(aim-tipX)*flight;
   const water=y0+wave(xx);
   const hookY=tipY+(water-tipY)*flight-4*flight*(1-flight)*min(H*.14,120)+
      (baitY-water)*settle+
      sin(t*2.22)*3.1*settle*(1-reveal);
   // A slack parabola in the air straightens into a drifting underwater line.
   const k=clip(W/435,1.9,3.8);
   const lineX=tipX+(xx-tipX)*smooth(clip((10-y0)/100,0,1));
   const lineY=max(-4,tipY);
   const slack=(1-settle)*length*.095;
   const rope=theme===0&&hookY<=water?'#334860':'#c3eeffb8';
   if(hookY>lineY){
     const dy=hookY-lineY;
     for(let j=0;j<=ceil(dy);j++){
       const v=j/dy;
       const bend=sin(v*Math.PI)*(sin(t*1.36+v*3)*3.5+slack);
       const y=lineY+j;
       const fx=lineX+(xx-lineX)*v+bend;
       box(fx,y,mob?1:2,1,y<water&&theme===0?'#384d5f':rope)
     }
   }else segment(tipX,tipY,xx,hookY,1.5,'#233c56',slack);
   if(cast>.72&&cast<1){
     const q=(cast-.72)/.28;
     for(let j=0;j<14;j++){
       const a=dust[j][0]*2-1;
       box(xx+a*q*61,water-4*q*(1-q)*(12+dust[j][1]*28),3,4,alpha(white,1-q))
     }
     box(xx-34*q,water,68*q,2,alpha(white,1-q))
   }
   // Weighted, striped float with a brass hook and a small luminous bait.
   const hue=caught?tones[drop.tier]:'#ff735e';
   const cx=r(xx),cy=r(hookY);
   if(interactive)s.toy=[cx,cy,k*12];
   if(settle)for(let i=6;i>0;i--){
      const radius=k*(3+i*1.18);
      for(let j=-6;j<=6;j++){
        const span=radius*sqrt(1-j*j/42);
        box(cx-span,cy+j*radius/6,span*2,radius/6+1,alpha(caught?hue:ice,.023+.011*sin(t*2.6)))
      }
   }
   const lure=(x,y,w,h,c)=>box(cx+x*k,cy+y*k,w*k,h*k,c);
   lure(-1,-6,2,3,dark);lure(-.5,-5.7,1,1.4,white);
   lure(-2,-4,4,9,dark);lure(-3,-3,6,6,dark);lure(-4,-2,8,4,dark);
   lure(-1,-3,2,7,hue);lure(-2,-2,4,5,hue);lure(-3,-1,6,3,hue);
   lure(-3,-.6,6,1.6,'#fff1c8');lure(-2,-2,1,1,'#ffffff');
   lure(0,4,1,4,'#ffca65');lure(1,8,3,1,'#ffe491');lure(4,5,1,3,'#ffe491');lure(3,6,1,1,'#ffe491');
   lure(3,4,2,2,'#ff927a');lure(4,4,2,1,'#ffd3ab');
   if(result)layer(result,0,showResult);
   if(reveal)for(let j=0;j<9;j++){
      const q=wrap(u*2+j*.144,1);
      const bx=cx+(j%2?1:-1)*k*(3+q*7+sin(t*5+j));
      bubble(bx,cy-q*65,k*(.5+q*.5),.64*(1-q)*reveal)
   }
 }

 function tool(key,name,u,v,on=key){
   let active=hover===key;
   box(u-2,v-2,38,30,mix('#0b172b',ice,heat(key)));
   box(u,v,34,26,active?'#101e35':'#394d63');
   let icon=icons[on];
   icon.forEach((row,i)=>{for(let j=0;j<9;j++)if(row&(256>>j))box(u+8+j*2,v+4+2*i,2,2,active?ice:'#b0c7e1')});
   hit(key,name,u-5,v-8,44,42)
 }
 function big(key,name,x,y,w,h,top=false){
   const active=hover===key;
   if(!top)for(let a=1;a<6;a++)box(x-a*3,y-a*3,w+a*6,h+a*6,'#80e5ff04');
   box(x-6,y-2,w+12,h+15,'#14223a');
   box(x-6,y-6,w+12,h+12,mix(ice,pink,heat(key)));
   box(x-3,y-3,w+6,h+6,dark);box(x,y,w,h,mix(panel,'#1c3556',heat(key)));
   box(x,y,w,2,'#ffffff0d');box(x,y+h-2,w,2,'#0000001c');
   hit(key,name,x-6,y-6,w+12,h+12)
 }
 function tab(key,title,u,v,w){
   box(u,v,w,32,mix('#263954',ice,heat(key)));box(u+1,v+1,w-2,30,'#0b172b');
   text(title,u+w/2,v+16,9.5,min(7.5,(w-9)/title.length),hover===key?ice:slate);
   hit(key,title,u,v-3,w,38)
 }
 function arrow(x,y,dir,c){
   for(let j=0;j<8;j++)box(x-8+j,y+(j*2-7)*dir,16-j*2,2,c)
 }
 tool('menu',ui.menu,pad+1,17);
 const toolY=mob?70:84;
 tool('audio',sound?ui.mute:ui.unmute,W-pad-35,toolY,sound?'audio':'mute');
 tool('tune',ui.tune,W-pad-35,toolY+42);
 tool('style',ui.appearance,W-pad-35,toolY+84);
 const home=s.playing?1-smooth(s.cast/.18):1-smooth(depth/.42);
 interactive=zone<0&&!s.playing;
 layer(home,(1-home)*-52,()=>{
   const mid=W/2,sz=min(71,W*.098,H*.097),titleY=mob?horizon*.356:max(78,horizon*.406);
   const adv=sz*.783;
   const title=(dx,dy,col)=>text('TIDELINE',mid+dx,titleY+dy,sz,adv,col,'center',sz*.059);
   title(mob?-3:-4,3,'#ff6090');title(mob?3:4,-3,'#4de3ff');title(0,0,'#f1f7ff');
   let sub=titleY+sz*.76+(mob?24:30),caption=sub+(mob?38:44);
   const subSize=clip(W*.032,12,16),subStep=min(19.2,W*.045,(W-96)/ui.subtitle.length);
   text(ui.subtitle.toUpperCase(),mid,sub+2,subSize,subStep,theme?'#213a65':'#4782a0');
   text(ui.subtitle.toUpperCase(),mid,sub,subSize,subStep,theme?ice:'#58d5ec');
   const bodyCol=theme===2?'#f8efff':theme===1?'#402854':'#334f74';
   text(dailyDive()?.result?untilNext():ui.caption,mid,caption,mob?11:12,mob?8.3:10.2,bodyCol);
   const howY=secondary-(short&&!mob?39:62),privacyY=secondary-(short&&!mob?39:34);
   const left=short&&!mob?x+132:x,displayX=left+ui.privacy.length*6.6+20;
   text('▸ '+ui.help.toUpperCase(),x,howY,10,7.6,hover==='help'?ice:'#c0d5ed','left');
   hit('help',ui.help,x-4,howY-14,130,28);
   text(ui.privacy,left,privacyY,10,6.6,hover==='privacy'?ice:'#b7cde4','left');
   box(left,privacyY+7,ui.privacy.length*6.6,1,'#b7cde4');
   hit('privacy',ui.privacy,left-3,privacyY-12,ui.privacy.length*6.6+9,24);
   text(ui.display,displayX,privacyY,10,6.6,hover==='tune2'?ice:'#b7cde4','left');
   hit('tune2',ui.display,displayX-5,privacyY-12,ui.display.length*6.6+10,24);
   big('guide',ui.guide,x,secondary,guide,ht,true);
   const ct=secondary+ht/2;
   image(0,x+27,ct+sin(t*1.7)*1.8,1.45+heat('guide')*.12);
   text(ui.guide.toUpperCase(),x+53,ct,mob?14:16,min(15.1,(guide-169)/ui.guide.length),hover==='guide'?ice:white,'left');
   box(x+guide-54-ui.found.length*6.7,ct-2,5,5,ice);
   text(thresholds.filter(d=>s.best>=d).length+'/10 '+ui.found,x+guide-9,ct,9,6.7,'#b2c7df','right');
   box(x+10,secondary-17,149,21,dark);box(x+13,secondary-14,143,15,ice);
   text(ui.atlas.toUpperCase(),x+84,secondary-6.5,8,7,'#0c2940');
   big('start',startLabel(),x,primary,width,ht);
   const yy=primary+ht/2,label=startLabel().toUpperCase(),step=min((width-92)/label.length,15),col=hover==='start'?ice:white;
   text(label,mid,yy,mob?14:16,step,col);
   const drift=sin(t*3.1)*(2.1+heat('start')*1.8),offset=step*label.length/2+26;
   arrow(mid-offset,yy+drift,1,col);arrow(mid+offset,yy+drift,1,col);
   let sizes=mob?[.30,.35,.35].map(n=>floor((width-16)*n)):[99,117,112],u=mob?x:x+width-348;
   text(ui.dive.toUpperCase()+' #'+String(s.count+1).padStart(3,'0'),x,bottom-(mob?49:16),9,7.4,slate,'left');
   [ui.log.toUpperCase()+' ⟲',ui.zones.toUpperCase(),ui.float.toUpperCase()].forEach((a,i)=>{tab(['log','zones','float'][i],a,u,bottom-32,sizes[i]);u+=sizes[i]+(mob?8:10)});
 });
 interactive=zone>=0;
 const display=clip(r(depth)-1,0,4);
 const inWater=s.playing?smooth(s.cast/.38):smooth((depth-.45)/.45);
 layer(inWater,0,()=>{
   if(s.playing){
     // Five answers across the top. Only settled catches receive a color.
     const cell=mob?15:18,pitch=cell+6;
     const mid=mob?32:35;
     for(let i=0;i<5;i++){
       const cx=r(W/2)+(i-2)*pitch;
       const mark=s.marks[i],now=i===s.round-1&&!mark;
       const size=now?cell+4:cell;
       const x=cx-floor(size/2),y=mid-floor(size/2);
       if(now)box(x-4,y-4,size+8,size+8,alpha(pink,.24+.09*sin(t*4)));
       box(x-2,y-2,size+4,size+4,dark);
       box(x,y,size,size,mark||(now?pink:'#506f8d'));
       box(x+2,y+2,size-4,size-4,mark||'#0d1d32');
       if(now)box(cx-3,mid-3,6,6,pink);
       if(mark)box(x+1,y+size-3,size-2,2,'#06142847');
       if(mark===miss)for(let j=-2;j<=2;j++){
          box(cx+j*2-1,mid+j*2-1,2,2,dark);
          box(cx+j*2-1,mid-j*2-1,2,2,dark)
       }
     }
     const meters=r(s.metres)+' m';
     const digits=mob?11.8:15.2;
     const bx=pad+1,by=mob?69:82;
     box(bx,by,meters.length*digits+18,35,'#08172cdd');
     box(bx,by,3,35,colors[flag]);
     text(meters,bx+11,by+18,mob?14:18,digits,white,'left');
     // Keep the side gauge clear of the centered title on narrow screens.
     layer(1-result*(W<760?1:.57),0,()=>{
       const rail=ruler-8;
       const top=toolY+135;
       // Keep the gauge still as long prompts wrap and error messages appear.
       const bottom=min(H*.71,H-(mob?244:260));
       const band=max(29,(bottom-top)/biomes.length);
       const here=biomeAt(s.metres);
       const pointer=r(top+band*depthToOceanZonePosition(s.metres));
       box(rail-4,top-4,11,band*biomes.length+8,'#051225de');
       for(let i=0;i<biomes.length;i++){
         const y=r(top+i*band),cy=r(y+band*.5);
         const active=i===here,color=waterColors[i];
         box(rail-1,y,5,band-2,alpha(color,active?1:.53));
         for(let n=1;n<4;n++)box(rail-5,y+n*band/4,3,1,'#a2cde682');
         box(rail-9,y,9,1,alpha(color,.88));
         const name=biomes[i][0].toUpperCase(),step=mob?6.4:8;
         const sx=rail-13-name.length*step;
         if(active)box(sx-4,cy-10,rail-sx-5,20,'#08172cdd');
         text(name,rail-13,cy+1,mob?8:10,step,alpha(dark,.86),'right');
         text(name,rail-13,cy,mob?8:10,step,active?color:'#a9c2de','right')
       }
       box(rail-9,pointer-1,16,3,dark);
       box(rail-9,pointer,16,1,white);
       for(let n=0;n<6;n++){
         box(rail+5+n*2,pointer-n-2,2,n*2+5,dark);
         box(rail+5+n*2,pointer-n,2,n*2+1,white)
       }
     });
     return
   }
   let m=0,steps=[0,...biomes.map(q=>q[1])],idx=clip(floor(depth),0,4);
   m=r(steps[idx]+(steps[idx+1]-steps[idx])*(depth-idx));
   text(m+' m',pad+3,108,mob?18:24,mob?15:19,white,'left');
   for(let i=0;i<5;i++){
     const a=display===i,cy=H*.33+H*.077*i;
     box(ruler-4,cy-4,9,9,a?pink:'#6486a8');
     text(String(i+1),ruler-15,cy,9,7.5,a?white:'#84a6c4','right');
     hit('go'+i,biomes[i][0],ruler-33,cy-20,44,40)
   }
   const marker=H*(.33+.077*clip(depth-1,0,4));
   box(ruler-6,marker-1,13,3,pink);
   const distance=abs(depth-display-1);
   const endpoint=display===zone||s.progress<.24;
   layer(endpoint?1-smooth(distance/.145):0,(display+1-depth)*H*.19,()=>{
     const cy=H*.74;
     if(s.best>=thresholds[display*2])text(biomes[display][0].toUpperCase(),W/2,cy,mob?20:26,mob?18:23,white);
   });
   arrow(W/2,H-60+sin(t*3.1)*3,zone===4?-1:1,slate)
 });
 return hits
}
const root=document.getElementById('tideline-atlas');
const $=q=>root.querySelector(q);
const screen=$('.ocean'),ctx=screen.getContext('2d',{alpha:false}),controls=$('.controls'),veil=$('.veil'),sheet=$('.panel');
const S={warmth:{},best:readBest(),marks:[],round:1,metres:0,target:0,cast:0,drop:null,result:null,zone:-1,depth:0,flag:0,theme:0,hover:'',sound:true,still:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false,scan:true,auto:false,count:0,logs:[]};
let timer=0,w=0,h=0,focusTarget='',last=0,begin=0,oldDepth=0,travelTime=0,nextChange=0,menu='',returnKey='',audioContext,frameId=0,clock=0,active=true;
// Short synthesized effects. Track the sources so mute also cancels delayed splashes.
const voices=new Set();
let noise;
function silence(){
  for(const node of voices)node.stop();
  voices.clear();
}
function effect(event,tier=0){
  if(!S.sound||document.hidden)return;
  try{
    const c=audioContext??(audioContext=new (window.AudioContext||window.webkitAudioContext)());
    if(c.state==='suspended')c.resume().catch(()=>{});
    const now=c.currentTime;
    function pulse(type,from,to,volume,duration,delay=0,attack=.005){
      const start=now+delay,end=start+duration;
      const envelope=c.createGain();
      let source,voice;
      if(type==='water'||type==='rush'){
        if(!noise){
          noise=c.createBuffer(1,c.sampleRate,c.sampleRate);
          const samples=noise.getChannelData(0);
          for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
        }
        source=c.createBufferSource();source.buffer=noise;source.loop=true;
        voice=c.createBiquadFilter();voice.type=type==='water'?'bandpass':'lowpass';voice.Q.value=.74;
        source.connect(voice);
      }else{
        voice=source=c.createOscillator();voice.type=type;
      }
      voice.frequency.setValueAtTime(from,start);
      voice.frequency.exponentialRampToValueAtTime(to,end);
      envelope.gain.setValueAtTime(0,start);
      envelope.gain.linearRampToValueAtTime(volume,start+attack);
      envelope.gain.exponentialRampToValueAtTime(.0001,end);
      voice.connect(envelope);envelope.connect(c.destination);
      voices.add(source);
      source.onended=()=>{voices.delete(source);envelope.disconnect()};
      source.start(start);source.stop(end+.01);
    }
    const pop=(freq,delay=0,volume=.05)=>pulse('sine',freq,freq*2.7,volume,.126,delay);
    const bell=(freq,volume,duration,delay=0)=>pulse('triangle',freq,freq,volume,duration,delay);
    switch(event){
      // A dive begins, and so does the way down to each following question.
      case 'begin':
        pulse('rush',1900,260,.11,1.1);
        pulse('sine',104,46,.24,1.2);
        bell(880,.085,.5);bell(587,.085,.75,.22);
        break;
      case 'splash':
        pulse('water',2900,160,.25,.54,0,.023);
        pulse('sine',230,64,.082,.28);
        pop(390,.065);pop(525,.12,.038);pop(315,.22,.022);
        break;
      case 'submit':pulse('sine',1240,1240,.12,.16,0,.003);break;
      case 'wrong':
        pulse('rush',430,400,.15,.22);
        pulse('sine',160,66,.16,.36);
        break;
      case 'sink':
        pulse('sine',1240,1240,.07,.7,0,.01);
        pulse('rush',1500,190,.12,1.3);
        pulse('sine',320,64,.075,1.3);
        break;
      case 'cross':pulse('triangle',830,1660,.09,.07);break;
      case 'land':
        if(tier===5){
          pulse('sine',62,41,.25,1.2);
          [880,1109,1319,1760].forEach((freq,i)=>bell(freq,.105,.7,i*.13));
          pulse('water',1900,1700,.04,1.4,.3);
        }else if(tier>1){
          pulse('sine',84,46,.28,.6);
          pulse('rush',950,210,.13,.7,.02);
          bell(587,.065,.4,.15);
        }else{
          pulse('sine',150,72,.2,.25);
          pulse('rush',540,500,.075,.14);
        }
        break;
      case 'timeout':
        pulse('sine',210,50,.18,.7);
        pulse('rush',420,380,.1,.5,.05);
        break;
      case 'tick':
        pulse('sine',920,920,.12,.07);
        pulse('sine',920,920,.045,.05,.12);
        break;
      case 'surface':
        pulse('rush',320,3100,.12,1.6);
        pulse('sine',84,620,.06,1.5);
        break;
      case 'blub':{
        const pitch=.85+Math.random()*.45;
        pulse('sine',270*pitch,740*pitch,.16,.13);
        pulse('water',1150,1150,.05,.05);
        break;
      }
      // Ocean Tour moves down by one zone.
      case 'glide':
        pulse('water',880,105,.17,.77,0,.11);
        pop(275);pop(424,.076,.036);
        break;
      case 'tap':pulse('triangle',580,880,.033,.116);break;
    }
  }catch{ /* Sound is optional on devices without Web Audio. */ }
}
const moveLabel=key=>key==='start'?startLabel():ui[key]||key;
const languageButton=$('#language');
function applyLanguage(code){
  language=code;ui=locales[code];
  document.documentElement.lang=code;
  document.title='Tideline · '+ui.subtitle;
  document.querySelector('meta[name=description]').content=ui.description;
  languageButton.textContent=ui.flag;
  languageButton.title=ui.language+' · '+ui.native;
  languageButton.setAttribute('aria-label',languageButton.title);
  screen.setAttribute('aria-label',ui.surface);
  quiz.setAttribute('aria-label',ui.subtitle);
  field.placeholder=ui.answer;
  $('.send').setAttribute('aria-label',ui.submit);
  $('#clock').setAttribute('aria-label',ui.time);
  ui.biomes.forEach(([name,description],i)=>{biomes[i][0]=name;biomes[i][2]=description});
  ui.animals.forEach(([name,description],i)=>{animals[i][0]=name;animals[i][1]=description});
}
const quiz=$('.quiz'),field=$('#guess'),form=$('#guessForm'),advance=$('#advance'),message=$('#message');
function setFlag(index){
  S.flag=index;
  quiz.style.setProperty('--flag',colors[index]);
}
setFlag(S.flag);
applyLanguage(language);
let guideArt=[],lastArt=0;
function appear(el,frames,duration,delay=0){
  if(S.still||!el?.animate)return;
  el.getAnimations().forEach(a=>a.cancel());
  el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.72,.24,1)'})
}
function revealQuiz(){
  appear(quiz,[{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],150)
}
function measureQuiz(){
  if(S.drop)return;
  const y=quiz.hidden?0:quiz.offsetTop;
  S.quizTarget=y;
  if(y&&(!S.quizY||S.still))S.quizY=y;
  requestDraw()
}
if(window.ResizeObserver)new ResizeObserver(measureQuiz).observe(quiz);

let run=null, busy=false, gameEpoch=0, nextTopic='architects', recent=null;
const clockLabel=$('#clock'),remaining=$('#remaining'),bar=$('#timebar'),gauge=$('#timebar div');
const catchStatus=$('#catch');
let countdownTask=0,arrivalTask=0,deadline=0;
let serverEnd=0;
function clearClock(){
  clearTimeout(countdownTask);clearTimeout(arrivalTask);
  deadline=serverEnd=0;
  S.result=null;
  catchStatus.textContent='';
  clockLabel.hidden=bar.hidden=true;
  delete quiz.dataset.clock;
}
function displayTime(ms){
  const sec=ceil(ms/1000);
  const label='00:'+String(sec).padStart(2,'0');
  if(remaining.textContent!==label){
    if(sec>0&&sec<=3)effect('tick');
    remaining.textContent=label;
  }
  const phase=sec<=5?'urgent':sec<=10?'low':'normal';
  if(quiz.dataset.clock!==phase)quiz.dataset.clock=phase;
  gauge.style.transform='scaleX('+clip((S.still?sec*1000:ms)/15000,0,1)+')';
}
function setAdvance(label){
  advance.hidden=false;
  advance.textContent=label;
}
function timeUp(){
  deadline=0;
  S.marks[run.round-1]=miss;
  quiz.hidden=form.hidden=true;
  note('');
  S.result=roundResult();
  requestDraw();
}
function tickClock(){
  clearTimeout(countdownTask);
  if(!deadline||!run||!S.playing)return;
  const ms=max(0,deadline-Date.now());
  displayTime(ms);
  if(!ms){
    if(!busy)timeUp();
    return;
  }
  countdownTask=setTimeout(tickClock,S.still?(ms%1000||1000):min(80,ms));
}
function syncClock(latency){
  clearTimeout(countdownTask);
  if(run.answer){
    deadline=0;
    clockLabel.hidden=bar.hidden=true;
    return;
  }
  clockLabel.hidden=bar.hidden=false;
  serverEnd=performance.now()+run.remainingMs;
  const estimate=Date.now()+max(0,run.remainingMs-latency);
  deadline=deadline?min(deadline,estimate):estimate;
  tickClock();
}
// Start the two-second reveal on the first visible frame after the camera settles.
// The server keeps the next question unopened throughout the reveal.
function revealResult(result,now){
  if(document.hidden||menu)return;
  if(result.revealAt==null){
    result.revealAt=now;
    travelTime=0;
    catchStatus.textContent=[result.title,result.name,'+'+format(result.metres)].filter(Boolean).join(' · ');
    screen.setAttribute('aria-label',biomes[S.zone][0]+' · '+format(S.metres));
    effect(result.name?'land':'timeout',result.tier);
    onArrival()
  }
  result.elapsed=now-result.revealAt;
}
// Suspend only the intermission while away. Active questions keep their deadline.
function onArrival(){
  clearTimeout(arrivalTask);
  if(!S.playing||!run)return;
  const result=S.result;
  if(menu||document.hidden){
    if(result?.revealAt!=null)result.pausedAt??=performance.now();
    return;
  }
  const action=run.waiting?'ready':'next';
  let at;
  if(run.waiting)at=begin+(S.still?0:travelTime);
  else{
    if(result?.revealAt==null)return;
    if(result.pausedAt!=null){
      result.revealAt+=performance.now()-result.pausedAt;
      result.pausedAt=null;
    }
    at=result.dismissed?performance.now():result.revealAt+revealDuration;
    // A latency estimate may put the local clock slightly ahead of the server.
    if(!run.answer)at=max(at,serverEnd);
  }
  arrivalTask=setTimeout(()=>{
    if(!S.playing||!run||menu||document.hidden)return;
    send(action);
  },max(0,ceil(at-performance.now())));
}
document.addEventListener('visibilitychange',()=>{
  onArrival();
  if(document.hidden)silence();
  else{tickClock();requestDraw()}
});
function leaveQuiz(){
  clearClock();quiz.removeAttribute('aria-busy');
  gameEpoch++;silence();
  S.playing=false;S.drop=null;S.casting=false;S.cast=0;
  quiz.hidden=true;quiz.inert=false;
  busy=false;run=null;field.value='';
}
function note(value,status=''){
  message.textContent=value;
  message.dataset.result=status;
}
function startDrop(data){
  const {tier,metres}=data.answer;
  form.hidden=advance.hidden=true;
  note('');
  S.logs[0].metres=data.depth;
  S.logs[0].deep=biomeAt(data.depth);
  record(data.depth);
  S.casting=false;S.cast=1;
  S.result=roundResult(data.answer,data.levels);
  S.drop={tier,levels:data.levels,from:data.depth-metres,to:data.depth,crossed:0};
  S.zone=biomeAt(data.depth);
  oldDepth=S.target;S.target=seaCamera(data.depth);
  begin=performance.now();travelTime=S.still?0:dropDuration(metres);
  screen.setAttribute('aria-label',ui.sink);
  effect('sink');requestDraw()
}
function paintQuiz(data){
  $('#question').textContent=data.question;
  if(data.answer){
    if(!S.drop)startDrop(data);
    else onArrival();
    return
  }
  form.hidden=false;
  advance.hidden=true;
  note('');
  if(data.status==='unknown')effect('wrong');
  if(!menu&&data.remainingMs>0){
    field.focus({preventScroll:true});
    if(data.status==='unknown')field.select()
  }
}
function startDive(){
  const result=dailyDive()?.result;
  if(!result)return beginGame();
  S.priorBest=today.best;recent={...result,at:performance.now()};
  show('results')
}
// Pick up where the server is, without repeating the cast.
function resumeDive(data){
  const metres=data.depth-(data.answer?.metres??0);
  S.metres=S.logs[0].metres=metres;S.zone=biomeAt(metres);
  S.depth=S.target=oldDepth=seaCamera(metres);
  S.casting=false;S.cast=1;begin=performance.now();travelTime=0;
  if(!data.waiting&&!data.answer)revealQuiz()
}
function beginGame(){
  leaveQuiz();closeSheet(false);
  S.playing=true;S.auto=false;S.casting=true;S.cast=0;
  S.round=1;S.marks=[];S.metres=0;S.priorBest=dailyDive()?.best??S.best;
  S.zone=0;oldDepth=0;S.depth=0;S.target=seaCamera(0);
  begin=performance.now();travelTime=S.still?0:1550;
  S.count++;S.logs.unshift({id:S.count,deep:0,metres:0});S.logs.length=min(S.logs.length,6);
  S.hover='';focusTarget='';S.quizY=0;S.quizTarget=0;
  screen.setAttribute('aria-label',ui.cast);
  form.hidden=advance.hidden=true;
  note('');effect('begin');requestDraw();send('start');
}
async function send(action){
  if(busy||!S.playing)return;
  if(action==='answer'&&(run?.answer||!deadline||Date.now()>=deadline)){tickClock();return}
  busy=true;
  if(action==='answer')effect('submit');
  const epoch=gameEpoch;
  const unfinished=action==='start'&&dailyDive()?.id;
  // An outdated revision makes the server return the current state.
  const payload=unfinished?{id:unfinished,revision:-1,action:'ready'}:action==='start'?{first:nextTopic,locale:language}:{id:run.id,revision:run.revision,action,text:action==='answer'?field.value:undefined};
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
  quiz.setAttribute('aria-busy','true');
  try{
    const sentAt=performance.now();
    const data=await requestMove(unfinished?'ready':action,payload,controller.signal);
    const latency=offline?0:(performance.now()-sentAt)/2;
    if(epoch!==gameEpoch)return;
    const prior=run,dismissed=S.result?.dismissed;
    if(!prior||prior.round!==data.round)clearClock();
    run=data;nextTopic=undefined;
    if(data.finished){
      recent={...data,at:performance.now()};S.log=logDive(data.depth);
      saveToday(data.nextMs?{until:Date.now()+data.nextMs,best:S.priorBest,result:data}:null);
      leaveQuiz();move(-1);show('results');effect('surface');return;
    }
    if(action==='start')unfinished?resumeDive(data):saveToday(data.nextMs?{until:Date.now()+data.nextMs,best:S.priorBest,id:data.id}:null);
    S.round=data.round;
    S.marks=data.history.map(item=>item.answer?tones[item.answer.tier]:miss);
    if(data.waiting){
      if(prior){
        S.drop=null;S.metres=data.depth;S.depth=S.target;oldDepth=S.target;
        S.casting=false;S.cast=1;begin=performance.now();travelTime=S.still||dismissed?0:260;
        effect('begin');
      }
      field.value='';quiz.hidden=true;
      form.hidden=advance.hidden=true;
      note('');requestDraw();onArrival();
      return;
    }
    quiz.hidden=!!data.answer;
    if(prior?.waiting){
      S.casting=false;S.cast=1;S.depth=S.target;
      screen.setAttribute('aria-label',biomes[biomeAt(S.metres)][0]+' · '+format(S.metres));
      revealQuiz()
    }
    paintQuiz(data);
    syncClock(latency);requestDraw()
  }catch(err){
    if(epoch!==gameEpoch)return;
    if(err.status===410){run=null;saveToday(null)}
    if(!run||run.waiting||run.answer||action==='next'){
      clearClock();quiz.hidden=false;
      $('#question').textContent=ui.paused;
      setAdvance(run?ui.retry:ui.again);
      form.hidden=true;
    }
    const issue=({400:action==='answer'?ui.invalid:ui.error,410:ui.expired,429:ui.slow})[err.status];
    note(issue||(err instanceof TypeError||controller.signal.aborted?ui.lost:ui.error),'error');
  }finally{
    clearTimeout(timeout);
    if(epoch===gameEpoch){
      busy=false;quiz.removeAttribute('aria-busy');
      if(deadline&&Date.now()>=deadline)tickClock();
    }
  }
}
form.addEventListener('submit',e=>{e.preventDefault();if(field.value.trim()&&run)send('answer')});
advance.addEventListener('click',()=>{
  if(advance.hidden)return;
  if(!run)beginGame();
  else if(run.waiting)send('ready');
  else if(run.answer||!deadline)send('next');
});
function exitTo(z,auto=false){leaveQuiz();move(z,auto)}

const triggers=new Map();
function reposition(list){
 const keep=new Set();
 for(const a of list){
  keep.add(a.key);
  let el=triggers.get(a.key);
  if(!el){
    el=document.createElement('button');el.className='hot';el.dataset.action=a.key;el.type='button';
    if(a.key==='start')el.setAttribute('aria-keyshortcuts','Enter');
    const setOver=()=>{S.hover=a.key;requestDraw()};
    const endOver=()=>{if(S.hover===a.key){S.hover='';requestDraw()}};
    el.addEventListener('pointerenter',setOver);el.addEventListener('focus',setOver);
    el.addEventListener('pointerleave',endOver);el.addEventListener('blur',endOver);
    controls.appendChild(el);triggers.set(a.key,el)
  }
  if(el.getAttribute('aria-label')!==a.label){el.setAttribute('aria-label',a.label);el.title=a.label;el.textContent=a.label}
  const pos=[a.x,a.y,a.w,a.h].join(',');
  if(el.dataset.pos!==pos){
   el.dataset.pos=pos;
   Object.assign(el.style,{left:a.x/w*100+'%',top:a.y/h*100+'%',width:a.w/w*100+'%',height:a.h/h*100+'%'})
  }
 }
 for(const [key,el] of triggers){if(!keep.has(key)){el.remove();triggers.delete(key)}}
}
function move(z,auto=false){
 closeSheet(false);
 const prev=S.zone;S.hover='';
 focusTarget=S.playing?'':z<0?'start':'go'+z;
  const now=performance.now();
  oldDepth=S.depth;S.target=z+1;
  const distance=abs(z+1-oldDepth);
  S.auto=auto&&z>=0;S.moving=false;begin=now;
  travelTime=S.still||distance<.001?0:clip((prev<0||z<0?1070:850)*sqrt(distance),310,1840);
 nextChange=begin+8400;
 if((prev<0||S.logs[0]?.metres!==undefined)&&z>=0){S.count++;S.logs.unshift({id:S.count,deep:z});S.logs.length=min(S.logs.length,6)}
 if(z>=0)S.logs[0].deep=max(S.logs[0].deep,z);
 S.zone=z;
 screen.setAttribute('aria-label',z===-1?ui.surface:biomes[z][0]+'. '+biomes[z][2]);
 requestDraw()
}
function closeSheet(restore=true){
 if(!menu)return;
 menu='';guideArt=[];veil.hidden=true;quiz.inert=false;controls.inert=false;S.hover='';
 nextChange=performance.now()+8200;last=0;
 if(restore)(returnKey==='language'?languageButton:triggers.get(returnKey))?.focus({preventScroll:true});
 onArrival();tickClock();
 requestDraw()
}
// Names and questions can come from an independent server.
const escapeName=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const heading=(label,detail='')=>'<h3>'+label+(detail?'<small>'+detail+'</small>':'')+'</h3>';
// Always one bell around the average of today's dives, however few there are.
function depthCurve(depths,mine){
  const sum=f=>depths.reduce((total,n,i)=>total+n*f(i*500),0),count=sum(()=>1);
  const mean=sum(m=>m)/count,spread=clip(sqrt(sum(m=>(m-mean)**2)/count),1000,2000);
  const at=m=>Math.exp(-(((m-mean)/spread)**2)/2),xs=Array.from({length:89},(_,i)=>i*125);
  const points=xs.map(m=>m/110+','+(100-at(m)*94).toFixed(2)).join(' ');
  return '<div class="curve" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0,100 L'+points+' L100,100Z"/><polyline points="'+points+'"/></svg>'+
    '<i class="mine" style="left:'+mine/110+'%;height:'+at(mine)*94+'%"></i>'+
    [0,2000,4000,6000,8000,10000].filter(m=>abs(m-mine)>1150).map(m=>'<span style="left:'+m/110+'%">'+m.toLocaleString(language)+'</span>').join('')+
    '<span class="you" style="left:'+mine/110+'%">'+ui.recap.you+'</span></div>'
}
// Five lures side by side. The rarer the catch, the longer the line.
function divePath(history,levels,art){
  const end=levels[5].metres;
  return '<div class="path" aria-hidden="true">'+[0,...levels.map(l=>l.metres)].map(m=>'<i style="top:'+m/end*100+'%"><span>'+m.toLocaleString(language)+'</span></i>').join('')+
    history.map(({answer:a},i)=>'<div class="lure'+(a?'':' lost')+'" style="--i:'+i+';--tone:'+(a?tones[a.tier]:miss)+';height:'+(a?a.metres/end*100:0)+'%">'+(a?art(a.tier):'')+'</div>').join('')+
    history.map((_,i)=>'<b style="--i:'+i+'">'+(i+1)+'</b>').join('')+'</div>'
}
function recapView({depth,history,levels,recap={}},art,row){
  const t=ui.recap,rank=rankOf(depth,levels),starts=rankStarts(levels),log=S.log??readLog();
  let body='<div class="total"><canvas data-digits aria-hidden="true"></canvas><div><b>m</b><em style="--tone:'+tones[rank]+'">'+escapeName(depth>S.priorBest?t.record:levels[rank].name)+'</em></div>'+art(rank)+'</div>';
  if(recap.depths?.some(Boolean))body+=depthCurve(recap.depths,depth)+'<p class="deeper">'+(recap.deeper===undefined?t.first:fillIn(t.deeper,recap.deeper))+'</p>';
  body+=heading(t.path,t.pathNote)+divePath(history,levels,art);
  body+=heading(t.scale)+'<ol class="ranks">'+starts.map((start,i)=>
    '<li style="--tone:'+tones[i]+'"'+(i===rank?' aria-current="true"':'')+'>'+art(i)+'<b>'+start.toLocaleString(language)+(i<5?'–'+(starts[i+1]-1).toLocaleString(language):'+')+'</b><span>'+t.ranks[i]+'</span></li>').join('')+'</ol>';
  body+='<button class="fill" data-action="copy">'+t.copy+'</button><button class="fill again" data-action="'+(dailyDive()?'float">'+ui.float:'start">'+ui.again)+'</button>';
  body+=heading(t.catches,recap.answers?t.catchesNote:'')+'<ol class="catches">'+history.map(({question,answer:a},i)=>{
    const same=a&&recap.same?.[i],tag=recap.answers?'button':'div';
    return '<li style="--tone:'+(a?tones[a.tier]:miss)+'"><'+tag+(recap.answers?' data-action="open'+i+'" aria-expanded="false"':'')+' class="catch"><i>'+(i+1)+'</i>'+(a?art(a.tier):'<u></u>')+
      '<span><small>'+escapeName(question)+'</small>'+(a?escapeName(a.name):ui.timeout)+
      (Number.isInteger(same)?'<small class="same">'+(same?fillIn(t.same,same.toLocaleString(language)):t.only)+'</small>':'')+'</span><b>'+(a?'+'+format(a.metres):'—')+'</b></'+tag+'>'+
      (recap.answers?'<div class="answers" hidden></div>':'')+'</li>'
  }).join('')+'</ol>';
  const finds=thresholds.flatMap((m,i)=>m>S.priorBest&&m<=depth?[art(i)]:[]);
  body+=heading(ui.log)+'<dl class="totals">'+[log.dives,log.streak,format(r(log.total/max(1,log.dives))),format(S.best)].map((value,i)=>'<div><dt>'+t.stats[i]+'</dt><dd>'+value.toLocaleString(language)+'</dd></div>').join('')+'</dl>';
  if(dailyDive())body+='<p class="next" data-next></p>';
  if(finds.length)body+='<div class="unlock">'+finds.join('')+'</div>';
  return body+row('guide',ui.guide,thresholds.filter(m=>m<=S.best).length+'/10')+row('close',ui.close)
}
const plain=text=>text.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l');
// Every answer to one question, from the rarest tier to the most common.
function listAnswers(box,i){
  const t=ui.recap,{levels,history,recap}=recent,own=history[i].answer?.name,number=n=>n.toLocaleString(language);
  const tiers=recap.answers[i],total=tiers.reduce((sum,{count})=>sum+count,0);
  const all=tiers.map(({names},tier)=>names.map(name=>({name,tier,key:plain(name)}))).reverse().flat();
  const icons=levels.map((_,tier)=>{const el=document.createElement('canvas');el.dataset.art=tier;paint(el);return el});
  const chip=(tier,label,count)=>'<button data-tier="'+tier+'" aria-pressed="'+(tier<0)+'" style="--tone:'+(tones[tier]??'#eef6ff')+'">'+label+' <small>'+number(count)+'</small></button>';
  box.innerHTML='<div class="chips">'+chip(-1,t.all,total)+levels.map(({name},tier)=>tiers[tier].count?chip(tier,escapeName(name),tiers[tier].count):'').reverse().join('')+'</div>'+
    '<input type="search" maxlength="90" autocomplete="off" spellcheck="false" placeholder="'+t.search+'" aria-label="'+t.search+'"><ol tabindex="0"></ol><p aria-live="polite"><span></span><span></span></p>';
  const list=box.querySelector('ol'),search=box.querySelector('input'),[shown,hint]=box.querySelectorAll('p span');
  let tier=-1,found=all;
  const more=()=>{
    const from=list.children.length;
    list.insertAdjacentHTML('beforeend',found.slice(from,from+100).map(a=>'<li style="--tone:'+tones[a.tier]+'"'+(a.name===own?' class="own"':'')+'><canvas aria-hidden="true"></canvas><span>'+escapeName(a.name)+(a.name===own?' <small>'+t.you+'</small>':'')+'</span><b>+'+format(levels[a.tier].metres)+'</b></li>').join(''));
    // One pixel of the sprite per canvas pixel keeps a thousand rows light.
    for(let k=from;k<list.children.length;k++){
      const icon=icons[found[k].tier],el=list.children[k].firstChild,g=(el.width=icon.width/3,el.height=icon.height/3,el.getContext('2d'));
      g.imageSmoothingEnabled=false;g.drawImage(icon,0,0,el.width,el.height)
    }
    const n=list.children.length,of=tier<0&&!search.value.trim()?total:search.value.trim()?found.length:tiers[tier].count;
    shown.textContent=t.shown.replace('{0}',number(n)).replace('{1}',number(of));
    hint.textContent=n<found.length?t.more:''
  };
  const filter=()=>{
    const key=plain(search.value.trim());
    found=all.filter(a=>(tier<0||a.tier===tier)&&a.key.includes(key));
    list.textContent='';list.scrollTop=0;more()
  };
  search.oninput=filter;
  list.onscroll=()=>{if(list.children.length<found.length&&list.scrollTop+list.clientHeight>list.scrollHeight-160)more()};
  box.querySelector('.chips').onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    tier=+button.dataset.tier;effect('tap');
    for(const b of box.querySelectorAll('.chips button'))b.setAttribute('aria-pressed',b===button);
    filter()
  };
  more()
}
// Counts up like a depth gauge, drawn with the same pixel digits as the ocean.
function paintTotal(now){
  const el=sheet.querySelector('[data-digits]'),u=S.still?1:smooth((now-recent.at)/1100);
  const text=String(r(recent.depth*u)).padStart(String(recent.depth).length,'0');
  if(el.dataset.digits===text)return;
  el.dataset.digits=text;el.width=text.length*6-1;el.height=7;
  const g=el.getContext('2d');g.fillStyle=white;
  [...text].forEach((c,i)=>glyph[c].forEach((bits,y)=>{for(let x=0;x<5;x++)if(bits>>(4-x)&1)g.fillRect(i*6+x,y,1,1)}))
}
function paintNext(){
  const el=menu==='results'&&sheet.querySelector('[data-next]');
  if(!el)return;
  // Offer the new questions as soon as they arrive.
  if(!dailyDive())return show('results');
  el.textContent=untilNext();
  setTimeout(paintNext,1000)
}
async function copyResult(button){
  const squares=recent.history.map(({answer:a})=>a?['⬜','🟩','🟦','🟪','🟨','🟥'][a.tier]:'⬛').join('');
  const text=['Tideline · '+format(recent.depth),squares,offline?'':location.origin].filter(Boolean).join('\n');
  try{await navigator.clipboard.writeText(text)}
  catch{
    // Clipboard access needs HTTPS. A selected field works everywhere else.
    const area=document.createElement('textarea');area.value=text;sheet.append(area);area.select();
    const done=document.execCommand('copy');area.remove();button.focus({preventScroll:true});
    if(!done)return
  }
  button.textContent=ui.recap.copied;
  setTimeout(()=>{button.textContent=ui.recap.copy},1800)
}
function show(key,focus=''){
  const entering=key!==menu;
  if(!menu)returnKey=document.activeElement?.dataset.action||key;
 menu=key;controls.inert=true;quiz.inert=true;veil.hidden=false;
 if(S.result)onArrival();
 let title=moveLabel(key),body='';
 const row=(action,label,detail='',active=null)=>'<button class="row" data-action="'+action+'"'+(active===null?'':' aria-pressed="'+active+'"')+'>'+label+(detail?'<b>'+detail+'</b>':'')+'</button>';
 const tile=(key,text,symbol)=>'<button data-action="'+key+'">'+symbol+text+'</button>';
 const art=(i,big=false)=>'<canvas aria-hidden="true" class="'+(big?'big':'')+'" data-art="'+i+'"></canvas>';
 const grid=els=>'<div class="tiles">'+els.join('')+'</div>';
 if(key==='results'){
   title=format(recent.depth);
   body=recapView(recent,art,row)
 }else if(key==='menu'){
   let labels=[S.zone===-1?'start':'exit','float','guide','zones','log','style','tune','help'];
   body=grid(labels.map((a,i)=>tile(a,moveLabel(a),'<span aria-hidden="true">'+['↕','≈','▤','⠿','⟲','◒','⚙','?'][i]+'</span>')));
   body+=row('privacy',ui.privacy)
 }else if(key==='language'){
   body='<div class="languages">'+Object.entries(locales).map(([code,item])=>
     '<button type="button" lang="'+code+'" title="'+item.native+'" aria-label="'+item.native+
     '" aria-pressed="'+(code===language)+'" data-action="lang-'+code+'">'+item.flag+'</button>').join('')+'</div>';
 }else if(key==='tune'){
   for(const k of ['sound','still','scan']){
    body+=row('switch-'+k,ui[k],'<em>'+(S[k]?ui.on:ui.off)+'</em>',S[k])
   }
   body+=row('style',ui.colors)
 }else if(key==='style'){
   title=ui.appearance;
   body='<p>'+ui.sky+'</p>'+ui.skies.map((a,i)=>row('sky'+i,a,'<i class="swatch" style="background:'+(i===2?'#80a8ef':palettes[i][0])+'"></i>',S.theme===i)).join('');
   body+='<p>'+ui.boatFlag+'</p>'+grid(colors.map((c,i)=>'<button data-action="flag'+i+'" aria-pressed="'+(i===S.flag)+'"><i class="swatch" style="background:'+c+'"></i>'+ui.flags[i]+'</button>'))
 }else if(key==='help'){
   body=ui.how.map(p=>'<p>'+p+'</p>').join('')+row(S.playing?'close':'start',S.playing?ui.resume:startLabel())
 }else if(key==='privacy'){
   body='<p>'+ui.saved+'</p><p>'+(offline?ui.local:ui.hosted)+'</p>'
 }else if(key==='zones'){
   body=biomes.map(([n,d],i)=>row('go'+i,n,format(d),S.zone===i)).join('')
 }else if(key==='guide'){
   body=grid(animals.map(([n],i)=>S.best>=thresholds[i]?
      '<button class="species" data-action="fish'+i+'">'+art(i)+n+'</button>':
      '<div class="locked" aria-label="'+ui.locked+' '+format(thresholds[i])+'">'+art(i)+format(thresholds[i])+'</div>'))
 }else if(key==='log'){
   body=S.logs.length?S.logs.map(a=>row('go'+a.deep,ui.dive+' #'+String(a.id).padStart(3,'0'),format(a.metres??biomes[a.deep][1]))).join(''):'<p>'+ui.noDives+'</p>';
   body+=row('start',dailyDive()?startLabel():ui.newDive)
 }else if(key.startsWith('fish')){
   const i=Number(key.slice(4)),z=floor(i/2);
   if(!animals[i]||S.best<thresholds[i])return show('guide');
   title=animals[i][0];body=art(i,true)+'<div class="eyebrow">'+format(thresholds[i])+'</div><p>'+animals[i][1]+'</p>';
   body+=row(S.playing?'close':'go'+z,S.zone===z||S.playing?ui.back:ui.visit)+row('guide',ui.species)
 }
 const recapped=key==='results';
 veil.classList.toggle('deep',recapped);sheet.classList.toggle('still',S.still);
 sheet.innerHTML='<button class="close" data-action="close" aria-label="'+ui.close+'">×</button><div class="eyebrow">Tideline</div>'+(recapped?'<p class="done">'+ui.recap.done+'</p>':'<h2>'+title+'</h2>')+body;
 sheet.setAttribute('aria-label',title);
  guideArt=Array.from(sheet.querySelectorAll('[data-art]'));
  for(const el of guideArt)paint(el,S.still?0:clock);
  if(recapped){
    // Only the large catches keep moving. The lists below stay still.
    guideArt=guideArt.filter(el=>!el.closest('ol'));
    paintTotal(performance.now());paintNext()
  }
  if(entering)appear(sheet,[{opacity:.42,translate:'0 13px'},{opacity:1,translate:'0 0'}],205);
 sheet.scrollTop=veil.scrollTop=0;(sheet.querySelector('[data-action="'+focus+'"]')||sheet.querySelector('button')).focus({preventScroll:true});
 requestDraw()
}
function act(key){
 if(!key)return;
 if(key==='audio'||key==='switch-sound'){
   S.sound=!S.sound;
   if(S.sound)effect('tap');else silence();
   if(key==='switch-sound')show('tune',key);
   requestDraw();return
 }
 if(key.startsWith('switch-')){
   let k=key.slice(7);S[k]=!S[k];$('.lines').hidden=!S.scan;effect('tap');show('tune',key);return
 }
 if(key!=='start')effect('tap');
 if(key==='copy'){copyResult(sheet.querySelector('[data-action=copy]'));return}
 if(key.startsWith('open')){
   const btn=sheet.querySelector('[data-action='+key+']'),open=btn.getAttribute('aria-expanded')!=='true';
   const box=btn.nextElementSibling;
   if(!box.firstChild)listAnswers(box,+key.slice(4));
   btn.setAttribute('aria-expanded',open);box.hidden=!open;return
 }
 if(key.startsWith('lang-')&&menu==='language'&&Object.hasOwn(locales,key.slice(5))){
   applyLanguage(key.slice(5));
   try{localStorage.setItem(languageKey,language)}catch{}
   closeSheet(false);focusTarget='start';requestDraw()
 }
 else if(key==='close')closeSheet();
 else if(key==='exit')exitTo(-1);
 else if(key==='start')startDive();
 else if(key==='float')exitTo(0,true);
 else if(/^go[0-4]$/.test(key))exitTo(+key[2]);
 else if(/^sky[0-2]$/.test(key)){S.theme=+key[3];show('style',key)}
 else if(/^flag[0-3]$/.test(key)){setFlag(+key[4]);show('style',key)}
 else show(key==='tune2'?'tune':key)
}
root.addEventListener('click',e=>{
 if(e.target===veil){closeSheet();return}
 const btn=e.target.closest('button');
 if(btn?.dataset.action)act(btn.dataset.action);
 if(e.target===screen){
   const box=screen.getBoundingClientRect(),[x,y,radius]=S.toy;
   if(Math.hypot((e.clientX-box.left)*w/box.width-x,(e.clientY-box.top)*h/box.height-y)<max(24,radius))effect('blub')
 }
});
// The form loses focus when it disappears. Listen on the document for the
// next deliberate Enter, while keeping normal form and dialog controls intact.
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(menu||document.hidden)return;
  if(e.repeat){e.preventDefault();return}
  if(e.target.closest?.('button,a,input:not(#guess),textarea,select,[contenteditable]'))return;
  if(!S.playing){
    if(S.zone===-1){e.preventDefault();startDive()}
    return;
  }
  if(!quiz.hidden){
    if(e.target===field&&!field.value.trim())e.preventDefault();
    return;
  }
  if(S.casting||run?.waiting){
    e.preventDefault();
    travelTime=0;
    S.casting=false;S.cast=1;
    requestDraw();onArrival();
  }else if(S.result&&!busy){
    e.preventDefault();
    if(S.result.revealAt==null){
      // Finish the actual drop on the next frame, including its depth and mark.
      travelTime=0;requestDraw();
    }else{
      S.result.dismissed=true;onArrival()
    }
  }
});
root.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();if(menu)closeSheet();else if(S.zone>=0)exitTo(-1);return}
 if(menu&&e.key==='Tab'){
   const b=sheet.querySelectorAll('button'),first=b[0],end=b[b.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();end.focus()}
   else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();first.focus()}
 }
 if(!menu&&!S.playing&&S.zone>=0&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();step(e.key==='ArrowDown'?1:-1)}
});
// Ocean Tour. Above the first zone waits the boat.
const touring=()=>!menu&&!S.playing&&S.zone>=0;
function step(zones){
  const z=clip(S.zone+zones,-1,4);
  if(z===S.zone)return;
  const moving=performance.now()<begin+travelTime;
  effect(zones>0?'glide':'tap');move(z);
  // Keep the speed when the next zone is asked for on the way.
  if(moving||abs(zones)>1){travelTime*=.65;S.moving=moving}
}
// One turn of the wheel moves by one zone. Each harder push in it adds another.
let wheelSum=0,wheelAt=0,wheelFree=0,wheelFirst=true;
root.addEventListener('wheel',e=>{
  if(!touring()||e.ctrlKey||!e.deltaY)return;
  // At the bottom the wheel scrolls the page, if it is taller than the window.
  if(e.deltaY>0&&S.zone===4)return;
  e.preventDefault();
  const now=performance.now();
  const pixels=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?h:1);
  // A touchpad sends many small steps and keeps rolling after the fingers lift.
  // They all count as one turn until they pause or change direction.
  if(now-wheelAt>200||wheelSum*pixels<0){wheelSum=0;wheelFirst=true}
  wheelAt=now;
  // After the first zone only the force above a gentle stroke counts.
  wheelSum+=wheelFirst?pixels:Math.sign(pixels)*max(0,abs(pixels)-60);
  if(wheelFirst){
    if(abs(wheelSum)<60||now<wheelFree)return;
    wheelFirst=false;wheelFree=now+300;
    wheelSum=Math.sign(pixels);step(wheelSum)
  }else if(abs(wheelSum)>180){
    const zones=Math.trunc(wheelSum/180);
    wheelSum-=zones*180;step(zones)
  }
},{passive:false});
let touchY=null,touchAt=0;
root.addEventListener('touchstart',e=>{
  touchY=touring()&&e.touches.length===1?e.touches[0].clientY:null;touchAt=performance.now()
},{passive:true});
root.addEventListener('touchmove',e=>{
  if(touchY!==null&&e.touches.length===1&&e.cancelable&&!(S.zone===4&&e.touches[0].clientY<touchY))e.preventDefault()
},{passive:false});
root.addEventListener('touchend',e=>{
  if(touchY===null)return;
  const pulled=touchY-e.changedTouches[0].clientY,speed=abs(pulled)/max(1,performance.now()-touchAt);
  touchY=null;
  if(touring()&&abs(pulled)>=40)step(Math.sign(pulled)*(1+min(3,floor(speed/1.2))))
});
window.addEventListener('storage',e=>{if(e.key===todayKey){today=readToday();requestDraw()}});
function requestDraw(){if(active&&!frameId)frameId=requestAnimationFrame(update)}
function update(now){
 frameId=0;
 if(!active||!w||!h)return;
 const dt=last?clip((now-last)/1000,0,.085):0;
 if(!S.still)clock+=dt;
 last=now;
 if(!menu&&S.auto&&now>=nextChange)move(S.zone>=4?-1:S.zone+1,true);
 S.progress=S.still||!travelTime?1:clip((now-begin)/travelTime,0,1);
 if(S.casting){
   if(S.cast<.74&&S.progress>=.74)effect('splash');
   S.cast=S.progress;
 }
 if(S.drop){
   const f=dropProgress(S.progress);
   S.metres=S.drop.from+(S.drop.to-S.drop.from)*f;
   const drop=S.drop,delta=S.metres-drop.from;
   const pan=(lureCameraDepthMetres(drop,S.progress)-drop.from)/(drop.to-drop.from);
   S.depth=oldDepth+(S.target-oldDepth)*pan;
   if(f===1)S.marks[S.round-1]=tones[drop.tier];
   else if(drop.crossed<drop.tier&&delta>=drop.levels[drop.crossed].metres){
     while(drop.crossed<drop.tier&&delta>=drop.levels[drop.crossed].metres)drop.crossed++;
     effect('cross');
   }
 }else{
   S.depth=camera(oldDepth,S.target,begin,S.still?0:travelTime,now,S.moving)
 }
 if(S.result&&(!S.drop||S.progress===1))revealResult(S.result,now);
 // Independent of the refresh rate, so controls feel the same at 60 and 120 Hz.
 if(S.hover)S.warmth[S.hover]??=0;
 for(const key in S.warmth){
   const goal=key===S.hover?1:0;
   S.warmth[key]=S.still?goal:goal+(S.warmth[key]-goal)*Math.exp(-dt*17);
   if(!goal&&S.warmth[key]<.002)delete S.warmth[key]
 }
 if(S.quizTarget){
    S.quizY=S.still?S.quizTarget:S.quizTarget+(S.quizY-S.quizTarget)*Math.exp(-dt*11);
 }
 let ink='';
 const current=scene(w,h,clock,S,(x,y,width,height,color)=>{
    if(width<=0||height<=0)return;
    if(ink!==color){ctx.fillStyle=color;ink=color}
    ctx.fillRect(x,y,width,height)
 },ctx);
 reposition(current);
 const hideLanguages=!!S.playing||S.zone!==-1;
 if(languageButton.hidden!==hideLanguages)languageButton.hidden=hideLanguages;
 if(focusTarget&&triggers.has(focusTarget)){
   triggers.get(focusTarget).focus({preventScroll:true});focusTarget='';S.hover=''
 }
 if(menu==='results'&&recent)paintTotal(now);
 if(menu&&now-lastArt>50){for(const el of guideArt)paint(el,S.still?0:clock);lastArt=now}
 if(!S.still&&(!menu||guideArt.length||S.progress<1))requestDraw();
 else if(!menu&&S.still&&S.zone<0&&!S.playing&&dailyDive()){clearTimeout(timer);timer=setTimeout(requestDraw,1000)}
 else if(!menu&&S.auto&&S.still){clearTimeout(timer);timer=setTimeout(requestDraw,max(50,nextChange-now+10))}
}

function resize(){
 let width=r(root.getBoundingClientRect().width);
 const height=max(width<565?620:640,window.innerHeight);
 if(!width||(width===w&&height===h))return;
 w=width;h=height;
 triggers.forEach(el=>{el.dataset.pos=''});
 screen.width=w;screen.height=h;ctx.imageSmoothingEnabled=false;
 requestDraw()
}
resize();
if(window.ResizeObserver)new ResizeObserver(resize).observe(root);
window.addEventListener('resize',resize);
if(window.IntersectionObserver)new IntersectionObserver(items=>{active=items[0].isIntersecting;if(active)requestDraw()}).observe(root);
})();
