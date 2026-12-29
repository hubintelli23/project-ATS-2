/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.14.0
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

/* ================= 제 3막 ~ 엔딩 배경 (v0.14.0 · 전체 스토리) ================= */
function vnOut(o){return(c,W,H,r)=>{const hy=H*(o.hy||.64);VP.sky(c,W,H,o.sky[0],o.sky[1],hy);if(o.glow)VP.glow(c,W*.5,hy*.6,W*.5,o.glow,.3);
  if(o.stars)for(let i=0;i<o.stars;i++){c.fillStyle=`rgba(255,255,255,${.2+r()*.6})`;c.fillRect(r()*W,r()*hy*.8,1.4,1.4);}
  if(o.pre)o.pre(c,W,H,r,hy);
  if(o.line!==false)VP.skyline(c,W,H,hy,r,{col:o.line||'#0c0a12',w0:.03,w1:.05,h0:.03,h1:o.lh||.12,gap:.04,top:o.top,win:o.win});
  VP.ground(c,W,H,hy,o.g[0],o.g[1]);if(o.rub)VP.rubble(c,W,H,H*.92,r,o.rub,8,.07);if(o.post)o.post(c,W,H,r,hy);VP.fog(c,W,H,hy,o.fog||o.sky[1],.5);};}
function vnRoom(o){return(c,W,H,r)=>{const hy=H*(o.hy||.64);VP.room(c,W,H,o.wall,o.floor,hy);if(o.glow)VP.glow(c,W*.5,H*.3,W*.45,o.glow,.25);if(o.post)o.post(c,W,H,r,hy);};}
const VNX={
  screen(c,x,y,w,h,col){c.fillStyle='#08080c';c.fillRect(x-w*.02,y-h*.04,w*1.04,h*1.08);c.fillStyle=col;c.fillRect(x,y,w,h);VP.glow(c,x+w/2,y+h/2,w*.7,col,.25);},
  lightPillar(c,W,H,x,col,w){c.fillStyle=VP.grad(c,x-w,0,x+w,0,[[0,VP.rgba(col,0)],[.5,VP.rgba(col,.85)],[1,VP.rgba(col,0)]]);c.fillRect(x-w,0,w*2,H);VP.glow(c,x,H*.62,w*3,col,.5);},
  floatRuins(c,W,H,r,n,col){for(let i=0;i<n;i++){const x=r()*W,y=H*(.1+r()*.5),w=W*(.02+r()*.05),h=w*(1.5+r()*3);c.save();c.translate(x,y);c.rotate((r()-.5)*.8);c.fillStyle=col;c.fillRect(-w/2,-h/2,w,h);c.fillStyle='rgba(255,220,150,.35)';for(let k=0;k<3;k++)c.fillRect(-w*.3,-h/2+h*(.2+k*.25),w*.15,h*.06);c.restore();}},
  cubes(c,W,H,r,hy,col,edge){for(let i=0;i<16;i++){const x=r()*W,s=W*(.03+r()*.08),y=hy-s*(.2+r()*.8);c.fillStyle=col;c.fillRect(x,y,s,s);c.fillStyle=edge;c.fillRect(x,y,s,s*.08);}},
  ring(c,x,y,R,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,R,0,Math.PI*2);c.stroke();},
  gear(c,x,y,R,col){c.fillStyle=col;c.beginPath();for(let i=0;i<24;i++){const a=i/24*Math.PI*2,rr=i%2?R:R*1.15;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}c.fill();c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.arc(x,y,R*.35,0,Math.PI*2);c.fill();},
};
VNBG.vehicle={mote:'#b8a8e0',paint:vnRoom({wall:'#1a1822',floor:'#0e0c12',hy:.7,post(c,W,H,r,hy){for(let i=0;i<3;i++){const x=W*(.12+i*.28);c.fillStyle=VP.grad(c,0,H*.15,0,H*.45,[[0,'#3a2050'],[1,'#7a4a8a']]);c.fillRect(x,H*.15,W*.2,H*.28);c.strokeStyle='#05040a';c.lineWidth=W/150;c.strokeRect(x,H*.15,W*.2,H*.28);}
  c.fillStyle='#08070c';c.fillRect(0,hy-H*.08,W,H*.1);for(let i=0;i<20;i++)VP.glow(c,W*(.05+i*.05),hy-H*.03,W*.006,'#9fdcff',.8);}})};
VNBG.slepnir={mote:'#9fdcff',paint:vnRoom({wall:'#0c0e14',floor:'#06070a',hy:.66,post(c,W,H,r,hy){c.fillStyle=VP.grad(c,0,H*.08,0,H*.42,[[0,'#1a1028'],[1,'#4a2a3a']]);c.beginPath();c.moveTo(W*.12,H*.42);c.lineTo(W*.22,H*.08);c.lineTo(W*.78,H*.08);c.lineTo(W*.88,H*.42);c.fill();
  c.strokeStyle='#05060a';c.lineWidth=W/90;c.stroke();for(let i=0;i<4;i++)VNX.screen(c,W*(.14+i*.19),H*.48,W*.15,H*.11,i%2?'#1a6a9a':'#2a3a5a');
  for(let i=0;i<30;i++)VP.glow(c,W*(.1+r()*.8),H*(.62+r()*.06),W*.004,r()<.3?'#ff5a5a':'#5af0ff',.9);}})};
VNBG.maint={mote:'#c8e8ff',paint:vnRoom({wall:'#1c2630',floor:'#10161c',glow:'#7ab8ff',post(c,W,H,r,hy){for(let i=0;i<5;i++){const x=W*(.1+i*.2);c.fillStyle='#0a0e14';c.fillRect(x-W*.04,H*.18,W*.08,hy-H*.18);c.strokeStyle=VP.rgba('#59c8ff',.6);c.lineWidth=2;c.strokeRect(x-W*.04,H*.18,W*.08,hy-H*.18);VP.glow(c,x,H*.3,W*.03,'#59c8ff',.7);}
  for(let i=0;i<6;i++)VP.glow(c,W*r(),hy-H*r()*.2,W*(.08+r()*.1),'#dfe8f0',.25);}})}; // 냉각 증기
VNBG.lounge={mote:'#ffe0c0',paint:vnRoom({wall:'#2a2026',floor:'#1a1418',glow:'#ffd0a0',post(c,W,H,r,hy){VNX.screen(c,W*.3,H*.12,W*.4,H*.26,'#1a3a5a');c.fillStyle='#120c10';c.fillRect(W*.2,hy+H*.06,W*.25,H*.08);c.fillRect(W*.55,hy+H*.06,W*.25,H*.08);
  for(let i=0;i<3;i++)VP.glow(c,W*(.2+i*.3),H*.05,W*.06,'#ffd8a8',.6);c.fillStyle='rgba(255,240,220,.6)';c.fillRect(W*.47,hy+H*.04,W*.03,H*.03);}})};
VNBG.hangar={mote:'#ff9a8a',paint:vnRoom({wall:'#1e1414',floor:'#120c0c',hy:.62,post(c,W,H,r,hy){VNX.screen(c,W*.32,H*.1,W*.36,H*.22,'#3a0a0e');c.strokeStyle='#ff4a4a';c.lineWidth=2;c.beginPath();for(let i=0;i<30;i++){const x=W*(.33+i*.0117),y=H*(.21+Math.sin(i*.9)*.06*r());i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
  for(let i=0;i<6;i++)VP.glow(c,W*(.05+i*.18),H*.04,W*.04,'#ff3a3a',.7);c.fillStyle='#0a0808';c.beginPath();c.moveTo(W*.3,hy+H*.2);c.lineTo(W*.38,hy-H*.05);c.lineTo(W*.62,hy-H*.05);c.lineTo(W*.7,hy+H*.2);c.fill(); // 슬레이프니르
  c.fillStyle='rgba(255,40,40,.1)';c.fillRect(0,0,W,H);}})};
VNBG.registry_sq={mote:'#c0d8ff',paint:vnOut({sky:['#0a1830','#3a5878'],g:['#3a4250','#12161c'],line:'#0e1622',lh:.2,top:1,win:'#8ad0ff',post(c,W,H,r,hy){VP.grid(c,W,H,hy,'#9ac0e0',.25,10);c.strokeStyle=VP.rgba('#c0d8ff',.4);c.lineWidth=2;c.beginPath();c.ellipse(W*.5,hy+H*.15,W*.25,H*.06,0,0,Math.PI*2);c.stroke();}})};
VNBG.tabula_field={mote:'#d0a8ff',paint:vnOut({sky:['#1a0a2a','#5a3a7a'],g:['#2a1a36','#0c0812'],line:'#140a1e',fog:'#6a4a8a',rub:'#1a0e24',pre(c,W,H,r,hy){c.fillStyle='rgba(230,220,255,.6)';c.font=`${H*.04|0}px serif`;for(let i=0;i<18;i++)c.fillText('▍▌▍▎▌'.slice(0,1+(r()*4|0)),r()*W,r()*hy);}})};
VNBG.hourglass={mote:'#ffe0a0',paint:vnOut({sky:['#4a3a2a','#d8a060'],g:['#b08050','#4a3020'],line:false,hy:.68,pre(c,W,H,r,hy){const x=W*.62,y=H*.3,s=H*.16;c.save();c.translate(x,y);c.rotate(.35);c.fillStyle='rgba(255,240,210,.35)';c.beginPath();c.moveTo(-s,-s*1.4);c.lineTo(s,-s*1.4);c.lineTo(0,0);c.lineTo(s,s*1.4);c.lineTo(-s,s*1.4);c.lineTo(0,0);c.fill();c.strokeStyle='#5a3a1a';c.lineWidth=s*.08;c.stroke();c.restore();VP.glow(c,x,y,s*2.5,'#ffd890',.3);
  c.fillStyle='rgba(255,230,190,.25)';for(let i=0;i<5;i++){const xx=W*r();c.fillRect(xx,hy-H*.12,W*.01,H*.12);}},post(c,W,H,r,hy){c.fillStyle='#8a6038';for(let i=0;i<4;i++){c.beginPath();c.ellipse(W*r(),hy+H*.06+i*H*.05,W*.3,H*.03,0,0,Math.PI*2);c.fill();}}})};
VNBG.causal_tower={mote:'#ffe8b0',paint:vnOut({sky:['#2a2018','#8a6a40'],g:['#4a3a28','#1a120a'],line:false,pre(c,W,H,r,hy){c.fillStyle='#1a120a';c.fillRect(W*.4,H*.05,W*.2,hy);for(let i=0;i<5;i++)VNX.gear(c,W*(.38+(i%2)*.24),H*(.15+i*.1),H*(.05+r()*.04),'#3a2a18');VP.glow(c,W*.5,H*.2,W*.2,'#ffd080',.3);}})};
VNBG.waste4={mote:'#d8d8e0',paint:vnOut({sky:['#2a2a30','#6a6a74'],g:['#3a3a40','#101014'],line:'#1a1a20',lh:.08,rub:'#202026',fog:'#8a8a94',pre(c,W,H,r,hy){for(let i=0;i<14;i++){c.fillStyle='#16161a';const x=W*r(),h=H*(.04+r()*.1);c.fillRect(x,hy-h,W*.006,h);c.fillRect(x-W*.012,hy-h,W*.03,H*.008);}}})}; // 묘비 같은 철골
VNBG.waste3_wall={mote:'#ffc8a0',paint:vnOut({sky:['#3a1a10','#c06a3a'],g:['#3a2418','#120806'],line:false,rub:'#1a0c06',pre(c,W,H,r,hy){c.fillStyle='#1a1418';c.fillRect(0,hy-H*.32,W,H*.32);for(let i=0;i<20;i++){c.fillStyle='#24202a';c.fillRect(W*i/20,hy-H*.32,W*.008,H*.32);}c.fillStyle='rgba(255,120,60,.35)';for(let i=0;i<6;i++){c.beginPath();c.arc(W*r(),hy-H*.32*r(),W*.03,0,Math.PI*2);c.fill();}VP.glow(c,W*.5,hy-H*.2,W*.4,'#ff7a3a',.3);}})};
function refinery(red){return vnOut({sky:red?['#1a0408','#5a1424']:['#06101c','#1a3a5a'],g:red?['#2a0a10','#0c0204']:['#0e1a26','#04080c'],line:false,pre(c,W,H,r,hy){for(let i=0;i<7;i++){const x=W*(.08+i*.14),h=H*(.3+r()*.3);c.fillStyle='#0a0e14';c.fillRect(x,hy-h,W*.06,h);c.fillStyle=i%2?(red?'#ff3a4a':'#4ab0ff'):(red?'#c02a3a':'#ff6a4a');c.fillRect(x+W*.025,hy-h,W*.01,h);VP.glow(c,x+W*.03,hy-h*.5,W*.05,red?'#ff3a4a':'#4ab0ff',.4);}
  c.strokeStyle=red?'rgba(255,60,80,.5)':'rgba(90,200,255,.5)';c.lineWidth=W/200;for(let i=0;i<4;i++){c.beginPath();c.moveTo(0,H*(.2+i*.08));c.bezierCurveTo(W*.3,H*(.1+i*.1),W*.7,H*(.3+i*.05),W,H*(.18+i*.08));c.stroke();}
  if(red){c.fillStyle='rgba(255,80,90,.55)';c.font=`bold ${H*.035|0}px monospace`;for(let i=0;i<14;i++)c.fillText(['ERR','#@!','삭제','NULL','▒▒'][i%5],W*r(),H*r()*.6);}}});}
VNBG.refinery={mote:'#8ad8ff',paint:refinery(false)};VNBG.refinery_red={mote:'#ff8a9a',paint:refinery(true)};
VNBG.monolith={mote:'#ffffff',paint:vnOut({sky:['#8a9aae','#e8eef4'],g:['#c8ced6','#7a828c'],line:false,fog:'#e8eef4',pre(c,W,H,r,hy){VNX.cubes(c,W,H,r,hy,'#f4f6f8','#c8ced6');c.fillStyle='#5a6270';c.fillRect(W*.42,hy-H*.3,W*.16,H*.3);c.fillStyle='#9fdcff';c.fillRect(W*.495,hy-H*.3,W*.01,H*.3);}})};
VNBG.maze={mote:'#9ff0e0',paint:vnOut({sky:['#04141a','#0a3a3a'],g:['#0a2224','#020808'],line:false,pre(c,W,H,r,hy){for(let i=0;i<9;i++){const x=W*(i/8),h=H*(.3+r()*.25);c.fillStyle='#061a1c';c.fillRect(x-W*.05,hy-h,W*.1,h);c.strokeStyle='rgba(120,240,220,.4)';c.lineWidth=1.5;c.strokeRect(x-W*.05,hy-h,W*.1,h);}
  c.strokeStyle='rgba(160,255,230,.35)';for(let i=0;i<8;i++){c.beginPath();c.moveTo(W*r(),0);c.quadraticCurveTo(W*r(),H*.3,W*r(),hy);c.stroke();}}})};
VNBG.ark_gate={mote:'#c8e0ff',paint:vnOut({sky:['#0a1426','#3a5a8a'],g:['#2a3444','#0c1016'],line:false,pre(c,W,H,r,hy){c.fillStyle='#141c2a';c.fillRect(W*.2,H*.05,W*.6,hy-H*.05);c.fillStyle='#0a0e16';c.fillRect(W*.35,H*.15,W*.3,hy-H*.15);
  c.strokeStyle='rgba(255,230,160,.7)';c.lineWidth=W/300;for(let i=0;i<6;i++){c.beginPath();c.arc(W*.5,H*.4,H*(.06+i*.04),0,Math.PI*2);c.stroke();}VP.glow(c,W*.5,H*.4,W*.25,'#ffe0a0',.35);}})};
VNBG.flesh={mote:'#ff8a8a',paint:vnOut({sky:['#1a0406','#6a1a1e'],g:['#3a0e10','#0c0204'],line:false,fog:'#8a2a2e',pre(c,W,H,r,hy){for(let i=0;i<16;i++){c.strokeStyle=r()<.5?'#5a1418':'#e8d8c8';c.lineWidth=W*(.008+r()*.012);c.beginPath();const x=W*r();c.moveTo(x,hy);c.bezierCurveTo(x+W*(r()-.5)*.2,hy-H*.3,x+W*(r()-.5)*.3,hy-H*.5,x+W*(r()-.5)*.2,hy-H*(.3+r()*.4));c.stroke();}}})};
VNBG.time_collapse={mote:'#e8e0d0',paint:vnOut({sky:['#14121a','#4a4452'],g:['#2a2630','#0a080c'],line:'#0e0c12',rub:'#1a181e',pre(c,W,H,r,hy){for(let i=0;i<5;i++){const x=W*(.15+r()*.7),y=H*(.12+r()*.3),R=H*(.04+r()*.08);VNX.ring(c,x,y,R,'rgba(230,220,200,.6)',2);c.strokeStyle='rgba(230,220,200,.6)';c.beginPath();c.moveTo(x,y);c.lineTo(x+R*.7*Math.cos(r()*6),y+R*.7*Math.sin(r()*6));c.stroke();}
  c.strokeStyle='#f0e8e0';c.lineWidth=W/400;for(let i=0;i<4;i++){c.beginPath();let x=W*r(),y=0;c.moveTo(x,y);while(y<hy){y+=H*.05;x+=W*(r()-.5)*.04;c.lineTo(x,y);}c.stroke();}}})};
VNBG.rooftop={mote:'#c8a8ff',paint:vnOut({sky:['#0a0618','#3a2058'],g:['#2a2632','#0e0c12'],line:'#120e1a',lh:.1,stars:70,hy:.7,win:'#ffd8a0',pre(c,W,H,r,hy){VP.gate(c,W*.7,H*.2,H*.09,'#b48cff');},post(c,W,H,r,hy){c.fillStyle='#16141c';c.fillRect(0,hy-H*.02,W,H*.03);for(let i=0;i<12;i++)c.fillRect(W*i/11,hy-H*.08,W*.004,H*.08);}})};
VNBG.kairum={mote:'#c8a8ff',paint:vnOut({sky:['#04020a','#1a0e2a'],g:['#0a0612','#000000'],line:false,stars:40,pre(c,W,H,r,hy){VNX.floatRuins(c,W,H,r,16,'#1a1424');VP.glow(c,W*.5,H*.4,W*.3,'#7a4ab0',.25);}})};
function sinBg(sky,g,mote,pre){return{mote,paint:vnOut({sky,g,line:false,pre:(c,W,H,r,hy)=>{VNX.floatRuins(c,W,H,r,8,'rgba(0,0,0,.55)');pre(c,W,H,r,hy);}})};}
VNBG.nest_greed=sinBg(['#1a0a24','#6a3a1a'],['#2a1a10','#080402'],'#ffd080',(c,W,H,r,hy)=>{VP.glow(c,W*.35,H*.25,H*.25,'#ffd080',.7);c.fillStyle='#3a1a5a';c.beginPath();c.arc(W*.42,H*.27,H*.17,0,Math.PI*2);c.fill();c.fillStyle='#000';c.beginPath();c.arc(W*.42,H*.27,H*.06,0,Math.PI*2);c.fill();});
VNBG.pillar_sloth=sinBg(['#3a3a40','#7a7a80'],['#4a4a50','#1a1a1e'],'#d0d0d8',(c,W,H,r,hy)=>{c.fillStyle='#24242a';c.fillRect(W*.44,0,W*.12,hy);for(let i=0;i<8;i++){c.fillStyle='rgba(200,200,190,.5)';c.beginPath();c.ellipse(W*r(),hy-H*(.05+r()*.3),W*.02,H*.06,0,0,Math.PI*2);c.fill();}VP.glow(c,W*.5,hy*.5,W*.6,'#c8c8d0',.4);});
VNBG.pillar_wrath=sinBg(['#2a0404','#a02a10'],['#3a0a06','#0c0202'],'#ffb060',(c,W,H,r,hy)=>{c.fillStyle='#1a0404';c.fillRect(W*.44,0,W*.12,hy);for(let i=0;i<14;i++)VP.glow(c,W*r(),hy-H*r()*.25,W*(.04+r()*.08),r()<.5?'#ff5a1a':'#ffb030',.6);});
VNBG.rose_lust=sinBg(['#2a0a20','#a04a8a'],['#3a1230','#0c0408'],'#ffb0e0',(c,W,H,r,hy)=>{VP.glow(c,W*.5,H*.3,W*.4,'#ff8ad0',.3);for(let i=0;i<22;i++){const x=W*r(),y=hy-H*r()*.3,s=H*(.015+r()*.025);c.fillStyle=r()<.7?'#c02a5a':'#ff8ab0';for(let k=0;k<5;k++){c.beginPath();c.arc(x+Math.cos(k*1.26)*s*.6,y+Math.sin(k*1.26)*s*.6,s*.6,0,Math.PI*2);c.fill();}}});
VNBG.feast_glut=sinBg(['#1a1006','#6a4a1a'],['#2a1a0a','#0a0602'],'#ffd8a0',(c,W,H,r,hy)=>{c.fillStyle='#3a2010';c.fillRect(W*.1,hy-H*.06,W*.8,H*.06);c.fillStyle='#e8d0a0';c.fillRect(W*.1,hy-H*.065,W*.8,H*.008);for(let i=0;i<10;i++){c.fillStyle=['#a03a1a','#d0a040','#6a2a10'][i%3];c.beginPath();c.ellipse(W*(.14+i*.08),hy-H*.08,W*.025,H*.02,0,0,Math.PI*2);c.fill();}for(let i=0;i<5;i++)VP.glow(c,W*(.15+i*.18),H*.12,W*.05,'#ffd890',.6);});
VNBG.gold_pride=sinBg(['#2a2008','#a08040'],['#4a3a1a','#100a04'],'#ffe8a0',(c,W,H,r,hy)=>{for(let i=0;i<6;i++){const x=W*(.1+i*.16),h=H*(.25+r()*.25);c.fillStyle='#e8e0d0';c.fillRect(x,hy-h,W*.04,h);c.fillStyle='#c0a050';c.fillRect(x-W*.008,hy-h,W*.056,H*.02);}VP.glow(c,W*.5,H*.2,W*.4,'#ffd860',.35);});
VNBG.mirror_envy=sinBg(['#021418','#0a5a5a'],['#043030','#000808'],'#9ff0e8',(c,W,H,r,hy)=>{for(let i=0;i<8;i++){const x=W*(.06+i*.12),h=H*(.25+r()*.2);c.fillStyle='rgba(160,240,230,.18)';c.fillRect(x,hy-h,W*.07,h);c.strokeStyle='rgba(200,255,250,.5)';c.lineWidth=2;c.strokeRect(x,hy-h,W*.07,h);}});
VNBG.exit_light={mote:'#fff8e0',paint:vnOut({sky:['#04020a','#1a1030'],g:['#100a1a','#000000'],line:false,pre(c,W,H,r,hy){VNX.floatRuins(c,W,H,r,12,'#120c1c');c.fillStyle='#fffaf0';c.beginPath();let x=W*.35;c.moveTo(x,0);while(x<W*.65){x+=W*.03;c.lineTo(x,H*.03*r());}c.lineTo(W*.65,0);c.fill();VNX.lightPillar(c,W,H,W*.5,'#fff4d0',W*.07);}})};
VNBG.north_line={mote:'#ffffff',paint:vnOut({sky:['#4a5a7a','#d8e4f0'],g:['#e0e8f0','#8a98aa'],line:'#5a6a80',lh:.06,fog:'#ffffff',pre(c,W,H,r,hy){VNX.lightPillar(c,W,H,W*.5,'#fff0c0',W*.05);VP.glow(c,W*.5,H*.2,W*.5,'#ffe8a0',.3);}})};
VNBG.east_line={mote:'#dfe0ea',paint:vnOut({sky:['#5a5c66','#b8bcc8'],g:['#6a6e78','#2a2c32'],line:'#3a3c44',lh:.1,fog:'#d0d2dc',post(c,W,H,r,hy){for(let i=0;i<5;i++)VP.glow(c,W*r(),hy-H*.05,W*.3,'#e0e2ea',.35);}})};
VNBG.aither_light={mote:'#fff0c0',paint:vnOut({sky:['#2a2a3a','#a09a80'],g:['#5a5850','#1a1a18'],line:'#22222a',lh:.14,top:1,pre(c,W,H,r,hy){VNX.lightPillar(c,W,H,W*.5,'#fff0b0',W*.1);c.strokeStyle='rgba(255,240,180,.4)';c.lineWidth=2;VP.grid(c,W,H,hy*.9,'#ffe8a0',.15,12);}})};
VNBG.white_garden={mote:'#ffffff',paint:vnOut({sky:['#c8ccd8','#f4f6fa'],g:['#e8eaf0','#a8acb8'],line:false,fog:'#ffffff',pre(c,W,H,r,hy){VNX.cubes(c,W,H,r,hy,'#ffffff','#d0d4e0');for(let i=0;i<5;i++){c.fillStyle='#f0f2f8';const x=W*(.1+i*.2);c.beginPath();c.moveTo(x,hy);c.lineTo(x+W*.05,hy-H*(.3+r()*.2));c.lineTo(x+W*.1,hy);c.fill();}VP.gate(c,W*.5,H*.15,H*.08,'#ffffff');}})};
VNBG.decay={mote:'#a8a8b0',paint:vnOut({sky:['#0a0a0c','#3a383c'],g:['#24222a','#060608'],line:'#16141a',lh:.16,rub:'#100e12',pre(c,W,H,r,hy){c.fillStyle='rgba(180,180,190,.25)';for(let i=0;i<200;i++)c.fillRect(W*r(),H*r(),2,2);VP.glow(c,W*.5,H*.25,W*.3,'#4a4250',.5);}})};
VNBG.ash_wall={mote:'#ffd8c0',paint:vnOut({sky:['#2a1a2a','#d08a6a'],g:['#3a3036','#141014'],line:'#1a1418',lh:.18,top:1,win:'#ffd090',hy:.72,post(c,W,H,r,hy){c.fillStyle='#201a1e';c.fillRect(0,hy+H*.04,W,H*.24);for(let i=0;i<16;i++)c.fillRect(W*i/15-W*.015,hy,W*.03,H*.05);}})};
VNBG.end_a={mote:'#fff0c0',paint:vnOut({sky:['#2a2008','#e8d090'],g:['#c8b080','#4a3a20'],line:'#8a7040',lh:.2,top:1,pre(c,W,H,r,hy){for(let i=0;i<5;i++){c.strokeStyle=i%2?'rgba(255,230,150,.6)':'rgba(230,235,255,.6)';c.lineWidth=W/150;c.beginPath();c.moveTo(0,H*(.2+i*.08));c.bezierCurveTo(W*.3,H*(.1+i*.08),W*.6,H*(.3+i*.06),W,H*(.18+i*.08));c.stroke();}VNX.lightPillar(c,W,H,W*.5,'#fff4d0',W*.04);}})};
VNBG.end_b={mote:'#c8e0ff',paint:vnOut({sky:['#1a2a4a','#e8b090'],g:['#3a3a48','#10121a'],line:'#141a28',lh:.14,top:1,win:'#ffe0a0',pre(c,W,H,r,hy){c.strokeStyle='rgba(255,240,210,.7)';c.lineWidth=W/120;c.beginPath();c.moveTo(W*.05,hy-H*.15);c.quadraticCurveTo(W*.5,H*.15,W*.95,hy-H*.15);c.stroke();VP.glow(c,W*.05,hy-H*.15,W*.12,'#9fdcff',.6);VP.glow(c,W*.95,hy-H*.15,W*.12,'#ffd8a0',.6);}})};
VNBG.end_c={mote:'#ffffff',paint:vnOut({sky:['#000004','#100a24'],g:['#06040e','#000000'],line:false,stars:160,pre(c,W,H,r,hy){VP.glow(c,W*.38,H*.42,H*.22,'#9fdcff',.8);VP.glow(c,W*.62,H*.42,H*.22,'#ffd8a0',.8);c.fillStyle='#bfe6ff';c.beginPath();c.arc(W*.38,H*.42,H*.07,0,Math.PI*2);c.fill();c.fillStyle='#ffe0b0';c.beginPath();c.arc(W*.62,H*.42,H*.07,0,Math.PI*2);c.fill();}})};
/* 기억의 밤하늘 — 이든·네시스의 정신세계 (v0.18.0) */
VNBG.nightsky={mote:'#c8b8ff',paint(c,W,H,r){VP.sky(c,W,H,'#03020a','#120a26',H);
  for(let i=0;i<420;i++){const a=.2+r()*.8;c.fillStyle=`rgba(${220+r()*35|0},${210+r()*45|0},255,${a})`;const s=r()<.05?2.4:1.2;c.fillRect(r()*W,r()*H,s,s);}
  c.strokeStyle='rgba(200,180,255,.35)';c.lineWidth=1.2;for(let k=0;k<6;k++){c.beginPath();let x=W*r(),y=H*r()*.7;c.moveTo(x,y);for(let j=0;j<4;j++){x+=W*(r()-.5)*.15;y+=H*(r()-.4)*.12;c.lineTo(x,y);VP.glow(c,x,y,W*.008,'#e0d8ff',.9);}c.stroke();}
  VP.glow(c,W*.5,H*.42,W*.35,'#6a3ab0',.3);c.strokeStyle='rgba(180,140,255,.25)';c.lineWidth=W/300;for(let i=0;i<3;i++){c.beginPath();c.ellipse(W*.5,H*.42,W*(.12+i*.07),H*(.05+i*.03),.2,0,Math.PI*2);c.stroke();}
  c.fillStyle=VP.grad(c,0,H*.75,0,H,[[0,'rgba(10,6,24,0)'],[1,'rgba(10,6,24,.9)']]);c.fillRect(0,H*.75,W,H*.25);}};
