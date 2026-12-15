/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.13.0
   assets/vnbg.js — 스토리(대화) 장면의 2D 배경 (비주얼 노벨식)

   전투는 3D, 스토리는 2D. 대화·막 카드 화면에서는 3D 무대 대신 이 그림을 쓴다.
   배경마다 VNBG['아이디'] = { sky:['#위','#아래'], mote:'#먼지색', paint(c,W,H,r){...} }
     paint 는 한 번만 그려서 저장해 두고(화면 크기가 바뀌면 다시), 위에 먼지·빛만 매 프레임 움직인다.
     r() = 같은 그림이 나오도록 고정된 난수.
   여기에 없는 배경 아이디는 backgrounds.js 의 하늘색으로 기본 그림을 그린다.
   ================================================================== */
'use strict';
const VNBG={};
/* ---------- 붓 도구 ---------- */
const VP={
  grad(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([o,col])=>g.addColorStop(o,col));return g;},
  sky(c,W,H,top,bot,hy){c.fillStyle=VP.grad(c,0,0,0,hy||H,[[0,top],[1,bot]]);c.fillRect(0,0,W,H);},
  glow(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,VP.rgba(col,a==null?.8:a));g.addColorStop(1,VP.rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);},
  rgba(col,a){const h=hex(col);return`rgba(${h[0]*255|0},${h[1]*255|0},${h[2]*255|0},${a})`;},
  mix(a,b,k){const A=hex(a),B=hex(b);return'#'+[0,1,2].map(i=>Math.round((A[i]+(B[i]-A[i])*k)*255).toString(16).padStart(2,'0')).join('');},
  fog(c,W,H,hy,col,a){c.fillStyle=VP.grad(c,0,hy-H*.25,0,hy+H*.08,[[0,VP.rgba(col,0)],[.75,VP.rgba(col,a)],[1,VP.rgba(col,0)]]);c.fillRect(0,hy-H*.25,W,H*.33);},
  ground(c,W,H,hy,top,bot){c.fillStyle=VP.grad(c,0,hy,0,H,[[0,top],[1,bot]]);c.fillRect(0,hy,W,H-hy);},
  /* 원근 바닥 격자 */
  grid(c,W,H,hy,col,a,n){c.strokeStyle=VP.rgba(col,a);c.lineWidth=Math.max(1,W/900);c.beginPath();const vx=W/2;
    for(let i=-n;i<=n;i++){c.moveTo(vx,hy);c.lineTo(vx+i*W/n*1.6,H);}
    for(let k=1;k<9;k++){const y=hy+(H-hy)*Math.pow(k/8,2);c.moveTo(0,y);c.lineTo(W,y);}c.stroke();},
  /* 건물 실루엣 줄 */
  skyline(c,W,H,base,r,o){const n=o.n||24;let x=-W*.02;c.fillStyle=o.col;
    while(x<W*1.02){const w=W*(o.w0+r()*o.w1),h=H*(o.h0+r()*o.h1);c.fillRect(x,base-h,w,h+2);
      if(o.top&&r()<.35){c.beginPath();c.moveTo(x,base-h);c.lineTo(x+w/2,base-h-H*.04*r());c.lineTo(x+w,base-h);c.fill();}
      if(o.win){c.fillStyle=o.win;for(let i=0;i<4;i++)if(r()<.55)c.fillRect(x+w*(.15+r()*.6),base-h*(.2+r()*.7),Math.max(1.5,w*.07),Math.max(1.5,H*.008));c.fillStyle=o.col;}
      x+=w+W*(o.gap||0)*r();}},
  /* 바위·잔해 더미 */
  rubble(c,W,H,base,r,col,n,sz){c.fillStyle=col;for(let i=0;i<n;i++){const x=r()*W,w=W*sz*(.4+r()),h=w*(.3+r()*.5);
    c.beginPath();c.moveTo(x-w/2,base+2);c.lineTo(x-w*.3,base-h*(.6+r()*.4));c.lineTo(x+w*(r()-.5)*.4,base-h);c.lineTo(x+w*.35,base-h*.7*r());c.lineTo(x+w/2,base+2);c.fill();}},
  /* 하늘의 게이트(원형 균열) */
  gate(c,x,y,R,col){c.save();VP.glow(c,x,y,R*1.9,col,.35);c.strokeStyle=VP.rgba(col,.9);c.lineWidth=R*.07;c.beginPath();c.arc(x,y,R,0,Math.PI*2);c.stroke();
    c.lineWidth=R*.02;for(let i=0;i<9;i++){const a=i/9*Math.PI*2;c.beginPath();c.moveTo(x+Math.cos(a)*R*1.05,y+Math.sin(a)*R*1.05);c.lineTo(x+Math.cos(a)*R*1.6,y+Math.sin(a)*R*1.6);c.stroke();}
    c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.arc(x,y,R*.93,0,Math.PI*2);c.fill();c.restore();},
  /* 실내 방 (뒷벽 + 바닥 원근) */
  room(c,W,H,wall,floor,hy){c.fillStyle=VP.grad(c,0,0,0,hy,[[0,VP.mix(wall,'#000000',.45)],[1,wall]]);c.fillRect(0,0,W,hy);
    c.fillStyle=VP.grad(c,0,hy,0,H,[[0,floor],[1,VP.mix(floor,'#000000',.6)]]);c.fillRect(0,hy,W,H-hy);
    c.fillStyle=VP.rgba('#000000',.25);c.beginPath();c.moveTo(0,0);c.lineTo(W*.12,H*.08);c.lineTo(W*.12,hy);c.lineTo(0,H);c.fill();c.beginPath();c.moveTo(W,0);c.lineTo(W*.88,H*.08);c.lineTo(W*.88,hy);c.lineTo(W,H);c.fill();},
  pillar(c,x,top,bot,w,col,edge){c.fillStyle=col;c.fillRect(x-w/2,top,w,bot-top);if(edge){c.fillStyle=edge;c.fillRect(x-w/2,top,Math.max(1,w*.08),bot-top);}},
  vignette(c,W,H,a){const g=c.createRadialGradient(W/2,H*.5,Math.min(W,H)*.35,W/2,H*.5,Math.max(W,H)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${a})`);c.fillStyle=g;c.fillRect(0,0,W,H);},
  grain(c,W,H,r){c.fillStyle='rgba(255,255,255,.025)';for(let i=0;i<W*H/900;i++)c.fillRect(r()*W,r()*H,1,1);c.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<W*H/900;i++)c.fillRect(r()*W,r()*H,1,1);},
};

/* ---------- 배경 그림 ---------- */
VNBG.tower={sky:['#2a0f40','#07030c'],mote:'#c8a8ff',paint(c,W,H,r){const hy=H*.7;VP.sky(c,W,H,'#2a0f40','#120820',hy);
  VP.glow(c,W*.5,H*.2,H*.5,'#8a5cff',.35);
  c.fillStyle='#0c0614';c.beginPath();c.moveTo(W*.36,H);c.lineTo(W*.42,H*.08);c.lineTo(W*.58,H*.08);c.lineTo(W*.64,H);c.fill(); // 탑
  c.fillStyle='#1a0e2a';c.fillRect(W*.43,H*.08,W*.14,H*.92);
  c.strokeStyle=VP.rgba('#b48cff',.5);c.lineWidth=Math.max(1.5,W/500);
  for(let i=0;i<7;i++){c.beginPath();const y=H*(.15+i*.11);c.moveTo(W*.43,y);c.bezierCurveTo(W*.3,y+H*.06,W*.18,y-H*.02,0,y+H*.08*r());c.stroke();c.beginPath();c.moveTo(W*.57,y);c.bezierCurveTo(W*.7,y+H*.06,W*.84,y-H*.02,W,y+H*.08*r());c.stroke();} // 사슬
  for(let i=0;i<5;i++)VP.glow(c,W*.5,H*(.2+i*.16),W*.04,'#b48cff',.5);
  VP.fog(c,W,H,hy,'#2a1240',.6);}};
VNBG.forge={sky:['#5a5a66','#2a2826'],mote:'#ffb36b',paint(c,W,H,r){const hy=H*.66;VP.room(c,W,H,'#3a2a22','#2a1e16',hy);
  for(let i=0;i<9;i++)VP.pillar(c,W*(.1+i*.1),0,hy,W*.012,'#24180f');            // 나무 기둥
  c.fillStyle='#2a1c14';c.fillRect(0,H*.08,W,H*.03);
  c.fillStyle='#181210';c.fillRect(W*.62,hy-H*.34,W*.2,H*.34);c.fillStyle='#ff8a3a';c.fillRect(W*.66,hy-H*.2,W*.12,H*.12); // 화로
  VP.glow(c,W*.72,hy-H*.14,H*.45,'#ff7a2a',.55);
  c.fillStyle='#14100e';c.fillRect(W*.24,hy+H*.04,W*.12,H*.05);c.fillRect(W*.27,hy+H*.09,W*.06,H*.12); // 모루
  for(let i=0;i<6;i++){c.fillStyle='#3a3e46';c.fillRect(W*(.05+i*.035),H*(.25+r()*.08),W*.006,H*.22);} // 걸린 검
  c.fillStyle='rgba(180,200,230,.15)';c.fillRect(W*.06,H*.15,W*.14,H*.22);}};
VNBG.ark={sky:['#0a2346','#02060e'],mote:'#9fdcff',paint(c,W,H,r){const hy=H*.64;VP.room(c,W,H,'#0c2038','#081626',hy);
  VP.glow(c,W*.5,H*.35,H*.6,'#2a7ad8',.35);
  for(let i=0;i<7;i++){const x=W*(.14+i*.12);VP.pillar(c,x,H*.05,hy,W*.03,'#0a1a2e','#4ab0ff');}
  c.strokeStyle=VP.rgba('#59c8ff',.35);c.lineWidth=Math.max(1,W/700);
  for(let i=0;i<14;i++){c.beginPath();let x=r()*W,y=r()*hy;c.moveTo(x,y);for(let k=0;k<5;k++){r()<.5?x+=W*.05*(r()-.3):y+=H*.06*(r()-.3);c.lineTo(x,y);}c.stroke();} // 렐리움 회로
  VP.grid(c,W,H,hy,'#59c8ff',.18,10);c.fillStyle=VP.rgba('#bfe6ff',.25);c.fillRect(W*.4,H*.12,W*.2,H*.22);}};
VNBG.chamber={sky:['#03060c','#010204'],mote:'#58d6ff',paint(c,W,H,r){const hy=H*.55;c.fillStyle='#03060c';c.fillRect(0,0,W,H);
  VP.grid(c,W,H,hy,'#58d6ff',.45,14);c.strokeStyle=VP.rgba('#58d6ff',.2);c.lineWidth=1;
  for(let i=0;i<12;i++){const y=hy*(i/12);c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
  for(let i=0;i<10;i++){const x=W*(i/9);c.beginPath();c.moveTo(x,0);c.lineTo(W/2+(x-W/2)*.2,hy);c.stroke();}
  VP.glow(c,W/2,hy,W*.35,'#58d6ff',.25);
  for(let i=0;i<6;i++){c.fillStyle=VP.rgba('#58d6ff',.25);const x=W*(.15+r()*.7),h=H*(.1+r()*.12);c.fillRect(x,hy-h,W*.025,h);}}};
VNBG.plaza={sky:['#3a3266','#1a1424'],mote:'#ffd8a8',paint(c,W,H,r){const hy=H*.68;VP.sky(c,W,H,'#3a3266','#8a5a6a',hy);
  VP.glow(c,W*.5,hy,W*.5,'#ffb88a',.3);
  VP.skyline(c,W,H,hy,r,{col:'#2a2234',w0:.05,w1:.07,h0:.12,h1:.22,top:1,win:'#ffcf8a',gap:.01});
  VP.skyline(c,W,H,hy+H*.06,r,{col:'#1a1420',w0:.08,w1:.08,h0:.1,h1:.2,top:1,win:'#ffd8a0',gap:.02});
  VP.ground(c,W,H,hy+H*.06,'#2a2028','#120c12');
  c.strokeStyle='rgba(255,210,150,.5)';c.lineWidth=1;c.beginPath();c.moveTo(0,H*.42);c.quadraticCurveTo(W/2,H*.52,W,H*.4);c.stroke();
  for(let i=0;i<14;i++){const x=W*(i+.5)/14,y=H*.42+Math.sin(i/13*Math.PI)*H*.09;VP.glow(c,x,y,W*.02,'#ffb060',.9);} // 등불
  for(let i=0;i<5;i++){c.fillStyle='#3a2a2e';const x=W*(.1+i*.2);c.fillRect(x,hy+H*.1,W*.08,H*.05);c.fillStyle='#8a3a3a';c.fillRect(x-W*.01,hy+H*.06,W*.1,H*.04);} // 가판대
}};
function unityPaint(alert){return(c,W,H,r)=>{const hy=H*.64;VP.room(c,W,H,alert?'#3a1414':'#3a2618',alert?'#2a0e0e':'#2a1c12',hy);
  c.fillStyle='#120c08';c.fillRect(W*.3,H*.1,W*.4,H*.3);c.fillStyle=alert?'#c42a2a':'#2a3a4a';c.fillRect(W*.31,H*.115,W*.38,H*.27); // 대형 스크린
  if(alert){c.fillStyle='#ffd0c8';c.font=`bold ${H*.06|0}px sans-serif`;c.textAlign='center';c.fillText('WARNING',W*.5,H*.29);}
  VP.glow(c,W*.5,H*.25,W*.35,alert?'#ff3a3a':'#ffd8b0',alert?.45:.2);
  for(let i=0;i<4;i++)VP.pillar(c,W*(.08+i*.28),0,hy,W*.035,'#24160e',alert?'#ff5a4a':'#ffb070');
  for(let i=0;i<6;i++){VP.glow(c,W*(.1+i*.16),H*.04,W*.05,alert?'#ff4a3a':'#ffd8a0',.6);}
  c.fillStyle='#1c120c';c.fillRect(W*.15,hy+H*.08,W*.7,H*.05);
  if(alert){c.fillStyle='rgba(255,40,40,.12)';c.fillRect(0,0,W,H);}};}
VNBG.unity={sky:['#2b1c12','#0e0906'],mote:'#ffd8b0',paint:unityPaint(false)};
VNBG.alert={sky:['#2b1012','#0e0606'],mote:'#ff8a7a',paint:unityPaint(true)};
VNBG.outpost={sky:['#6a2a1a','#1a0c08'],mote:'#ffb090',paint(c,W,H,r){const hy=H*.66;VP.sky(c,W,H,'#3a120c','#b0482a',hy);
  VP.glow(c,W*.7,hy,W*.4,'#ff7a3a',.4);VP.gate(c,W*.24,H*.2,H*.1,'#ff8a5a');
  VP.skyline(c,W,H,hy,r,{col:'#2a120c',w0:.03,w1:.04,h0:.03,h1:.12,gap:.04});
  VP.ground(c,W,H,hy,'#3a1c12','#140806');
  c.fillStyle='#1a0c08';for(let i=0;i<3;i++){const x=W*(.15+i*.35);c.fillRect(x,hy-H*.28,W*.012,H*.3);c.fillRect(x-W*.03,hy-H*.3,W*.07,H*.04);} // 감시탑
  c.strokeStyle='#1a0c08';c.lineWidth=Math.max(2,W/400);c.beginPath();for(let x=0;x<W;x+=W*.03){c.moveTo(x,hy+H*.02);c.lineTo(x,hy-H*.05);}c.moveTo(0,hy-H*.04);c.lineTo(W,hy-H*.04);c.stroke();
  c.strokeStyle=VP.rgba('#ffb36b',.55);c.lineWidth=W/300;c.beginPath();c.ellipse(W*.55,hy+H*.02,W*.16,H*.2,0,Math.PI,0);c.stroke(); // 방어막
  VP.glow(c,W*.55,hy-H*.05,W*.06,'#ffcf7a',.8);VP.rubble(c,W,H,H*.98,r,'#120806',8,.08);}};
VNBG.cliff={sky:['#2a1240','#07040c'],mote:'#c8a8ff',paint(c,W,H,r){const hy=H*.72;VP.sky(c,W,H,'#120820','#3a1a52',hy);
  for(let i=0;i<60;i++){c.fillStyle=`rgba(255,240,255,${.3+r()*.6})`;c.fillRect(r()*W,r()*hy*.8,1.5,1.5);}
  VP.glow(c,W*.3,hy,W*.4,'#ff7a3a',.25); // 멀리 전장의 불빛
  VP.skyline(c,W,H,hy,r,{col:'#1a0e24',w0:.04,w1:.05,h0:.02,h1:.05});
  c.fillStyle='#08040c';c.beginPath();c.moveTo(W*.45,H);c.lineTo(W*.5,H*.8);c.lineTo(W*.65,H*.76);c.lineTo(W*.8,H*.74);c.lineTo(W,H*.7);c.lineTo(W,H);c.fill(); // 절벽
  VP.glow(c,W*.68,H*.68,W*.03,'#b07cff',.9);VP.glow(c,W*.82,H*.66,W*.03,'#9a7cff',.9);}};
VNBG.moles={sky:['#1d2129','#08090c'],mote:'#c0d0e8',paint(c,W,H,r){const hy=H*.6;VP.room(c,W,H,'#1e232c','#14181e',hy);
  c.fillStyle='#0c0e12';c.fillRect(W*.25,H*.1,W*.5,H*.26);c.fillStyle='#1a2a3a';c.fillRect(W*.26,H*.115,W*.48,H*.23);
  c.strokeStyle=VP.rgba('#7ab8ff',.6);c.lineWidth=1.5;c.beginPath();for(let i=0;i<20;i++){const x=W*(.27+i*.023),y=H*(.3-r()*.15);i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
  VP.glow(c,W*.5,H*.22,W*.3,'#7ab8ff',.2);
  c.fillStyle='#0e1014';c.beginPath();c.moveTo(W*.2,H*.95);c.lineTo(W*.36,hy+H*.05);c.lineTo(W*.64,hy+H*.05);c.lineTo(W*.8,H*.95);c.fill(); // 긴 회의 탁자
  c.strokeStyle=VP.rgba('#c0d0e8',.35);c.lineWidth=2;c.beginPath();c.moveTo(W*.36,hy+H*.05);c.lineTo(W*.64,hy+H*.05);c.stroke();
  for(let i=0;i<5;i++)VP.glow(c,W*(.15+i*.175),H*.03,W*.06,'#c0d0e8',.4);}};
function wastePaint(ph){return(c,W,H,r)=>{const hy=H*.66;VP.sky(c,W,H,ph?'#1a0626':'#140c22',ph?'#6a2a8a':'#4a3466',hy);
  VP.gate(c,W*.5,H*.2,H*.13,ph?'#e3b8ff':'#c084fc');
  if(ph){c.strokeStyle=VP.rgba('#e3b8ff',.35);c.lineWidth=W/500;for(let i=0;i<6;i++){c.beginPath();c.ellipse(W*.5,H*.2,H*(.2+i*.06),H*(.06+i*.02),0,0,Math.PI*2);c.stroke();}}
  VP.rubble(c,W,H,hy,r,'#1e1428',18,.07);VP.ground(c,W,H,hy,'#24182e','#0c0812');
  VP.rubble(c,W,H,H*.82,r,'#160e1e',10,.1);
  for(let i=0;i<5;i++){c.fillStyle='#120a18';const x=W*r();c.save();c.translate(x,hy);c.rotate((r()-.5)*.6);c.fillRect(-W*.004,-H*.2,W*.008,H*.2);c.restore();} // 꺾인 철골
  if(ph)for(let i=0;i<20;i++){c.fillStyle=VP.rgba('#efe6ff',.7);const x=r()*W,y=r()*hy*.9;c.save();c.translate(x,y);c.rotate(r()*3);c.fillRect(0,0,W*.025,1.5);c.restore();} // 떠오른 금속 조각
  VP.fog(c,W,H,hy,ph?'#3a1a52':'#2a1e3e',.55);}; }
VNBG.waste={sky:['#2a1a3e','#0a0610'],mote:'#c8b0e8',paint:wastePaint(false)};
VNBG.phasis={sky:['#4a1866','#0e0614'],mote:'#e3b8ff',paint:wastePaint(true)};
function kenobaPaint(nel){return(c,W,H,r)=>{const hy=H*.64;VP.sky(c,W,H,nel?'#1e1e26':'#5a5a62',nel?'#4a4a56':'#9a9aa2',hy);
  if(nel){c.strokeStyle='#f4f2fa';c.lineWidth=W/260;c.beginPath();let x=W*.1,y=H*.18;c.moveTo(x,y);while(x<W*.9){x+=W*(.04+r()*.05);y=H*(.14+r()*.1);c.lineTo(x,y);}c.stroke(); // 갈라진 하늘
    VP.glow(c,W*.5,H*.17,W*.5,'#e8e4f4',.25);c.strokeStyle='#08080c';c.lineWidth=H*.025;c.beginPath();c.arc(W*.5,H*.3,H*.09,0,Math.PI*2);c.stroke();VP.glow(c,W*.5,H*.3,H*.14,'#c8c0e0',.25);}
  for(let i=0;i<12;i++){const x=r()*W,y=H*(.1+r()*.35),s=W*(.01+r()*.03);c.fillStyle=nel?'#2a2a32':'#6a6a72';c.beginPath();c.moveTo(x-s,y);c.lineTo(x,y-s*.6);c.lineTo(x+s,y);c.lineTo(x+s*.3,y+s*.9);c.fill();} // 떠다니는 바위
  VP.skyline(c,W,H,hy,r,{col:nel?'#1a1a20':'#4a4a52',w0:.02,w1:.05,h0:.03,h1:.2,gap:.06});
  VP.ground(c,W,H,hy,nel?'#2a2a30':'#6a6a70',nel?'#0c0c10':'#2a2a2e');VP.rubble(c,W,H,H*.9,r,nel?'#18181c':'#3a3a40',9,.07);
  VP.fog(c,W,H,hy,nel?'#3a3a44':'#b0b0b8',.6);}; }
VNBG.kenoba={sky:['#6a6a72','#1a1a20'],mote:'#e8e8f0',paint:kenobaPaint(false)};
VNBG.nelitas={sky:['#3a3a44','#08080c'],mote:'#e8e4f4',paint:kenobaPaint(true)};
VNBG.road={sky:['#1a2440','#05070e'],mote:'#c8d8ff',paint(c,W,H,r){const hy=H*.6;VP.sky(c,W,H,'#060a18','#3a4a70',hy);
  VP.glow(c,W*.5,hy,W*.5,'#8aa8e0',.25);for(let i=0;i<50;i++){c.fillStyle=`rgba(220,230,255,${.2+r()*.5})`;c.fillRect(r()*W,r()*hy*.7,1.2,1.2);}
  VP.skyline(c,W,H,hy,r,{col:'#0c1020',w0:.04,w1:.06,h0:.03,h1:.1,gap:.03});VP.ground(c,W,H,hy,'#141a28','#06080e');
  c.fillStyle='#1c2230';c.beginPath();c.moveTo(W*.46,hy);c.lineTo(W*.54,hy);c.lineTo(W*.85,H);c.lineTo(W*.15,H);c.fill(); // 도로
  c.strokeStyle='rgba(255,230,160,.4)';c.lineWidth=W/300;c.setLineDash([W*.02,W*.02]);c.beginPath();c.moveTo(W*.5,hy);c.lineTo(W*.5,H);c.stroke();c.setLineDash([]);
  for(const [x,y,s] of [[.34,.66,.13],[.64,.63,.09],[.52,.61,.05]]){c.fillStyle='#0a0c12';c.fillRect(W*x-W*s/2,H*y-W*s*.35,W*s,W*s*.4);c.fillRect(W*x-W*s*.3,H*y-W*s*.6,W*s*.6,W*s*.28); // 수송 차량
    VP.glow(c,W*x-W*s*.35,H*y-W*s*.15,W*s*.35,'#fff2c8',.7);VP.glow(c,W*x+W*s*.35,H*y-W*s*.15,W*s*.35,'#fff2c8',.7);}
  VP.fog(c,W,H,hy,'#3a4a70',.4);}};
VNBG.ashcadia={sky:['#5a0a18','#0c0306'],mote:'#ff8a9a',paint(c,W,H,r){const hy=H*.66;VP.sky(c,W,H,'#2a0408','#8a1a2a',hy);
  c.strokeStyle='#ffd0d8';c.lineWidth=W/250;c.beginPath();let x=W*.2,y=H*.15;c.moveTo(x,y);while(x<W*.8){x+=W*.05;y=H*(.1+r()*.1);c.lineTo(x,y);}c.stroke();VP.glow(c,W*.5,H*.14,W*.4,'#ff3a5a',.35);
  VP.skyline(c,W,H,hy,r,{col:'#1a0a0e',w0:.03,w1:.05,h0:.08,h1:.25,gap:.02});VP.ground(c,W,H,hy,'#2a1216','#0c0406');VP.fog(c,W,H,hy,'#5a1424',.5);}};
VNBG.altar={sky:['#3a3c44','#0a0a0e'],mote:'#b8bccb',paint(c,W,H,r){const hy=H*.66;VP.sky(c,W,H,'#14141a','#5a5c66',hy);
  for(let i=0;i<20;i++){c.fillStyle='#101014';const x=r()*W,h=H*(.05+r()*.15);c.fillRect(x,hy-h,W*.005,h);}
  VP.ground(c,W,H,hy,'#2a2c32','#0c0c10');c.strokeStyle=VP.rgba('#c8ccda',.4);c.lineWidth=2;c.beginPath();c.ellipse(W*.5,hy+H*.12,W*.3,H*.08,0,0,Math.PI*2);c.stroke();VP.fog(c,W,H,hy,'#5a5c66',.5);}};

/* ---------- 그리기 ---------- */
const VN={key:null,base:null,W:0,H:0,t:0,motes:[],cv:null,cx:null,
  init(){this.cv=document.getElementById('vn');if(this.cv)this.cx=this.cv.getContext('2d');},
  on(v){if(!this.cv)this.init();if(this.cv)this.cv.classList.toggle('hide',!v);},
  build(key){
    const dpr=Math.min(1.5,window.devicePixelRatio||1),W=Math.round(innerWidth*dpr),H=Math.round(innerHeight*dpr);
    this.cv.width=W;this.cv.height=H;this.W=W;this.H=H;this.key=key;
    const b=document.createElement('canvas');b.width=Math.round(W*1.08);b.height=Math.round(H*1.08); // 살짝 크게 그려 천천히 움직인다
    const c=b.getContext('2d'),r=PR(key.split('').reduce((s,ch)=>s+ch.charCodeAt(0)*7,13));
    const d=VNBG[key]||VNBG.__def(key);
    d.paint(c,b.width,b.height,r);VP.grain(c,b.width,b.height,r);VP.vignette(c,b.width,b.height,.55);
    this.base=b;this.mote=d.mote||'#ffffff';
    this.motes=[];for(let i=0;i<46;i++)this.motes.push([Math.random(),Math.random(),.3+Math.random()*.7,Math.random()*9]);
  },
  draw(key,dt){
    if(!this.cx)return;
    const dpr=Math.min(1.5,window.devicePixelRatio||1);
    if(key!==this.key||Math.round(innerWidth*dpr)!==this.W||Math.round(innerHeight*dpr)!==this.H)this.build(key);
    this.t+=dt;const c=this.cx,W=this.W,H=this.H,t=this.t,b=this.base;
    const ox=(b.width-W)/2*(1+Math.sin(t*.07)),oy=(b.height-H)/2*(1+Math.cos(t*.05)*.6);
    c.drawImage(b,-ox,-oy);
    const m=hex(this.mote);c.fillStyle=`rgb(${m[0]*255|0},${m[1]*255|0},${m[2]*255|0})`;
    for(const p of this.motes){const y=((p[1]-t*.012*p[2])%1+1)%1,x=p[0]+Math.sin(t*.4+p[3])*.01;c.globalAlpha=.25+.35*Math.sin(t+p[3])**2;c.fillRect(x*W,y*H,p[2]*2.2*dpr,p[2]*2.2*dpr);}
    c.globalAlpha=1;
  },
};
/* 따로 그림이 없는 배경: backgrounds.js 의 하늘색으로 기본 풍경 */
VNBG.__def=key=>{const bg=BACKGROUNDS[key],s=(bg&&bg.cfg&&bg.cfg.sky)||['#1a1426','#06040a'];
  return{mote:'#ffffff',paint(c,W,H,r){const hy=H*.66;VP.sky(c,W,H,s[1],s[0],hy);VP.skyline(c,W,H,hy,r,{col:VP.mix(s[1],'#000000',.4),w0:.03,w1:.06,h0:.04,h1:.16,gap:.03});VP.ground(c,W,H,hy,VP.mix(s[0],'#000000',.5),'#050408');VP.fog(c,W,H,hy,s[0],.4);}};};
