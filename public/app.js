(()=>{
'use strict';

const glyph={
A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
a:[0,0,14,1,15,17,15],b:[16,16,22,25,17,17,30],c:[0,0,15,16,16,16,15],d:[1,1,13,19,17,17,15],e:[0,0,14,17,31,16,15],f:[6,9,8,30,8,8,8],g:[0,0,15,17,17,15,1,14],h:[16,16,22,25,17,17,17],i:[4,0,12,4,4,4,14],j:[2,0,6,2,2,2,18,12],k:[16,16,18,20,24,20,18],l:[12,4,4,4,4,4,14],m:[0,0,26,21,21,17,17],n:[0,0,22,25,17,17,17],o:[0,0,14,17,17,17,14],p:[0,0,30,17,17,30,16,16],q:[0,0,15,17,17,15,1,1],r:[0,0,22,25,16,16,16],s:[0,0,15,16,14,1,30],t:[0,8,30,8,8,9,6],u:[0,0,17,17,17,19,13],v:[0,0,17,17,17,10,4],w:[0,0,17,17,21,21,10],x:[0,0,17,10,4,10,17],y:[0,0,17,17,17,15,1,14],z:[0,0,31,2,4,8,31],
0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],
'·':[0,0,0,4,0,0,0],'.':[0,0,0,0,0,0,4],',':[0,0,0,0,0,0,4,8],':':[0,4,4,0,4,4,0],'#':[10,10,31,10,31,10,10],'-':[0,0,0,31],'+':[0,4,4,31,4,4],'?':[14,17,1,2,4,0,4],'∞':[0,0,10,21,21,10],'/':[1,1,2,4,8,16,16],'⟲':[0,14,17,16,21,9,6],'!':[4,4,4,4,4,0,4],'▸':[0,8,12,14,12,8]
};
const {round:r,floor,ceil,sin,cos,min,max,sqrt,abs,pow}=Math;
const clip=(v,l,h)=>max(l,min(h,v));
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
 const horizon=r(min(H*.55,secondary-(short?60:mob?76:88)));
 const pad=clip((W-1080)/2,10,180), guide=min(340,width-(W<370?4:20));
 return {mob,short,width,x,ht,bottom,bar,primary,secondary,horizon,pad,guide}
}

const biomes=[
 ['Sunlight',28,'Sunlight reaches the reef. Pick a creature to read its field note.'],
 ['Twilight',550,'The last blue light fades as glowing animals rise through the water.'],
 ['Midnight',2100,'In total darkness, a single point of light can be a lure.'],
 ['Abyss',4700,'Fine specks of marine snow drift down to the abyssal plain.'],
 ['Trenches',7700,'The ocean floor drops away into a deep, narrow trench.']
];
const animals=[
 ['Clownfish','The waving tentacles of an anemone shelter this bright little fish.','#ff9045','#c7483a','#fff6d0',[
 '       bbbbbb','      baaawaab','    bbawaawaawbb    bbb','  bbaaawaawaaawbwo bbaa',' baawaawaawaaawbwwbaaaa','baokawwaaaawaawaawwaabb','baakawaabbawaawaaawaabb','baaaawabbbawaawbaabaaaa',' baawaawaawaaawbbb bbaa','  bowwwwaawaawb     bbb','    bbbwwawbb','       bbabb','         bb']],
 ['Green turtle','Its front flippers act like wings, propelling it through the water.','#8fd6aa','#308080','#d9e991',[
 '         aaaa','         aabba','        bbbbbbb','       bawbawbabb','  aaa bwwabbawawbb',' aakaabbabwaabababb',' aaaaaawbbabbbbabbbb','  wwwwaaawwwwwwawwaaa','      aabbbwwwbb  baaa','      baaab   ba   bb','       baaab','        baab','         bb']],
 ['Lanternfish','Rows of tiny lights under its belly blend into the glow from above.','#55c4e7','#216298','#d6fffc',[
 '         bb','        baab','    abbbbbbbbb         a','  aaaabbaaabbbbbb    baa',' abwwaabbbbbbabbbbbbbaa',' abkwaabaaabbbbaabbbbb','aabbbaabbbbabbbabbbbbaa',' aaawaawwbawwbawbb   baa','   waawawawbbaabb      a','        ab  baab','              bb']],
 ['Moon jelly','Its translucent bell contracts in pulses, pushing water behind it.','#d69afd','#7e61ce','#ffdafa',[
 '      aaaaaa','    aawwwwaaaa','   awwaabaabbaa','  awabaawwaabaab',' aabawaabbaawwaba',' aaaaabwwwwbaaaaa','bbaaaabbaabbaaaabb',' babbababbababbab','  b  a abba a  b','  a  b  aa   b a','   a b a  a  b','   a  a   a b','    b a  a   a','      b   a','          b']],
 ['Anglerfish','The end of its fishing rod glows thanks to light-producing bacteria.','#987bd9','#4f418e','#8affff',[
 '     bbbbb','    b     b','   b      b','  www    aaabb','  www  aaaaabbb   b','   w aaaaaaaaaabbab   b','   aaaaawkaaaabbbb  bab','  aaabbakkaabbbabbbaabb',' bbbbbbbbbbbbbbbbbaaabb','  w w  wbbbabbbbbb baab','        bbbaabbb    bab',' w w w wbbbbbbb       b','aaaaaaaaaaabbb','  bbbbbbbbbb']],
 ['Dumbo octopus','This small octopus steers with two fins that look like flapping ears.','#ff927e','#cd577d','#ffdfc5',[
 '  aa    aaaaaa    aa',' aaa  aawwwaaaaa  aaa',' aaaaawwaaaaaaaabaaaa','  baaawaaaaaaaaaabbb','    aaaaaaaaaaaabb','    aawkaaaaakwaab','    aakkaaaaakkaab','    baaabbaabbaabb','    bbbaaaabaabbbb','  aabbbaabbaabbbaaaa',' babbaaabbaabbaabbaba','  b aabb aa babbaa b','   abb  abba  bbaa','     b   bb   b']],
 ['Tripod fish','Long fin rays lift this fish above the seabed and into the current.','#89daee','#4286b7','#ffe3ad',[
 '         aaaa','       bbbaabbb','   abbbababbbabbb    ba',' aawkaaaabbbbbbbbbbbbaaa','aaaaaaaabaaaaabbbbbba',' bbbwwwbbabbbbb   ba baa','      b  b        b','     a   a         a','     a    a         a','    b     b         b','    b      b         b','   a       a          b','   a        b          a','  w         w          w']],
 ['Sea cucumber','It sifts through soft sediment for tiny scraps of food.','#f1a3b6','#b96191','#ffdacc',[
 '         a     a','      a  ab   ab  a','     aabaaabaaabaabb','   baaawwwaaaaaaaaabb','abbaaawawaaaaaaabaabbb',' aabaaabaaaaabaaabbbbb',' aabbaabbabbbbabbbbbb','ab bbbbbbbbbbbbbb b','   bb  b  ab  bb','          b']],
 ['Snailfish','A soft, jelly-like body gives this fish its pale, translucent look.','#ffbdc3','#dc8694','#fff4d8',[
 '     aaaaa','   aawwwwwaa','  awwaaaaaaabaa',' aaokaaaaaaaaaabaa','aawkaaaabbbaaaaaaaba   a','aaaaaaaabbabaaaaaaabaaba',' baaawwaabaaabbbbaaaaabb','  bwwwwaabbab    bbbbaaa','    bbbaaabbb          a','        bb']],
 ['Amphipod','These little crustaceans gather around food that sinks into trenches.','#ffae79','#c86360','#ffe5b6',[
 'a',' a   aaaaaaaa','  a awabbaabaaa','   awoaabawbaaba','aaakawabaawbaabba',' abaaawabbbbaabbab','b   babbbbbbb aaab','    bb a a b  aabb','   b  b b  a  aabb','     a   a  aabab','           aawabb','        aaawabb','      aabbabb','      b  aa']]
];
function paint(el){
 const [name,note,a,b,w,rows]=animals[Number(el.dataset.art)];
 el.width=Math.max(...rows.map(l=>l.length));el.height=rows.length;
 const g=el.getContext('2d'),colors={a,b,w,o:'#fffce6',k:'#101b33'};
 rows.forEach((s,y)=>Array.from(s).forEach((ch,x)=>{if(ch===' ')return;g.fillStyle=colors[ch];g.fillRect(x,y,1,1)}))
}

function scene(W,H,time,s,fill){
 const {mob,short,width,x,ht,bottom,bar,primary,secondary,horizon,pad,guide}=layout(W,H);
 const {theme,hover,zone,depth,flag,sound}=s, t=s.still?0:time, p=palettes[theme], hits=[];
 const unit=mob?1.6:clip(W/470,1.9,3.8);
 const y0=r(horizon-depth*H*.81);
 function box(x,y,w,h,c){fill(r(x),r(y),r(x+w)-r(x),r(y+h)-r(y),c)}
 function hit(key,label,x,y,w,h){hits.push({key,label,x:r(x),y:r(y),w:r(w),h:r(h)})}
 function text(str,cx,cy,size,step,c,align='center',phase=0){
   const u=size/7,v=min(u,step/(phase?7.25:6.4));
   const length=(str.length-1)*step+5*v;
   const ox=cx-(align==='left'?0:align==='right'?length:length/2);
   for(let j=0;j<str.length;j++){
    const rows=glyph[str[j]];
    if(!rows)continue;
    const px=ox+j*step,py=cy-size/2+phase*sin(t*1.72+j*.51);
    for(let i=0;i<rows.length;i++){
     let start=-1;
     for(let k=0;k<=5;k++){
       if(k<5&&(rows[i]&(16>>k))){if(start<0)start=k}
       else if(start>=0){box(px+v*start,py+u*i,v*(k-start),u,c);start=-1}
     }
    }
   }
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
   const f=sin(t*3+n)>.3;
   const c=theme?'#ffe6ce':'#5c7d9a';
   box(x,y,unit,unit,c);
   for(let i of [-1,1]){
    box(x+(i>0?1:-2)*unit,y-(f?1:0)*unit,unit*2,unit,c);
    box(x+(i>0?3:-4)*unit,y-(f?2:-1)*unit,unit*2,unit,c)
   }
 }
 function vessel(cx,cy,k){
   const dark='#102138',accent=colors[flag];
   const b=(a,z,w,h,col=dark)=>box(cx+a*k,cy+z*k,max(1,k*w),max(1,k*h),col);
   b(-7,-16,1,16);b(-7,-16,1,.6,'#f8ffff');
   for(let j=0;j<5;j++)b(-8-j,-15+sin(t*4+j*.78)*.35+j*.21,1,3.9-j*.42,accent);
   b(-4,-12,1,5);b(-4,-12,1,1,accent);b(1,-10,2,2);
   b(-6,-9,10,1);b(-5,-8,8,4);b(-4,-8,2,2,'#90ccdd');b(0,-8,2,2,'#b4dce4');
   b(-12,-7,4,1);b(-12,-6,1,2);b(-9,-6,1,2);b(6,-6,1,2);b(10,-6,1,2);
   b(6,-6,8,1);b(12,-5,2,1);b(-14,-5,3,1);b(-14,-4,27,2);b(-13,-2,24,1);b(-11,-1,20,1);b(-10,0,17,1);
   b(-10,-2.8,17,.42,'#294258');b(5,-3,1,.62,accent);
   for(let i=0;i<5;i++)b(-12-i*2-(t*2+i)%4,-1+sin(t+i)*.3,1.6,.5,'#c1e6fd')
 }
 function wave(v){return (sin(v*.013+t*.64)*2.5+sin(v*.023-t*.86)*1.6+cos(v*.007+t*.5))*(mob?.52:1)}
 if(y0>-4){
  for(let y=0;y<y0+10;y+=2)box(0,y,W,2,mix(p[0],p[1],clip(.15+.87*(y+horizon-y0)/horizon,0,1)));
  if(theme===2)for(let [a,b,c] of dust)if(c>.25)box(W*a,y0-horizon*b,2,2,'#d7f0ff');
  let sx=r(W*.843),sy=r(y0-horizon*(mob?.244:.97)),rad=clip(r(W*.042/unit),11,23);
  for(let h=rad*2;h>=rad;h--)ball(sx,sy,h,p[2]+'0b');
  ball(sx,sy,rad,p[2]);
  if(theme===2)ball(sx-rad*unit*.41,sy-rad*unit*.31,rad-1,'#11223d');
  else for(let j=1;j<=4;j++)box(sx-rad*unit*.87,sy+rad*unit*(.26+j*.14),rad*unit*1.76,1,'#ffffff8c');
  const clouds=mob?[[.18,.88,2.1,2],[.86,.94,1.36,0],[.09,.21,2.12,1],[.49,.14,1.4,0],[.98,.1,1.86,2],[.57,.26,1.12,1]]:[[.22,.91,.00575,0],[.625,.97,.0036,2],[.458,.764,.00313,1],[-.015,.66,.0035,2],[.96,.671,.00368,1],[.919,.15,.0016,1],[.08,.56,.00127,0]];
  clouds.forEach(([a,b,k,type],i)=>{const u=(W*a+t*(i%2?1.15:1.55)+W*.2)%(W*1.4)-W*.2;cloud(u,y0-b*horizon,mob?k:k*W,type)});
  for(let j=0;j<3;j++)seaBird(W*(mob?.31:.69)+(mob?23:W*.028)*j+sin(t*.19)*13,y0-((mob?.16:.185)-j*.027)*horizon+[3,-10,0][j]+sin(t*.72+j)*3,j);
  const a=W*(mob?.26:W<820?.204:.27);
  vessel(a,y0+wave(a)*.5+sin(t*1.65)*.75+1.5,mob?W*.0047:clip(W*.00377,3.2,6.5));
 }
 const L=max(0,y0);
 const deep=clip(depth/4,0,1),inside=clip(depth,0,1);
 const surface=mix(p[5],mix('#307bab','#031636',deep),inside),mid=mix(p[6],mix('#134974','#050d28',deep),inside),base=mix(p[7],'#040a18',deep);
 for(let y=max(y0-7,0);y<H;y+=2){
    let u=clip((y-L)/max(1,H-L),0,1);
    let col=u<.3?mix(surface,mid,u/.3):mix(mid,base,min(1,(u-.3)/.52));
    if(y>=L+6||y0<0)box(0,y,W,2,col);
    else for(let a=0;a<W;a+=2){if(y>=r(y0+wave(a)/2) && y<y0+wave(a)/2+2)box(a,y,2,2,'#86bece');else if(y>=y0+wave(a)/2)box(a,y,2,2,col)}
 }
 if(y0>0){
   for(let i=0;i<50;i++){
    const [a,b,c]=dust[i],u=W*(.843+(b-.5)*a*.36);
    box(u,y0+5+a*H*.12+sin(t+i)*2,unit*(1+6*c),unit*.6,'#fffdb448')
   }
 }
 for(let i=0;i<7;i++){
    let x=W*(.05+i*.148)+sin(i*4.4+t*.16)*22;
    for(let a=0;a<43;a++){
     const l=H*.475/43;
     box(x-W*a*.0021,L+6+a*l,W*(.023+a*.0011),l,'#a8e8ff'+r((1-deep)*(1-a/43)*10).toString(16).padStart(2,'0'))
    }
 }
 if(depth<1)for(let i=L+5;i<H;i+=2){
    let f=clip((i-L)/90,0,1);
    box(0,i,W,2,'#070f20'+r((.14+f*.79)*(1-inside)*255).toString(16).padStart(2,'0'))
 }
 for(let i=0;i<33;i++){
    const [a,b,c,e]=dust[i],dir=i%3===0?1:-1;
    const xx=((a*W+(6*c+3)*dir*t+W*3)%(W+40)+W+40)%(W+40)-20;
    const yy=L+(H-L)*(.14+b*.86)+sin(t+i)*3;
    const k=unit*(.5+e*.55),col='#01091c77';
    box(xx-k*2,yy,4*k,k*2,col);box(xx-k,yy-k,2*k,k,col);
    box(xx+(dir<0?2:-3)*k,yy,k,k,col);box(xx+(dir<0?3:-4)*k,yy-k,1.5*k,k*3,col)
 }
 dust.forEach(([a,b,c,e],i)=>{
    const top=L+5,range=H-top;
    const xx=W*a+sin(t*.5+23*b)*4,yy=top+((b*range-t*(2+3.1*e)-depth*275*c)%range+range)%range;
    if(i<14&&c>.25){let col='#bde7ff3a';box(xx-2,yy-3,4,1,col);box(xx-2,yy+3,4,1,col);box(xx-3,yy-2,1,5,col);box(xx+2,yy-2,1,5,col)}
    else box(xx,yy,1.6,1.6,i%3===0?'#b8e4ff30':'#b8e4ff15')
 });
 for(let i=0;i<W;i+=unit*3){
   const n=.5+abs(i/W-.5);
   const h=max(0,r((sin(i*.086)*6+cos(i*.18)*3+sin(i*.023)*8+16)*n*n));
   box(i,H-h,unit*3,h,'#030918');
   if(r(i)%3===0&&n>.81)for(let j=0;j<9+(i%11);j++)box(i+sin(j*.32+t*.72+i)*unit*1.5,H-h-j*unit,unit*2,unit*2,'#030918')
 }
 const ruler=W-pad-10;
 box(ruler,L+5,1,H-L,'#8dc0ed26');
 for(let v=0;v<H-L;v+=18)box(ruler-(v%90?5:12),L+5+v,v%90?5:12,1,'#a3d3ff2b');

 function image(i,cx,cy,k,flip=false){
   const [name,note,a,b,w,rows]=animals[i],pal={a,b,w,o:'#fffce6',k:dark};
   const width=max(...rows.map(l=>l.length));
   rows.forEach((s,y)=>Array.from(s).forEach((ch,x)=>{
    if(ch===' ')return;
    box(cx+((flip?width-1-x:x)-width/2)*k,cy+(y-rows.length/2)*k,k,k,pal[ch])
   }))
 }
 function tool(key,name,u,v,on=key){
   let active=hover===key;
   box(u-2,v-2,38,30,active?ice:'#0b172b');
   box(u,v,34,26,active?'#101e35':'#394d63');
   let icon=icons[on];
   icon.forEach((row,i)=>{for(let j=0;j<9;j++)if(row&(256>>j))box(u+8+j*2,v+4+2*i,2,2,active?ice:'#b0c7e1')});
   hit(key,name,u-5,v-8,44,42)
 }
 function big(key,name,x,y,w,h,top=false){
   const active=hover===key;
   if(!top)for(let a=1;a<6;a++)box(x-a*3,y-a*3,w+a*6,h+a*6,'#80e5ff04');
   box(x-6,y-2,w+12,h+15,'#14223a');
   box(x-6,y-6,w+12,h+12,active?pink:ice);
   box(x-3,y-3,w+6,h+6,dark);box(x,y,w,h,active?'#162b47':panel);
   box(x,y,w,2,'#ffffff0d');box(x,y+h-2,w,2,'#0000001c');
   hit(key,name,x-6,y-6,w+12,h+12)
 }
 function tab(key,title,u,v,w){
   box(u,v,w,32,hover===key?ice:'#263954');box(u+1,v+1,w-2,30,'#0b172b');
   text(title,u+w/2,v+16,9.5,min(7.5,(w-9)/title.length),hover===key?ice:slate);
   hit(key,title,u,v-3,w,38)
 }
 function arrow(x,y,dir,c){
   for(let j=0;j<8;j++)box(x-8+j,y+(j*2-7)*dir,16-j*2,2,c)
 }
 tool('menu','Open menu',pad+1,17);
 const toolY=mob?70:84;
 tool('audio',sound?'Mute sound':'Enable sound',W-pad-35,toolY,sound?'audio':'mute');
 tool('tune','Open settings',W-pad-35,toolY+42);
 tool('style','Customize the ocean',W-pad-35,toolY+84);
 if(zone<0){
   const mid=W/2,sz=min(71,W*.098,H*.097),titleY=mob?horizon*.356:max(78,horizon*.406);
   const adv=sz*.783;
   const title=(dx,dy,col)=>text('TIDELINE',mid+dx,titleY+dy,sz,adv,col,'center',sz*.059);
   title(mob?-3:-4,3,'#ff6090');title(mob?3:4,-3,'#4de3ff');title(0,0,'#f1f7ff');
   let sub=titleY+sz*.76+(mob?24:30),caption=sub+(mob?38:44);
   const subSize=clip(W*.032,12,16),subStep=min(19.2,W*.045);
   text('THE WORD DIVE',mid,sub+2,subSize,subStep,theme?'#213a65':'#4782a0');
   text('THE WORD DIVE',mid,sub,subSize,subStep,theme?ice:'#58d5ec');
   const bodyCol=theme===2?'#f8efff':theme===1?'#402854':'#455e84';
   const copy=mob?['5 zones · 2 answers each','find a pair for a bonus']:['5 zones · 2 answers each · find a pair for a bonus'];
   copy.forEach((line,i)=>text(line,mid,caption+i*22,mob?11:12,mob?8.3:min(10.2,(W-60)/line.length),bodyCol));
   const howY=secondary-(short?39:mob?62:68),privacyY=secondary-(short?39:34);
   const left=short?x+132:x;
   text('▸ HOW TO PLAY',x,howY,10,7.6,hover==='help'?ice:'#c0d5ed','left');
   hit('help','How to play',x-4,howY-14,130,28);
   text('Privacy',left,privacyY,10,6.6,hover==='privacy'?ice:'#b7cde4','left');
   box(left,privacyY+7,44,1,'#b7cde4');hit('privacy','Privacy',left-3,privacyY-12,54,24);
   text('Display settings',left+66,privacyY,10,6.6,hover==='tune2'?ice:'#b7cde4','left');
   hit('tune2','Display settings',left+61,privacyY-12,114,24);
   big('guide','View marine field guide',x,secondary,guide,ht,true);
   const ct=secondary+ht/2;
   image(0,x+27,ct+sin(t*1.7)*1.8,1.45);
   text('REEF GUIDE',x+53,ct,mob?14:16,min(15.1,(guide-153)/10),hover==='guide'?ice:white,'left');
   box(x+guide-87,ct-2,5,5,ice);
   text('10 species',x+guide-9,ct,9,6.7,'#b2c7df','right');
   box(x+10,secondary-17,149,21,dark);box(x+13,secondary-14,143,15,ice);
   text('ATLAS · FIELD NOTES',x+84,secondary-6.5,8,7,'#0c2940');
   big('start','Start diving',x,primary,width,ht);
   const yy=primary+ht/2,step=clip((width-104)/12,10,15),col=hover==='start'?ice:white;
   text('START DIVING',mid,yy,mob?14:16,step,col);
   arrow(mid-step*6-26,yy,1,col);arrow(mid+step*6+26,yy,1,col);
   let sizes=mob?[.30,.35,.35].map(n=>floor((width-16)*n)):[99,117,112],u=mob?x:x+width-348;
   text('DIVE #'+String(s.count+1).padStart(3,'0'),x,bottom-(mob?49:16),9,7.4,slate,'left');
   ['LOGBOOK ⟲','OCEAN ZONES','FREE DIVE ∞'].forEach((a,i)=>{tab(['log','zones','float'][i],a,u,bottom-32,sizes[i]);u+=sizes[i]+(mob?8:10)});
 }else{
   const [name,d]=biomes[zone];
   tab('surface','SURFACE',W/2-51,18,102);
   text('DEPTH',pad+3,90,10,9,ice,'left');
   let m=0,steps=[0,...biomes.map(q=>q[1])],idx=clip(floor(depth),0,4);
   m=r(steps[idx]+(steps[idx+1]-steps[idx])*(depth-idx));
   text(m+' m',pad+3,122,mob?18:24,mob?15:19,white,'left');
   for(let i=0;i<5;i++){
     const a=zone===i,cy=H*.33+H*.077*i;
     box(ruler-4,cy-4,9,9,a?pink:'#6486a8');
     text(String(i+1),ruler-15,cy,9,7.5,a?white:'#84a6c4','right');
     if(!s.playing)hit('go'+i,'Visit '+biomes[i][0],ruler-33,cy-20,44,40)
   }
   for(let i=0;i<2;i++){
    const n=zone*2+i,xx=W*(i?.65:.314)+sin(t*.46+i*3)*W*.026, yy=H*(s.playing?(i?.37:.265):(i?.502:.312))+cos(t*.84+i)*10;
    const k=clip(W/105,3.1,min(7.35,H/(s.playing?137:107)))*(hover==='fish'+n?1.09:1);
    image(n,xx,yy,k,!i);
    text(animals[n][0],xx,yy+9*k+12,10.5,7.4,hover==='fish'+n?pink:white);
    hit('fish'+n,animals[n][0],xx-k*12.7,yy-k*8,k*25.4,k*18+24)
   }
   if(s.playing)return hits;
   const cy=H*.74;
   text('ZONE 0'+(zone+1)+' / 05',W/2,cy-32,10,8,ice);
   text(name.toUpperCase(),W/2,cy,mob?23:30,mob?21:26,white);
   text('Select a creature for field notes',W/2,cy+35,10.5,min(8,(W-24)/33),slate);
   let bw=min(260,width-120),by=H-86;
   big('next',zone===4?'Return to surface':'Go deeper',(W-bw)/2,by,bw,48);
   text(zone===4?'SURFACE':'GO DEEPER',W/2,by+24,14,12,white);
   tab('prev',zone===0?'TOP':'UP',(W-bw)/2-56,by+8,40);
   tab('auto',s.auto?'STOP':'AUTO',(W+bw)/2+16,by+8,45)
 }
 return hits
}

const root=document.getElementById('tideline-atlas');
const $=q=>root.querySelector(q);
const screen=$('.ocean'),ctx=screen.getContext('2d',{alpha:false}),controls=$('.controls'),veil=$('.veil'),sheet=$('.panel');
const S={zone:-1,depth:0,flag:0,theme:0,hover:'',sound:true,still:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false,scan:true,auto:false,count:0,logs:[],book:[]};
let timer=0,w=0,h=0,focusTarget='',last=0,begin=0,oldDepth=0,travelTime=0,nextChange=0,menu='',returnKey='',audioContext,frameId=0,clock=0,active=true;
function blip(low=false){
 if(!S.sound)return;
 try{
  const c=audioContext??(audioContext=new (window.AudioContext||window.webkitAudioContext)());
  if(c.state==='suspended')c.resume().catch(()=>{});
  const o=c.createOscillator(),v=c.createGain(),now=c.currentTime;
  o.type='triangle';o.frequency.setValueAtTime(low?460:580,now);o.frequency.exponentialRampToValueAtTime(low?120:880,now+.094);
  v.gain.setValueAtTime(.034,now);v.gain.exponentialRampToValueAtTime(.0001,now+.135);
  o.connect(v);v.connect(c.destination);o.start(now);o.stop(now+.14)
 }catch{}
}
const moveLabel=key=>({start:'Start diving',float:'Free dive',guide:'Reef guide',zones:'Ocean zones',log:'Logbook',style:'Colors',tune:'Settings',help:'How to play',surface:'Surface',privacy:'Privacy',menu:'Menu'})[key]||key;
const quiz=$('.quiz'),field=$('#guess'),form=$('#guessForm'),advance=$('#advance'),hint=$('#hint'),suggest=$('#suggest'),message=$('#message');
let run=null, busy=false, gameEpoch=0, nextTopic='architects', recent=null;
function leaveQuiz(){
  quiz.removeAttribute('aria-busy');
  gameEpoch++;
  S.playing=false;quiz.hidden=true;quiz.inert=false;
  busy=false;run=null;field.value='';
}
function note(value,status=''){
  message.textContent=value;
  message.dataset.result=status;
}
function paintQuiz(data){
  const pair=data.answers, complete=pair.length===2;
  $('#round').textContent=biomes[data.round-1][0].toUpperCase()+' · '+data.round+' / '+data.total;
  $('#score').textContent=data.score+' PTS';
  $('#question').textContent=data.question;
  $('#pair').replaceChildren(...[0,1].map(i=>{
    const token=document.createElement('span');
    token.textContent=pair[i]?pair[i].name+' +'+pair[i].points:'0'+(i+1)+' · ?';
    return token;
  }));
  form.hidden=complete;
  hint.hidden=!!data.hint || complete;
  advance.classList.toggle('ready',complete);
  advance.textContent=data.round===data.total?'Finish dive':complete?'Go deeper':pair.length?'Keep one':'Skip zone';
  suggest.hidden=data.status!=='suggest';
  if(!suggest.hidden)suggest.textContent='Try '+data.suggestion+'?';
  if(data.status==='accepted'){
    field.value='';
    note(complete?(data.bonus?'Pair complete! +10 bonus included.':'Pair complete!'):'Nice. Find a different answer.','accepted');
    blip(complete);
  }else if(data.status==='unknown')note('Not in this list. Try another spelling or answer.');
  else if(data.status==='suggest')note('Possible typo. Confirm the suggestion or try again.');
  else if(data.status==='duplicate')note('Already found. Try a different answer.');
  else if(data.status==='sync')note('Dive refreshed. Your last action was already processed.');
  else if(data.hint)note(data.hint);
  else note('Find two answers. No hint earns a +10 pair bonus.');
  if(complete)advance.focus({preventScroll:true});
  else if(!menu){field.focus({preventScroll:true});if(['suggest','unknown','duplicate'].includes(data.status))field.select()}
}
function beginGame(){
  leaveQuiz();closeSheet(false);
  S.playing=true;S.auto=false;quiz.hidden=false;
  if(S.zone>=0)move(-1);
  move(0);
  $('#round').textContent='WORD DIVE';
  $('#score').textContent='0 PTS';
  $('#question').textContent='Preparing your dive…';
  $('#pair').replaceChildren();note('');
  form.hidden=advance.hidden=hint.hidden=suggest.hidden=true;
  send('start');
}
// BEGIN HOSTED TRANSPORT
const offline=false;
async function requestMove(action,payload,signal){
  const res=await fetch(action==='start'?'/api/start':'/api/play',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal
  });
  const data=await res.json();
  if(!res.ok)throw Object.assign(new Error(data.error||'Try again.'),{status:res.status});
  return data;
}
// END HOSTED TRANSPORT
async function send(action){
  if(busy||!S.playing)return;
  busy=true;
  const epoch=gameEpoch;
  const payload=action==='start'?{first:nextTopic}:{id:run.id,revision:run.revision,action,text:action==='answer'?field.value:undefined};
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
  quiz.setAttribute('aria-busy','true');
  try{
    const data=await requestMove(action,payload,controller.signal);
    if(epoch!==gameEpoch)return;
    run=data;nextTopic=undefined;
    advance.hidden=false;
    if(data.finished){
      recent=data;S.logs[0].score=data.score;
      leaveQuiz();move(-1);show('results');return;
    }
    if(action==='next'||data.status==='sync'){field.value='';if(S.zone!==data.round-1)move(data.round-1)}
    paintQuiz(data);
  }catch(err){
    if(epoch!==gameEpoch)return;
    if(err.status===410)run=null;
    if(!run){
      $('#question').textContent='Dive unavailable';
      advance.hidden=false;advance.textContent='Start again';
      form.hidden=hint.hidden=suggest.hidden=true;
    }
    note(err instanceof TypeError || controller.signal.aborted?'Connection lost. Please try again.':err.message);
  }finally{
    clearTimeout(timeout);
    if(epoch===gameEpoch){busy=false;quiz.removeAttribute('aria-busy')}
  }
}
form.addEventListener('submit',e=>{e.preventDefault();if(field.value.trim()&&run)send('answer')});
hint.addEventListener('click',()=>send('hint'));
suggest.addEventListener('click',()=>{if(run?.suggestion){field.value=run.suggestion;send('answer')}});
advance.addEventListener('click',()=>{if(!run)beginGame();else send('next')});
function exitTo(z,auto=false){leaveQuiz();move(z,auto)}

const triggers=new Map();
function reposition(list){
 const keep=new Set();
 for(const a of list){
  keep.add(a.key);
  let el=triggers.get(a.key);
  if(!el){
    el=document.createElement('button');el.className='hot';el.dataset.action=a.key;el.type='button';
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
 focusTarget=S.playing?'':z<0?'start':'next';
 S.auto=auto&&z>=0;oldDepth=S.depth;
 begin=performance.now();travelTime=S.still?0:prev<0||z<0?1050:840;
 nextChange=begin+8400;
 if(prev<0&&z>=0){S.count++;S.logs.unshift({id:S.count,deep:z});S.logs.length=min(S.logs.length,6)}
 if(z>=0){S.logs[0].deep=max(S.logs[0].deep,z);if(!S.book.includes(z))S.book.push(z)}
 S.zone=z;
 screen.setAttribute('aria-label',z===-1?'Tideline. A research boat on the ocean.':biomes[z][0]+' zone. '+biomes[z][2]);
 requestDraw()
}
function closeSheet(restore=true){
 if(!menu)return;
 menu='';veil.hidden=true;quiz.inert=false;controls.inert=false;S.hover='';
 nextChange=performance.now()+8200;last=0;
 if(restore)triggers.get(returnKey)?.focus({preventScroll:true});
 requestDraw()
}
function show(key,focus=''){
 if(!menu)returnKey=document.activeElement?.dataset.action||key;
 menu=key;controls.inert=true;quiz.inert=true;veil.hidden=false;
 let title=moveLabel(key),body='';
 const row=(action,label,detail='',active=null)=>'<button class="row" data-action="'+action+'"'+(active===null?'':' aria-pressed="'+active+'"')+'>'+label+(detail?'<b>'+detail+'</b>':'')+'</button>';
 const tile=(key,text,symbol)=>'<button data-action="'+key+'">'+symbol+text+'</button>';
 const art=(i,big=false)=>'<canvas aria-hidden="true" class="'+(big?'big':'')+'" data-art="'+i+'"></canvas>';
 const grid=els=>'<div class="tiles">'+els.join('')+'</div>';
 if(key==='results'){
   title=recent.score+' points';
   body=recent.history.map((item,i)=>'<div class="recap"><strong>0'+(i+1)+' · '+item.question+'</strong>'+(item.answers.map(v=>v.name+' +'+v.points).join(' · ')||'Skipped')+(item.answers.length<2?'<small>Another answer · '+item.example+'</small>':'')+'</div>').join('');
   body+=row('start','Play again')+row('close','Back to surface')
 }else if(key==='menu'){
   let labels=[S.zone===-1?'start':'surface','float','guide','zones','log','style','tune','help'];
   body=grid(labels.map((a,i)=>tile(a,moveLabel(a),i===2?art(0):'<span aria-hidden="true">'+['↕','∞','','⠿','⟲','◒','⚙','?'][i]+'</span>')));
   body+=row('privacy','Privacy')
 }else if(key==='tune'){
   for(const [k,text] of [['sound','Sound'],['still','Reduce motion'],['scan','CRT scanlines']]){
    body+=row('switch-'+k,text,'<em>'+(S[k]?'ON':'OFF')+'</em>',S[k])
   }
   body+=row('style','Sky and flag colors')
 }else if(key==='style'){
   title='Appearance';
   body='<p>Sky</p>'+['Daylight','Sunset','Moonlight'].map((a,i)=>row('sky'+i,a,'<i class="swatch" style="background:'+palettes[i][0]+'"></i>',S.theme===i)).join('');
   body+='<p>Research boat flag</p>'+grid(colors.map((c,i)=>'<button data-action="flag'+i+'" aria-pressed="'+(i===S.flag)+'"><i class="swatch" style="background:'+c+'"></i>'+['Coral','Gold','Mint','Lilac'][i]+'</button>'))
 }else if(key==='help'){
   body='<p>Find two different answers in each of five ocean zones. Type a name or word and press Enter. There is no timer.</p><p>Answers earn 10, 15 or 25 points. Find a pair without a hint for 10 extra points. Keep one answer or skip whenever you like.</p><p>Spelling suggestions need your confirmation. Free Dive is a separate, unscored tour.</p>'+row(S.playing?'close':'start',S.playing?'Resume':'Start diving')
 }else if(key==='privacy'){
   body=offline?'<p>This copy runs entirely in your browser. Your answers stay on this device. Closing or reloading the tab clears your game.</p>'+row('tune','Display settings'):'<p>Your browser keeps your log and settings while the page is open. Answers go to this game server for a local list check.</p><p>Accepted entries and scores stay in server memory for up to 31 minutes after your last move. No AI or analytics service receives guesses.</p>'+row('tune','Display settings')
 }else if(key==='zones'){
   body=biomes.map(([n,d],i)=>row('go'+i,'0'+(i+1)+' · '+n,d.toLocaleString('en-US')+' m',S.zone===i)).join('')
 }else if(key==='guide'){
   title='Field guide';
   body=grid(animals.map(([n],i)=>tile('fish'+i,n,art(i))))
 }else if(key==='log'){
   body=S.logs.length?'<p>'+S.book.length+' of 5 zones explored</p>'+S.logs.map(a=>row('go'+a.deep,'Dive #'+String(a.id).padStart(3,'0'),a.score===undefined?biomes[a.deep][1].toLocaleString('en-US')+' m':a.score+' pts')).join(''):'<p>Your logbook is empty. Start a dive to record the deepest zone you reach.</p>';
   body+=row('start','New dive')
 }else if(key.startsWith('fish')){
   const i=Number(key.slice(4)),z=floor(i/2);
   title=animals[i][0];body=art(i,true)+'<div class="eyebrow">'+biomes[z][0]+'</div><p>'+animals[i][1]+'</p>';
   body+=row(S.playing?'close':'go'+z,S.zone===z||S.playing?'Back to the dive':'Visit this zone')+row('guide','All species')
 }
 sheet.innerHTML='<button class="close" data-action="close" aria-label="Close dialog">×</button><div class="eyebrow">Tideline</div><h2>'+title+'</h2>'+body;
 sheet.setAttribute('aria-label',title);
 sheet.querySelectorAll('[data-art]').forEach(paint);
 sheet.scrollTop=0;(sheet.querySelector('[data-action="'+focus+'"]')||sheet.querySelector('button')).focus({preventScroll:true});
 requestDraw()
}
function act(key){
 if(!key)return;
 if(key==='audio'){S.sound=!S.sound;blip();requestDraw();return}
 if(key.startsWith('switch-')){
   let k=key.slice(7);S[k]=!S[k];$('.lines').hidden=!S.scan;blip();show('tune',key);return
 }
 blip(['next','start','float'].includes(key));
 if(key==='close')closeSheet();
 else if(key==='surface')exitTo(-1);
 else if(key==='start')beginGame();
 else if(key==='float')exitTo(0,true);
 else if(key==='auto'){S.auto=!S.auto;nextChange=performance.now()+8000;requestDraw()}
 else if(key==='next')move(S.zone===4?-1:S.zone+1);
 else if(key==='prev')move(max(-1,S.zone-1));
 else if(/^go[0-4]$/.test(key))exitTo(+key[2]);
 else if(/^sky[0-2]$/.test(key)){S.theme=+key[3];show('style',key)}
 else if(/^flag[0-3]$/.test(key)){S.flag=+key[4];show('style',key)}
 else show(key==='tune2'?'tune':key)
}
root.addEventListener('click',e=>{
 if(e.target===veil){closeSheet();return}
 const btn=e.target.closest('button');
 if(btn)act(btn.dataset.action)
});
root.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();if(menu)closeSheet();else if(S.zone>=0)exitTo(-1);return}
 if(menu&&e.key==='Tab'){
   const b=sheet.querySelectorAll('button'),first=b[0],end=b[b.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();end.focus()}
   else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();first.focus()}
 }
 if(!menu&&!S.playing&&S.zone>=0&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();act(e.key==='ArrowDown'?'next':'prev')}
});
function requestDraw(){if(active&&!frameId)frameId=requestAnimationFrame(update)}
function update(now){
 frameId=0;
 if(!active||!w||!h)return;
 if(!menu&&!S.still&&now-last<32&&last!==0){requestDraw();return}
 if(!S.still&&last)clock+=min(.1,(now-last)/1000);
 last=now;
 if(!menu&&S.auto&&now>=nextChange)move(S.zone>=4?-1:S.zone+1,true);
 const f=S.still||!travelTime?1:clip((now-begin)/travelTime,0,1);
 S.depth=oldDepth+(S.zone+1-oldDepth)*(f<.5?4*f*f*f:1-pow(-2*f+2,3)/2);
 const current=scene(w,h,clock,S,(x,y,width,height,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,width,height)});
 reposition(current);
 if(focusTarget){triggers.get(focusTarget)?.focus({preventScroll:true});focusTarget='';S.hover=''}
 if(!menu&&(!S.still||f<1))requestDraw();
 else if(!menu&&S.auto&&S.still){clearTimeout(timer);timer=setTimeout(requestDraw,max(50,nextChange-now+10))}
}
function resize(){
 let width=r(root.getBoundingClientRect().width);
 const height=max(width<565?720:675,window.innerHeight);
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