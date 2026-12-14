// A loft through two cubic profiles. Each blade has its own bevel, polished
// rim and reflection. Rasterized once by the browser rather than per frame.
const cache = [];

export default function film(light = false) {
  const mode = +light;
  if (cache[mode]) return cache[mode];

  const ink = light ? '#f5f4ef' : '#0b0b0c';
  const paper = light ? '#fffef8' : '#fffbf7';
  const dark = light ? '#746e67' : '#080707';
  const glow = light ? '#f57123' : '#ff640f';
  const warm = light ? '#feac65' : '#ff912a';
  const num = n => +n.toFixed(1);
  const stops = points => points.map(([p,c,a=1]) =>
    '<stop offset="'+p+'%" stop-color="'+c+'" stop-opacity="'+a+'"/>').join('');
  let defs = '';
  function line(id, coords, points) {
    const [x1,y1,x2,y2] = coords;
    defs += '<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+x1+'" y1="'+y1+
      '" x2="'+x2+'" y2="'+y2+'">'+stops(points)+'</linearGradient>';
  }
  function shine(id, coords, points) {
    const [x,y,rx,ry,angle=0] = coords;
    defs += '<radialGradient id="'+id+'" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate('+
      x+' '+y+') rotate('+angle+') scale('+rx+' '+ry+')">'+stops(points)+'</radialGradient>';
  }
  function veil(id) {
    return '<path d="M0 0H1500V930H0Z" fill="url(#'+id+')"/>';
  }

  // Copper light behind the crown and inside the hollow.
  shine('b',[1000,239,472,277,-17],[[0,warm],[24,glow,.97],[55,glow,.39],[100,glow,0]]);
  shine('c',[1247,397,377,309,-36],[[0,warm],[30,glow,.88],[75,glow,.14],[100,glow,0]]);
  shine('d',[1060,701,385,92,33],[[0,glow,.68],[100,glow,0]]);
  line('r',[0,0,0,730],light
    ? [[0,ink],[14,'#c4bdb6'],[35,'#b34f1f'],[75,'#e8dfd5'],[100,ink]]
    : [[0,'#171718'],[15,'#31251f'],[37,'#7a2d05'],[68,'#652104'],[100,'#0a0909']]);
  line('rib',[0,0,0,750],[[0,paper,.2],[17,paper,.49],[30,warm],[61,glow],[90,glow,.18],[100,glow,0]]);
  // A cool reflection slides diagonally across the front edges.
  line('core',[0,0,0,930],light
    ? [[0,'#e6e1da'],[33,'#dedbd6'],[56,'#efebe3'],[77,'#dfc3af'],[100,ink]]
    : [[0,'#161618'],[28,'#101011'],[47,'#070708'],[64,'#080606'],[76,'#180e0b'],[100,ink]]);
  line('face',[0,0,0,930],light
    ? [[0,'#93928d'],[24,'#c6c3bc'],[35,'#a3a098'],[52,'#ccc6bf'],[67,'#cc9c79'],[80,'#dbbda7'],[100,'#f0ebe2']]
    : [[0,'#262628'],[21,'#444342'],[33,'#686563'],[44,'#363331'],[54,'#1d1614'],[61,'#4a2010'],[75,'#72300d'],[87,'#312421'],[100,'#1d1c1d']]);
  line('rim',[0,0,30,930],[[0,paper,.4],[18,paper,.68],[33,paper,.96],[46,paper,.38],[56,glow,.66],
    [67,warm,.98],[80,glow,.73],[92,paper,.43],[100,paper,.08]]);
  shine('hot',[1121,591,231,353,-28],[[0,warm,.98],[32,glow,.38],[100,glow,0]]);
  shine('chrome',[1480,326,385,93,-18],[[0,paper,.82],[40,paper,.25],[100,paper,0]]);
  shine('flare',[937,238,290,112,-29],[[0,warm,.39],[100,glow,0]]);
  shine('edge',[761,306,217,386,41],[[0,paper,.19],[100,paper,0]]);
  line('v',[477,0,1124,0],[[0,ink],[21,ink,.97],[42,ink,.73],[69,ink,.17],[100,ink,0]]);
  line('fade',[0,0,0,930],[[0,ink,.67],[22,ink,0],[66,ink,0],[100,ink,.74]]);

  const mix = (a,b,t) => a.map((x,i) => num(x+(b[i]-x)*t));
  const profile = p => 'M'+p.slice(0,2).join(' ')+'C'+p.slice(2).join(' ');
  function band(p,q) {
    let d = profile(p)+'L'+q.slice(-2).join(' ')+'C';
    for (let k=q.length-4; k>=0; k-=2) d+=q[k]+' '+q[k+1]+' ';
    return d+'Z';
  }
  const fill = (d,id,opacity=1) => '<path d="'+d+'" fill="url(#'+id+')" opacity="'+opacity+'"/>';
  const stroke = (p,id,w,o) => '<path d="'+profile(p)+'" fill="none" stroke="url(#'+id+')" stroke-width="'+w+'" opacity="'+o+'"/>';
  const outer = [1430,1070,448,805,548,393,1105,190,1357,98,1420,0,1530,-90];
  const inner = [1810,805,995,790,945,480,1395,354,1500,325,1580,306,1690,255];
  const shell = band(outer,inner);
  defs += '<clipPath id="shell"><path d="'+shell+'"/></clipPath>';
  let art = '<path fill="'+ink+'" d="M0 0H1500V930H0Z"/>'+veil('b')+veil('c')+veil('d');

  // Rear fins converge into the narrow waist.
  for (let i=0; i<=42; i++) {
    const a = [540,-100,636,224,1047,390,787,985];
    const b = [1790,-100,1670,427,1156,414,1206,967];
    const p = mix(a,b,i/42);
    const q = mix(a,b,(i+.81)/42);
    const strength = num(.6+.25*Math.cos(i*.19));
    art += '<path d="'+band(p,q)+'" fill="'+(light?'#fffbf2':dark)+'" opacity=".84"/>'+
      fill(band(p,mix(p,q,.48)),'r',strength)+stroke(p,'rib',2.1,.54);
  }
  art += veil('flare')+fill(shell,'core');
  let edges = '';
  const count = 30;
  const loft = t => mix(outer,inner, t*.55 + .45*(1-Math.cos(t*Math.PI))*.5);
  for(let i=0; i<count; i++) {
    const t = i/count;
    const p = loft(t);
    // Broad facing side near the edges, narrow reflection in the middle.
    const tilt = Math.pow(Math.abs(t*2-1),2);
    const facing = .23 + .53*tilt;
    const value = .49+.41*tilt+.07*Math.cos(i*3.1);
    art += fill(band(p,loft(t+facing/count)),'face',num(value*.79))+
      fill(band(p,loft(t+facing*.36/count)),'face',num(value));
    edges += stroke(p,'rim',num(1.3+1.7*tilt),num(value))+
      stroke(loft(t+.1/count),'rim',.63,.23);
  }
  art += '<g clip-path="url(#shell)">'+veil('chrome')+veil('edge')+
    '<g opacity=".42">'+veil('hot')+'</g></g>'+edges;
  art += stroke(inner,'rim',3.6,.81)+veil('v')+veil('fade');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="930" viewBox="0 0 1500 930"><defs>'+defs+'</defs>'+art+'</svg>';
  cache[mode] = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  return cache[mode];
}
