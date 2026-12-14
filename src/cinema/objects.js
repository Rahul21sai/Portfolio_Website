
// Materials shared by the project miniatures. Each image contains only the paints it uses.
const materials = new Map()
function paint(id, colors, axis='x1="0" y1="0" x2=".45" y2="1"'){
  const tag=axis.startsWith('c')?'radialGradient':'linearGradient'
  const shades=colors.split(' ')
  materials.set(id,`<${tag} id="${id}" ${axis}>${shades.map((c,i)=>`<stop offset="${i/(shades.length-1)}" stop-color="#${c.split('/')[0]}" stop-opacity="${c.split('/')[1]||1}"/>`).join('')}</${tag}>`)
}
const horizontal='x1="0" y1="0" x2="1" y2="0"', round='cx=".32" cy=".18" r=".83"'
paint('set','302e2d 1b1b1b 0e0e0f','cx=".47" cy=".42" r=".64"')
paint('warm','ff6f12/1 f84b06/.35 f84b06/0','cx=".5" cy=".5" r=".5"')
paint('rim','ffffff 97989b 393a3c 17171a 87878b 373539')
paint('steel','0c0c0e 606266 25262a 151518 171718 2b2c30 131316 494a4b 111112',horizontal)
paint('silver','28292c ececed 909499 353738 65686a e9eaeb 626467 303134',horizontal)
paint('satin','ffffff cecfd2 8e8d8d 4d4e50')
paint('panel','616165 38393e 252529 161619')
paint('matte','393a3d 26272b 19191c')
paint('onyx','292a2d 101012 09090b')
paint('glass','393a3e 18191b 121213 2a2a2d 121214')
paint('recess','050506 17181b')
paint('orange','ffce83 ff7d27 ff5312 e02402')
paint('copper','832907 ff7d1d ff4100 d53200 fd6509 ff9e48 c53000',horizontal)
paint('ember','ffe594 ff951e ff5800 ff3b00')
paint('orb','fff3be ff9a2f ff6410 f04102 8e1c01',round)
paint('dome','949494 48484d 27282c 141417 080809',round)
paint('knob','ffffff b9b9bb 696a6b 292a30 151518',round)
paint('shine','ffffff/.45 ffffff/0')
for(const [name,n] of [['haze',16],['bloom',6],['soft',2.5]]) materials.set(name,`<filter id="${name}" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="${n}"/></filter>`)
const ink=c=>!c||c==='none'?'none':c[0]==='#'?c:`url(#${c})`
const style=(f,s,w=1)=>`fill="${ink(f)}"${s?` stroke="${ink(s)}" stroke-width="${w}"`:''}`
const num=v=>Math.round(v*100)/100
const rect=(x,y,w,h,r,...a)=>`<rect x="${num(x-w/2)}" y="${num(y-h/2)}" width="${w}" height="${h}" rx="${r}" ${style(...a)}/>`
const oval=(x,y,rx,ry,...a)=>`<ellipse cx="${num(x)}" cy="${num(y)}" rx="${rx}" ry="${ry}" ${style(...a)}/>`
const disc=(x,y,r,...a)=>oval(x,y,r,r,...a)
const path=(d,...a)=>`<path d="${d}" ${style(...a)}/>`
const line=(d,c,w=2)=>path(d,null,c,w)
const group=(transform,s)=>`<g transform="${transform}">${s}</g>`
const at=(x,y,s)=>group(`translate(${x} ${y})`,s)
const rotate=(a,s)=>group(`rotate(${a})`,s)
const alpha=(a,s)=>`<g opacity="${a}">${s}</g>`
const blur=(id,s)=>`<g filter="url(#${id})">${s}</g>`
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const neon=(d,w=6)=>blur('bloom',line(d,'#ff4a00',w+4))+line(d,'ember',w)
const led=(x,y,r=5)=>disc(x,y,r*4,'warm')+disc(x,y,r,'orange','#ffbc6b')+disc(x,y,r*.54,'#ffecd0')
const stud=(x,y,r=4)=>at(x,y,disc(0,0,r,'satin','#090a0a',2)+line('M-2 1L2 -1','#151515',1.5))
function plate(w,h,r,d=18,f='panel',accent=false){
  return blur('bloom',rect(2,d+5,w,h,r,'#080809'))+rect(0,d,w,h,r,accent?'copper':'steel',accent?'#ff7b1a':'#313236')+rect(0,d/2,w,h+d,r,accent?'copper':'steel')+rect(0,0,w,h,r,f,accent?'#ffab5d':'rim',2)+rect(0,0,w-7,h-7,r-3,'none',accent?'#ed4a05':'#202024')
}
function coin(r,bright=false,d=9){
  return blur('soft',disc(1,d+4,r,'#050506'))+disc(0,d,r,bright?'copper':'steel')+disc(0,0,r,bright?'orb':'dome',bright?'#ffac57':'rim',2)
}
const tilt=s=>group('matrix(.96 -.21 .19 .86 0 -8)',s)
const check='M-23 0l15 15 31-34'
const illustrations={
  aem(){
    return group('matrix(.88 .42 -.81 .47 0 62)',plate(224,224,30,29,'matte')+at(-79,-86,plate(224,224,30,29,'orange',true))+at(-158,-172,plate(224,224,30,29,'glass')+line('M-35 -31L-71 0 -35 31 M35 -31L71 0 35 31','satin',13)+neon('M12 -48L-12 48',13)))
  },
  buy(){
    return tilt(plate(238,329,32)+rect(0,-106,198,76,13,'recess','#666669',2)+repeat(5,i=>at(78-i*28,-105,line(i===1?'M-8 -18h16v18h-16v18h16':'M-8 -18h16v36h-16z M-8 0h16',i===4?'#393531':'#ff701a',3)))+repeat(16,i=>at((i%4-1.5)*50,Math.floor(i/4)*49-32,plate(42,38,9,6,i%4===3?'orange':'panel',i%4===3)+`<text y="7" text-anchor="middle" fill="white" font-family="Arial" font-size="19">${'789÷456×123−0.=+'[i]}</text>`)))
  },
  pulse(){
    return tilt(plate(282,274,32)+at(0,-83,plate(277,98,26,5,'orange',true))+repeat(2,i=>at(i*146-73,-117,disc(0,18,15,'recess','#ff904e',2)+rect(0,-7,21,70,10,'silver','#272727')))+repeat(20,i=>at((i%5-2)*48,Math.floor(i/5)*40-6,i===13?coin(18,true,3)+group('scale(.42)',line(check,'#fff',8)):rect(0,0,28,22,6,i<3?'onyx':'satin','#131313',2))))
  },
  wander(){return dial(false)},
  review(){
    const track='M-70 115V-112 M-70 70C-70 -29 81 42 81 -57V-100'
    return tilt(at(0,10,line(track,'#080809',36))+line(track,'satin',32)+line(track,'panel',28)+line(track,'#141414',9)+neon(track,4)+[[-70,115],[-70,-112],[81,-100]].map(([x,y],i)=>at(x,y,coin(42,i===2)+disc(0,0,24,'recess','rim',2)+led(0,0,13))).join(''))
  },
  bob(){
    return rotate(-7,at(0,75,plate(182,102,48))+rect(0,-129,10,67,5,'silver')+at(0,-166,coin(19,true,4))+rect(0,-10,315,92,27,'copper','#ff7823',2)+at(0,-19,plate(270,203,68,18,'panel')+rect(0,0,224,150,54,'glass','rim',3)+repeat(2,i=>at(i*88-44,-8,disc(0,0,55,'warm')+rect(0,0,20,46,10,'ember','#ffbc6e',2)))+line('M-14 31Q0 43 14 31','#ff7b26',5))+repeat(5,i=>rect(i*13-26,111,6,19,3,'onyx')))
  }
}


function dial(clock){
  return tilt(coin(156,false,24)+disc(0,0,143,'silver')+disc(0,0,138,'onyx','rim',3)+disc(0,0,126,'matte','#060607',4)+repeat(60,i=>rotate(i*6,line(`M0 -118L0.01 -${i%5?111:100}`,i%5?'#939398':'#ffffff',i%5?1.4:4)))+(clock?line('M-56 -55L0 0 71 -43','#090909',19)+line('M-56 -55L0 0 71 -43','satin',13)+neon('M-13 -23L52 90',4):repeat(8,i=>rotate(i*45,path('M0 -91L17 0H-17Z',i%2?'onyx':'panel')))+rotate(30,path('M0 -110L22 0 0 110 -22 0Z','satin')+path('M0 -110L22 0H-22Z','orange')+alpha(.36,path('M0 -110L22 0 0 110Z','#260a00'))))+coin(15,true,3))
}
const grip=(d,w)=>at(0,8,line(d,'#050505',w+4))+line(d,'satin',w)+at(3,3,line(d,'steel',w-5))
const doc=()=>plate(226,304,25,14,'panel')+at(0,-135,plate(101,34,10,5,'matte')+stud(-36,0)+stud(36,0))
const rows=n=>repeat(n,i=>at(21,i*55-77,rect(0,0,117,9,4,'satin')+rect(-20,17,77,6,3,'#808084')))
Object.assign(illustrations,{
  mcp(){
    const pin='M0 103C-18 78 -114 -15 -114 -77A114 114 0 0 1 114 -77C114 -15 18 78 0 103Z'
    return at(0,123,group('scale(1 .35)',coin(143,false,35)+disc(0,0,108,'glass','#ff7222',4)+disc(0,0,77,'warm')+disc(0,0,38,'ember')))+rotate(10,at(10,9,path(pin,'copper'))+path(pin,'orange','#ffb45d',2)+at(0,-77,coin(62)+disc(0,0,48,'glass','rim',3)+led(0,0,16)))
  },
  job(){
    return tilt(grip('M-65 -96V-139Q-65 -162 -42 -162H42Q65 -162 65 -139V-96',23)+plate(325,238,33,24,'matte')+at(0,-46,plate(324,144,32,9,'panel'))+repeat(2,i=>at(i*206-103,26,plate(40,66,8,6,'satin')+rect(0,0,25,42,6,'recess')+rect(0,3,21,23,4,'orange')))+led(0,4))
  },
  router(){
    const bell='M-144 81C-145 56 -110 74 -106 -28C-102 -178 102 -178 106 -28C110 74 145 56 144 81Q143 115 0 115Q-143 115 -144 81Z'
    return rotate(15,at(0,-145,coin(24,true))+path(bell,'steel','rim',2)+alpha(.55,path(bell,'shine'))+oval(0,84,144,38,'copper','#ffab52',2)+oval(0,92,130,27,'recess')+at(0,107,coin(43,true,4))+line('M-108 37Q0 76 108 37','rim',7))
  },
  rag(){
    return group('matrix(.97 -.28 .35 .68 0 -37)',plate(293,306,36,70,'matte')+disc(0,-12,116,'silver','rim',2)+disc(0,-12,109,'glass')+repeat(16,i=>disc(0,-12,43+4*i,null,'#414145',.8))+at(0,-12,coin(35,true)+coin(17))+path('M91 115L10 7 115 89Z','satin','rim',2)+at(103,105,coin(24))+repeat(4,i=>stud(i%2?123:-123,i<2?-129:129,6))+repeat(7,i=>rect(-96+i*17,185,9,27,3,'recess'))+led(105,185,9))
  },
  clock(){return dial(true)},
  eco(){
    const leaf='M-73 108C-223 -108 57 -89 109 -176C164 -45 157 143 -73 108Z'
    return at(0,22,at(0,11,path(leaf,'copper'))+path(leaf,'panel','rim',2)+path('M-73 108Q50 8 109 -176C164 -45 157 143 -73 108Z','orange')+line('M-124 146Q45 23 109 -176','satin',9)+repeat(4,i=>at(-64+i*38,82-i*49,line('M-11 10Q-33 -11 -30 -49','rim',4)+line('M-4 3Q25 8 54 -8','#ffae6f',3))))
  },
  casegen(){
    return tilt(doc()+rows(4)+repeat(4,i=>at(-66,i*55-70,rect(0,0,34,34,8,'recess','rim',2)+(i===3?'':group('scale(.64)',neon(check,8))))))
  },
  visual(){
    return rotate(-38,rect(0,95,34,158,9,'silver')+at(0,132,plate(56,121,21,7,'panel')+rect(0,-41,53,9,3,'copper'))+at(0,-58,coin(127,false,13)+disc(0,0,117,'silver')+disc(0,0,109,'glass','#050505',4)+disc(0,0,96,'warm')+line('M-69 16L-30 -15 6 19 65 -42','ember',8)+led(-30,-15,9)+led(6,19,9)+led(65,-42,9)+path('M-97 -23A100 100 0 0 1 73 -70Q-39 -70 -97 27Z','shine')))
  },
  gateway(){
    return repeat(3,i=>group(`matrix(.85 .45 -.84 .44 0 ${48-i*82})`,plate(204,204,26,72,'panel')+repeat(6,j=>rect(-44+j*13,139,6,42,3,'recess'))+led(48,141,9)+led(75,141,9)+(i===2?rect(0,0,128,128,22,'onyx','rim',2)+rect(0,0,92,92,12,'orange','#ffcca5',2)+repeat(4,j=>rotate(90*j,repeat(7,k=>rect(-44+15*k,-78,6,21,2,'satin')))):'')))
  },
  guard(){
    return tilt(grip('M-90 -19V-72A90 90 0 0 1 90 -72V-19',40)+at(0,54,plate(255,189,30,20,'panel')+repeat(4,i=>stud(i%2?104:-104,i<2?-72:72))+disc(0,0,70,'warm')+path('M-12 1A28 28 0 1 1 12 1L20 44H-20Z','orange','#ffae66',2)))
  },
  insta(){
    const ring='M-54 28V-61A54 54 0 0 1 54 -61V28A54 54 0 0 1 -54 28Z'
    return rotate(42,at(0,-56,grip(ring,41))+at(0,56,rotate(180,at(0,9,line(ring,'copper',42))+line(ring,'orange',38)))+grip('M-54 -61V-27Q-54 -4 -34 12',41))
  }
})


Object.assign(illustrations,{
  book(){
    const strip=rect(0,0,305,52,8,'onyx','rim',2)+repeat(5,i=>at(i*57-115,0,path('M-25 24L1 -24H25L-1 24Z',i===4?'orange':'satin')))
    return tilt(at(0,44,plate(304,206,25,16,'matte')+at(0,21,coin(57,true,7)+path('M-13 -25L27 0 -13 25Z','#fff')))+at(0,-54,strip)+at(-132,-64,rotate(-17,at(132,-26,strip)))+at(-129,-54,coin(25,false,4)+stud(0,0,8)))
  },
  face(){
    return rotate(-14,coin(151,true,7)+repeat(2,i=>at(i*104-52,-36,oval(0,0,19,34,'recess','#ffaf66',2)+oval(4,-11,5,10,'#8a8987')))+line('M-84 34C-46 127 46 127 84 34','#ffb664',20)+line('M-84 31C-46 124 46 124 84 31','onyx',18)+alpha(.6,path('M-132 -40Q-45 -130 53 -129A139 139 0 0 0 -132 -40Z','shine')))
  },
  rl(){
    const maze='M-129 -129H129V129H-129Z M-129 -55H-62V-91H23 M-66 129V42H14V-39H85V-89 M129 40H84V83H-6 M-129 -2H-31'
    return group('matrix(.92 .49 -.72 .67 0 0)',plate(292,292,20,27,'matte')+repeat(6,i=>at(-i*4,-i*5,line(maze,i===5?'satin':'steel',16)))+at(51,1,coin(26,true,5))+at(-96,63,disc(0,0,18,'recess','rim',3)))
  },
  anime(){
    const silhouette='M-128 149Q-125 96 -70 75L-90 39 -123 42 -107 -3 -143 -18 -106 -42 -130 -77 -84 -76 -110 -120 -56 -107 -39 -159 -7 -131 41 -176 43 -123 109 -143 92 -94 151 -88 114 -56 141 -35 99 -15 109 45 73 52 57 71Q125 86 133 149L4 172Z'
    return rotate(-6,path(silhouette,'panel','#080808',18)+path(silhouette,'onyx','rim',4)+path('M-80 -14Q-81 42 -53 58L1 93 63 53 83 -27 48 -61 17 -33 -12 -76Z','satin')+path('M-72 -9L-36 -68 -50 1 8 -63 3 -9 55 -59 86 5 81 -84 -40 -108Z','matte')+repeat(2,i=>group(`scale(${i?1:-1} 1)`,path('M18 10L65 -8 57 19 31 23Z','#f6f4e9')+oval(41,10,10,12,'orb','#111',3)+line('M16 8L63 -10','#131313',7)+path('M-4 116L107 43 82 94 125 98 9 167Z','orange','#151516',5)+line('M73 -101L43 -81 56 -115','satin',3)))+line('M-9 56L15 53','#151515',4)+at(-96,-8,coin(37)+disc(0,0,23,'glass','orange',4)+led(0,0,9)))
  },
  wave(){
    return rotate(-8,repeat(34,i=>{
      const a=i/33, y=num(105-165*a)
      const d=`M-170 ${y}C-95 ${y+82} -86 ${y-168} -18 ${y-58}S96 ${y+120} 169 ${y-9}`
      return at(num(a*69-35),0,line(d,'#090909',12)+line(d,i%11<3?'orange':'rim',7))
    }))
  },
  aegis(){
    const shield='M0 -166Q54 -125 139 -114V-23Q139 93 0 166Q-139 93 -139 -23V-114Q-54 -125 0 -166Z'
    return tilt(at(9,14,path(shield,'steel','rim',2))+path(shield,'satin','rim',3)+group('scale(.95)',path(shield,'panel'))+group('scale(.83)',path(shield,'glass','orange',6))+alpha(.55,path('M0 -132Q-47 -104 -111 -93V-23Q-111 75 0 134Z','panel'))+group('scale(2.7)',neon(check,9)))
  },
  ledger(){
    const star='M0 -84L24 -30 83 -22 40 18 51 77 0 48 -51 77 -40 18 -83 -22 -24 -30Z'
    return tilt(doc()+rows(4)+at(-65,-65,coin(26)+disc(0,-9,8,'satin')+oval(0,10,16,8,'satin'))+repeat(3,i=>rect(-62,i*55-16,32,9,4,'#848487'))+at(94,81,rotate(22,at(0,10,path(star,'copper'))+path(star,'orange','#ffc678',2)+repeat(5,i=>rotate(i*72,path('M0 0V-84L24 -30Z','shine'))))))
  }
})
const images = new Map()
export function cover(id) {
  if (images.has(id)) return images.get(id)
  const scene=rect(300,227.5,600,455,0,'set')+at(300,233,blur('haze',oval(8,130,155,41,'#060606'))+alpha(.33,oval(30,141,180,71,'warm'))+illustrations[id]())
  const defs=Array.from(materials).filter(([name])=>scene.includes('#'+name+')')).map(([,def])=>def).join('')
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 455" width="600" height="455" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${scene}</svg>`
  const uri='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  images.set(id,uri)
  return uri
}

