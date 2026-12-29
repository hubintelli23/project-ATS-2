/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.12.0
   assets/weapons.js — 무기 · 아티팩트

   새 무기 추가 방법
   WEAPONS['아이디'] = {
     name:'표시 이름', owner:'주인', desc:'설명',
     trail:'#색',            // 휘두를 때 궤적 색
     rest:[x,y,z],           // 평소 쥐는 각도 (손 기준 회전, 라디안)
     back:{p:[x,y,z],r:[x,y,z]}, // (선택) 등에 멜 때 위치·각도
     kind:'dual'|'great',    // (선택) 이 무기를 들었을 때의 공격 동작
     build(){ return 노드 } // 손잡이를 원점(0,0,0)에, 칼날은 -Y 방향으로 만든다
     update(node,t){}        // (선택) 매 프레임 반짝임 등
   };
   나중에 3D 모델 파일(GLB 등)로 바꿀 때는 build()만 교체하면 된다.
   ================================================================== */
'use strict';
const WEAPONS={};

/* 공통: 칼날 하나 (길이 L, 폭 w, 두께 d) — 손잡이 원점, -Y 방향 */
function bladeGeo(L,w,d,col,tipCol){
  const g=new Geo(),c=hex(col),t=hex(tipCol||col);
  const P=[[0,0],[w/2,-0.05],[w/2,-L*0.82],[0,-L],[-w/2,-L*0.82],[-w/2,-0.05]];
  for(const z of [d/2,-d/2]){const o=g.vc;for(const [x,y] of P)g.v(x,y,z,0,0,Math.sign(z),y<-L*0.8?t:c);g.i.push(o,o+1,o+2,o,o+2,o+3,o,o+3,o+4,o,o+4,o+5);}
  for(let k=0;k<P.length;k++){const a=P[k],b=P[(k+1)%P.length];const o=g.vc;const nx=b[1]-a[1],ny=-(b[0]-a[0]);const l=Math.hypot(nx,ny)||1;
    g.v(a[0],a[1],d/2,nx/l,ny/l,0,c);g.v(b[0],b[1],d/2,nx/l,ny/l,0,c);g.v(b[0],b[1],-d/2,nx/l,ny/l,0,c);g.v(a[0],a[1],-d/2,nx/l,ny/l,0,c);g.i.push(o,o+1,o+2,o,o+2,o+3);}
  return g;
}
/* 휘어진 칼날 (도) — 손잡이 원점, -Y 방향으로 뻗으며 X 쪽으로 휜다 */
function curvedBladeGeo(L,w,d,curve,col,tipCol,n){
  n=n||10;const g=new Geo(),c=hex(col),tc=hex(tipCol||col),P=[];
  for(let i=0;i<=n;i++){const t=i/n,x=curve*t*t*L,y=-t*L,hw=w/2*(t>.85?(1-t)/.15:1);P.push([x,y,hw]);}
  for(const z of [d/2,-d/2]){const o=g.vc;for(const [x,y,hw] of P){const cc=y<-L*.8?tc:c;g.v(x-hw,y,z,0,0,Math.sign(z),cc);g.v(x+hw,y,z,0,0,Math.sign(z),cc);}
    for(let i=0;i<n;i++){const k=o+i*2;g.i.push(k,k+1,k+3,k,k+3,k+2);}}
  return g;
}
function hilt(len,col,guardW,guardCol){
  return GEO.merge(GEO.cyl(.022,.022,len,8,col).tr(0,len/2,0),GEO.box(guardW,.035,.06,guardCol||'#2a2a35').tr(0,0,0),GEO.sph(.03,8,guardCol||'#2a2a35').tr(0,len,0));
}

/* 센티아 — 일러스트: 길고 가늘게 휜 은빛 도 + 푸른 번개 */
WEAPONS.sentia={
  name:'센티아',owner:'이든',desc:'푸른 전기를 머금은 에고 웨폰. 냉철한 판단으로 적의 사각을 읽는다.',trail:'#59c8ff',rest:[-0.5,0,0.15],kind:'dual',back:{p:[.14,.7,-.17],r:[.15,0,-.5]},img:'sentia',
  build(){
    const n=Node(MESH.get('w_sentia_h2',()=>GEO.merge(GEO.cyl(.02,.02,.26,8,'#20242e').tr(0,.13,0),GEO.cyl(.05,.05,.02,10,'#9aa6b8').tr(0,0,0),GEO.sph(.022,8,'#59c8ff').tr(0,.27,0))));
    addTo(n,Node(MESH.get('w_sentia_b2',()=>curvedBladeGeo(1.05,.045,.012,.12,'#e4eaf2','#ffffff',12)),{name:'blade'}));
    addTo(n,Node(MESH.get('w_sentia_g2',()=>curvedBladeGeo(1.07,.1,.004,.12,'#59c8ff','#bff0ff',12)),{mode:2,tint:[1,1,1,.55],name:'glow'}));
    return n;
  },
  update(n,t){const g=n.ch[1];if(g)g.tint[3]=.3+.35*Math.abs(Math.sin(t*23+Math.sin(t*7)));},
};
/* 센수스 — 일러스트: 곧은 은빛 검 + 금빛·주황 가드 */
WEAPONS.sensus={
  name:'센수스',owner:'이든',desc:'보랏빛 폭풍의 에고 웨폰. 천진난만하지만 이든을 지키는 일에는 누구보다 사납다.',trail:'#c77dff',rest:[-0.5,0,0.15],kind:'dual',back:{p:[.14,.7,-.17],r:[.15,0,-.5]},img:'sensus',
  build(){
    const n=Node(MESH.get('w_sensus_h2',()=>GEO.merge(GEO.cyl(.022,.022,.22,8,'#5a1f14').tr(0,.11,0),GEO.box(.2,.04,.06,'#d9902a'),GEO.box(.05,.06,.07,'#ff7a2a').tr(0,0,0),GEO.sph(.03,8,'#d9902a').tr(0,.23,0))));
    addTo(n,Node(MESH.get('w_sensus_b2',()=>GEO.merge(bladeGeo(.92,.075,.02,'#e6e9ef','#ffffff'),GEO.box(.012,.7,.022,'#b8bec8').tr(0,-.42,0)))));
    addTo(n,Node(MESH.get('w_sensus_g2',()=>bladeGeo(.94,.13,.004,'#c77dff')),{mode:2,tint:[1,1,1,.3],name:'glow'}));
    return n;
  },
  update(n,t){const g=n.ch[1];if(g)g.tint[3]=.18+.15*Math.sin(t*9);},
};
/* 이럽디오 — 일러스트: 검녹색 대검 + 초록 룬 · 보라 보석 · 초록 불꽃 */
WEAPONS.eruptio={
  name:'이럽디오',owner:'네시스',desc:'켄오바에서 넘어온 콘솔라티오 중 하나. 거칠게 타오르는 대검.',trail:'#7dff8a',rest:[2.55,0,0.2],kind:'great',back:{p:[.12,.74,-.2],r:[.12,0,-.38]},img:'eruptio',
  build(){
    const n=Node(MESH.get('w_eruptio_h2',()=>GEO.merge(GEO.cyl(.026,.026,.34,8,'#1a201c').tr(0,.17,0),GEO.box(.36,.05,.08,'#2a3a2e'),GEO.cone(.05,.14,6,'#2a3a2e').rz(Math.PI/2).tr(.22,0,0),GEO.cone(.05,.14,6,'#2a3a2e').rz(-Math.PI/2).tr(-.22,0,0))));
    addTo(n,Node(MESH.get('w_eruptio_b2',()=>{const g=bladeGeo(1.45,.22,.04,'#1c2a1f','#2e4a34');for(let i=0;i<5;i++)g.add(GEO.cone(.04,.12,4,'#1c2a1f').rz(Math.PI/2).tr(.13,-.25-i*.24,0));return g;})));
    addTo(n,Node(MESH.get('w_eruptio_r2',()=>GEO.merge(GEO.box(.03,1.15,.045,'#7dff8a').tr(0,-.68,0),GEO.sph(.045,10,'#b46cff').tr(0,-.06,.02))),{mode:1}));
    addTo(n,Node(MESH.get('w_eruptio_f2',()=>GEO.cone(.2,1.5,10,'#4dff6a').rx(Math.PI).tr(0,-.8,0).sc(1,1,.5)),{mode:2,tint:[1,1,1,.32],name:'flame'}));
    return n;
  },
  update(n,t){const f=n.ch[2];if(f){f.s[0]=1+.15*Math.sin(t*17);f.s[2]=1+.2*Math.sin(t*13);f.tint[3]=.25+.12*Math.sin(t*11);}},
};
WEAPONS.klausroom={
  name:'클라우스룸',owner:'네시스',desc:'백색 에너지의 검. 냉정하고 이성적인 조언자. 켄오바에서 넘어온 콘솔라티오 중 하나.',trail:'#f2f6ff',rest:[-0.5,0,0.15],kind:'dual',back:{p:[.14,.7,-.17],r:[.15,0,-.5]},
  build(){
    const n=Node(MESH.get('w_klaus_h',()=>hilt(.22,'#d8dde6',.2,'#f2f6ff')));
    addTo(n,Node(MESH.get('w_klaus_s',()=>GEO.cyl(.06,.05,1.0,8,'#e6ebf3').tr(0,-.5,0).sc(1,1,.45))));
    addTo(n,Node(MESH.get('w_klaus_g',()=>GEO.box(.012,.9,.03,'#ffffff').tr(0,-.5,.03)),{mode:1}));
    return n;
  },
};
WEAPONS.axe={name:'분노의 전투 도끼',owner:'우니타스 대원',desc:'분노의 우니타스 대원의 도끼.',trail:'#ff6b5b',rest:[-0.4,0,0],
  build(){return Node(MESH.get('w_axe',()=>GEO.merge(GEO.cyl(.03,.03,1.1,8,'#4a3326').tr(0,-.45,0),GEO.box(.04,.32,.3,'#c9ced8').tr(0,-.85,.14),GEO.box(.045,.34,.03,'#ff6b5b').tr(0,-.85,.3))));}};
WEAPONS.furorBlade={name:'분노의 대검',owner:'푸로르',desc:'분노의 몰레스 푸로르의 대검.',trail:'#ff4d4d',rest:[2.4,0,0.2],
  build(){return Node(MESH.get('w_furor',()=>GEO.merge(hilt(.34,'#2a1a1a',.36,'#ff4d4d'),bladeGeo(1.5,.24,.05,'#3a3e46','#ff4d4d'))));}};
WEAPONS.iraBlade={name:'분노의 직검',owner:'이라',desc:'분노의 파레스 이라의 직검.',trail:'#ff5c5c',rest:[-0.5,0,0],
  build(){return Node(MESH.get('w_ira',()=>GEO.merge(hilt(.18,'#1c1414',.16,'#ff5c5c'),bladeGeo(.95,.06,.016,'#e2e6ee'))));}};
WEAPONS.blade={name:'분노의 장검',owner:'우니타스 대원',desc:'',trail:'#ff8f6b',rest:[-0.5,0,0],
  build(){return Node(MESH.get('w_blade',()=>GEO.merge(hilt(.18,'#3a2622',.16,'#ff8f6b'),bladeGeo(.85,.07,.018,'#d9dde6'))));}};
WEAPONS.spear={name:'분노의 창',owner:'우니타스 대원',desc:'',trail:'#ffa07a',rest:[-0.3,0,0],
  build(){return Node(MESH.get('w_spear',()=>GEO.merge(GEO.cyl(.025,.025,1.8,8,'#3a2a22').tr(0,-.6,0),GEO.cone(.05,.3,8,'#d9dde6').rx(Math.PI).tr(0,-1.65,0),GEO.box(.1,.03,.03,'#ffa07a').tr(0,-1.45,0))));}};
WEAPONS.abiSpear={name:'심연의 창',owner:'심연의 피조물',desc:'공간을 왜곡해 잔상을 남기는 창. 강림의 초석: 끝없는 심연.',trail:'#c98cff',rest:[-0.2,0,0],
  build(){
    const n=Node(MESH.get('w_abi',()=>GEO.merge(GEO.cyl(.022,.022,2.1,8,'#2a1640').tr(0,-.7,0),GEO.cone(.07,.45,8,'#f3e6ff').rx(Math.PI).tr(0,-1.95,0),GEO.torus(.06,.015,10,6,'#b46cff').tr(0,-1.6,0))));
    addTo(n,Node(MESH.get('w_abi_g',()=>GEO.cone(.12,.6,8,'#b46cff').rx(Math.PI).tr(0,-1.95,0)),{mode:2,tint:[1,1,1,.5]}));
    return n;
  }};
WEAPONS.morBlade={name:'종말의 대검',owner:'종말의 피조물',desc:'예정된 종말을 내려치는 칠흑의 대검.',trail:'#ffb36b',rest:[2.4,0,0.2],
  build(){
    const n=Node(MESH.get('w_mor',()=>GEO.merge(hilt(.4,'#16161e',.42,'#3a3a4a'),bladeGeo(1.75,.3,.06,'#2a2a36','#5a5a6e'))));
    addTo(n,Node(MESH.get('w_mor_r',()=>GEO.merge(GEO.box(.04,.12,.07,'#b46cff').tr(0,-.4,0),GEO.box(.04,.12,.07,'#b46cff').tr(0,-.8,0),GEO.box(.04,.12,.07,'#b46cff').tr(0,-1.2,0))),{mode:1}));
    return n;
  }};
WEAPONS.needle={name:'강림의 금속 바늘',owner:'파시스',desc:'파시스의 날개를 이루는 금속 바늘. 공간을 꿰매는 살상 무기.',trail:'#f0d8ff',rest:[0,0,0],
  build(){return Node(MESH.get('w_needle',()=>GEO.merge(GEO.cone(.035,1.2,6,'#efe6ff').rx(Math.PI).tr(0,-.6,0))),{});}};
/* 부정의 낫 — 부정의 피조물 (v0.12.0) */
WEAPONS.negScythe={name:'부정의 낫',owner:'부정의 피조물',desc:'존재를 부정하는 가느다란 낫. 넬리타스의 하급 피조물이 쓴다.',trail:'#d8d4e8',rest:[2.3,0,0.2],
  build(){
    const n=Node(MESH.get('w_neg',()=>{const g=GEO.merge(GEO.cyl(.018,.018,1.9,8,'#2a2832').tr(0,-.5,0));
      for(let i=0;i<9;i++){const a=i/8*1.4;g.add(GEO.box(.08-i*.006,.03,.015,'#9a96aa').tr(Math.sin(a)*.45,.45+(1-Math.cos(a))*.04,0).rz(-a*.9));}return g;}));
    addTo(n,Node(MESH.get('w_neg_e',()=>{const g=new Geo();for(let i=0;i<9;i++){const a=i/8*1.4;g.add(GEO.box(.015,.03,.017,'#ffffff').tr(Math.sin(a)*.45+.04,.42+(1-Math.cos(a))*.04,0).rz(-a*.9));}return g;}),{mode:1,tint:hex('#e8e4f4').slice()}));
    return n;}};
/* 사신의 낫 — 아포칼립스 아누비스 (v0.9.11) */
WEAPONS.anubisScythe={name:'사신의 낫',owner:'아누비스',desc:'존재의 끝을 집행하는 아포칼립스의 낫. 닿은 것을 회색 먼지로 되돌린다.',trail:'#c8ccda',rest:[2.3,0,0.2],
  build(){
    const n=Node(MESH.get('w_anu_s',()=>{const g=GEO.merge(GEO.cyl(.03,.03,2.1,8,'#16161c').tr(0,-.6,0),GEO.box(.08,.08,.08,'#4a4e5a').tr(0,.45,0));
      for(let i=0;i<9;i++){const a=i/8*1.5;g.add(GEO.box(.13-i*.011,.05,.02,'#2a2c34').tr(Math.sin(a)*.55,.5+ (1-Math.cos(a))*.05,0).rz(-a*.9).tr(.0,-.02,0));}
      return g;}));
    addTo(n,Node(MESH.get('w_anu_e',()=>{const g=new Geo();for(let i=0;i<9;i++){const a=i/8*1.5;g.add(GEO.box(.02,.05,.022,'#ffffff').tr(Math.sin(a)*.55+.05,.46+(1-Math.cos(a))*.05,0).rz(-a*.9));}return g;}),{mode:1,tint:hex('#d8dce8').slice()}));
    return n;}};


/* ==================================================================
   바디움의 에고 웨폰 5종 (v0.9.11) — 감정마다 하나씩
   바디움(Vadium, 저당·계약): 에고 웨폰이나 마검에 감정과 영혼을 저당 잡힌 존재들.
   이든이 흡수한 바디움 마검의 힘 — 에고 웨폰 이름 = 바디움 이름.
   이든은 X 키로 센티아 → 센수스 → 이그닉스 → 테로르 → 젤리다 → 루미나스 → 벤투스 를 차례로 바꿔 든다.
   (우니타스 몰레스·파레스·레비스의 무기는 그 인물들 전용 — 일러스트는 도감에만)
   EMO_WEAPONS[아이디] = {emo, style, owner, blade(칼날색), glow(빛), guard(가드색), shape}
     style: heavy(묵직한 대검) · precise(정교한 검) · swift(빠른 검)
     shape: great(대검) · sword(곧은 검) · curve(휜 도) · crystal(결정 검) · twin(쌍검)
   ================================================================== */
const EMO_INFO={anger:{n:'분노',col:'#ff5a3a'},fear:{n:'두려움',col:'#b46cff'},sorrow:{n:'슬픔',col:'#7fd8ff'},joy:{n:'기쁨',col:'#ffd86a'},pride:{n:'교만',col:'#5affb0'}};
const EMO_WEAPONS={
  ignis:{emo:'anger',style:'heavy',owner:'이그닉스',shape:'great',blade:'#2a1612',glow:'#ff4a1a',guard:'#3a1a14',flame:1,chain:1},
  terror:{emo:'fear',style:'precise',owner:'테로르',shape:'curve',blade:'#16101e',glow:'#b46cff',guard:'#2a1a34',jag:1,long:1},
  zelida:{emo:'sorrow',style:'swift',owner:'젤리다',shape:'crystal',blade:'#d8f4ff',glow:'#8fe8ff',guard:'#6ab0d8'},
  luminas:{emo:'joy',style:'precise',owner:'루미나스',shape:'sword',blade:'#fff6dc',glow:'#ffd86a',guard:'#e8b840',wide:1},
  ventus:{emo:'pride',style:'swift',owner:'벤투스',shape:'twin',blade:'#1e2e28',glow:'#5affb0',guard:'#2a3a34'},
};
/* 바디움 에고 웨폰 외형 — 기본 도형(상자·원기둥·원뿔·구·팔면체·고리)으로 조립
   노드 구조: [0] 본체(칼날·손잡이)  [1] 빛 칼날(가산 발광)  [2] 떠다니는 장식(회전·맥동)
   칼날은 -Y 방향, 손잡이는 +Y 방향 */
const VAD_SHAPES={
  ignis(o){ // 이그닉스 — 분노의 화염 대검: 넓은 흑철 칼날 + 용암 균열 + 가장자리 불꽃 가시 + 뿔 가드 + 사슬
    const L=1.45;return{
    body:()=>{const g=GEO.merge(bladeGeo(L,.26,.05,o.blade,'#5a1a10'),
        GEO.cyl(.03,.03,.36,8,'#2a1410').tr(0,.18,0),GEO.sph(.05,8,'#ff4a1a').tr(0,.38,0),
        GEO.box(.44,.07,.09,o.guard),GEO.cone(.04,.2,5,o.guard).rz(1.1).tr(.26,.06,0),GEO.cone(.04,.2,5,o.guard).rz(-1.1).tr(-.26,.06,0));
      for(let k=0;k<6;k++){const y=-.25-k*.18;g.add(GEO.cone(.03,.12,4,'#3a1a14').rz(-Math.PI/2).tr(.17,y,0));g.add(GEO.cone(.03,.12,4,'#3a1a14').rz(Math.PI/2).tr(-.17,y,0));}
      for(let k=0;k<4;k++)g.add(GEO.torus(.035,.009,8,4,'#4a4e5a').ry(k%2?Math.PI/2:0).tr(.2,-.04-k*.06,0));return g;},
    glow:()=>{const g=GEO.merge(GEO.box(.025,L*.75,.056,'#ffffff').tr(0,-L*.45,0));for(let k=0;k<5;k++)g.add(GEO.box(.012,.14,.056,'#ffffff').rz(k%2?.6:-.6).tr(k%2?.05:-.05,-.3-k*.2,0));return g;},
    deco:()=>GEO.cone(.2,L*.9,8,'#ffffff').rx(Math.PI).tr(0,-L*.5,0).sc(1,1,.45)};},
  terror(o){ // 테로르 — 두려움의 마검 장도: 길게 휜 흑도 + 등날 이빨 + 보라 눈 가드 + 찢어진 끈
    const L=1.3;return{
    body:()=>{const g=GEO.merge(curvedBladeGeo(L,.075,.016,.14,o.blade,'#3a2050',14),
        GEO.cyl(.02,.02,.3,8,'#120c18').tr(0,.15,0),GEO.oct(.045,'#2a1a34').tr(0,.33,0),
        GEO.cyl(.07,.07,.03,10,o.guard).rx(Math.PI/2),GEO.sph(.03,8,'#d08aff').tr(0,0,.03));
      for(let k=0;k<7;k++){const t=(k+1)/9,y=-t*L,x=.14*t*t*L;g.add(GEO.cone(.015,.07,4,'#2a1a34').rz(Math.PI/2+.3).tr(x-.05,y,0));}
      for(let k=0;k<3;k++)g.add(GEO.box(.012,.22+k*.05,.004,'#3a2048').rz(.15*k-.1).tr(-.03+k*.025,.32-.12-k*.03,0));return g;},
    glow:()=>curvedBladeGeo(L*1.02,.11,.004,.14,'#ffffff','#ffffff',14),
    deco:()=>{const g=new Geo();for(let k=0;k<3;k++)g.add(GEO.oct(.03,'#ffffff').tr(Math.cos(k*2.1)*.16,-.35-k*.3,Math.sin(k*2.1)*.16));return g;}};},
  zelida(o){ // 젤리다 — 슬픔의 얼음 결정검: 팔면체를 쌓은 결정 칼날 + 눈물방울 폼멜 + 주위를 도는 얼음 조각
    const L=1.05;return{
    body:()=>{const g=GEO.merge(GEO.cyl(.018,.018,.24,8,'#9ac8e8').tr(0,.12,0),GEO.box(.18,.04,.05,o.guard),GEO.sph(.04,8,'#dff6ff').sc(1,1.5,1).tr(0,.28,0));
      for(let k=0;k<6;k++){const s=.075-k*.006;g.add(GEO.oct(s,o.blade).sc(.8,2.2,.4).tr(0,-.12-k*.15,0));}
      g.add(GEO.oct(.03,'#ffffff').sc(1,2.6,.5).tr(0,-L,0));return g;},
    glow:()=>{const g=new Geo();for(let k=0;k<6;k++)g.add(GEO.oct(.085-k*.006,'#ffffff').sc(.8,2.2,.4).tr(0,-.12-k*.15,0));return g;},
    deco:()=>{const g=new Geo();for(let k=0;k<5;k++){const a=k/5*Math.PI*2;g.add(GEO.oct(.028,'#ffffff').sc(.6,1.6,.6).tr(Math.cos(a)*.2,-.45-(k%2)*.2,Math.sin(a)*.2));}return g;}};},
  luminas(o){ // 루미나스 — 기쁨의 광휘검: 넓은 황금 칼날 + 해 고리(광선) 가드 + 별 폼멜
    const L=1.1;return{
    body:()=>{const g=GEO.merge(bladeGeo(L,.12,.024,o.blade,'#ffe9a8'),GEO.cyl(.022,.022,.26,8,'#c89a30').tr(0,.13,0),
        GEO.box(.3,.05,.06,o.guard),GEO.sph(.045,8,'#fff2b0').tr(0,0,.035),GEO.oct(.06,'#ffd86a').sc(1,1,.4).tr(0,.32,0));
      g.add(GEO.box(.02,L*.7,.03,'#e8b840').tr(0,-L*.42,0));return g;},
    glow:()=>bladeGeo(L*1.03,.18,.004,'#ffffff'),
    deco:()=>{const g=GEO.torus(.15,.012,24,5,'#ffffff');for(let k=0;k<8;k++)g.add(GEO.box(.012,.07,.012,'#ffffff').tr(0,.2,0).rz(k/8*Math.PI*2));return g;}};},
  ventus(o){ // 벤투스 — 교만의 바람 쌍검: 나란한 두 칼날 + 깃털 가드 + 칼날을 감는 바람 고리
    const L=1.0;return{
    body:()=>{const g=GEO.merge(curvedBladeGeo(L,.06,.014,.08,o.blade,'#2a4a3a',10).tr(-.045,0,0),curvedBladeGeo(L*.85,.05,.012,-.08,o.blade,'#2a4a3a',10).tr(.06,-.04,0),
        GEO.cyl(.02,.02,.24,8,'#1a2a24').tr(0,.12,0),GEO.box(.2,.04,.05,o.guard),GEO.sph(.03,8,'#9affd0').tr(0,.26,0));
      for(let k=0;k<3;k++){g.add(GEO.box(.025,.13,.008,'#3a6a54').rz(.5+k*.25).tr(.11+k*.03,.02,0));g.add(GEO.box(.025,.13,.008,'#3a6a54').rz(-.5-k*.25).tr(-.11-k*.03,.02,0));}return g;},
    glow:()=>GEO.merge(curvedBladeGeo(L,.08,.004,.08,'#ffffff','#ffffff',10).tr(-.045,0,0),curvedBladeGeo(L*.85,.07,.004,-.08,'#ffffff','#ffffff',10).tr(.06,-.04,0)),
    deco:()=>{const g=new Geo();for(let k=0;k<3;k++)g.add(GEO.torus(.12+k*.03,.006,20,4,'#ffffff').rx(Math.PI/2).tr(0,-.25-k*.25,0));return g;}};},
};
function emoWeaponBuild(id,o){
  const S=VAD_SHAPES[id](o),K='w_vad_'+id;
  const h=Node(MESH.get(K+'_b',S.body));
  addTo(h,Node(MESH.get(K+'_g',S.glow),{mode:2,tint:hex(o.glow).concat(.35)}));
  addTo(h,Node(MESH.get(K+'_d',S.deco),{mode:2,tint:hex(o.glow).concat(.5)}));
  return h;
}
for(const id in EMO_WEAPONS){const o=EMO_WEAPONS[id],big=o.shape==='great';
  WEAPONS[id]={name:o.owner,owner:'이든 (바디움 '+o.owner+'의 힘)',emo:o.emo,style:o.style,icon:o.emo,
    desc:EMO_INFO[o.emo].n+'의 바디움 '+o.owner+'의 힘이 담긴 에고 웨폰.',
    trail:o.glow,rest:big?[2.55,0,0.2]:[-0.5,0,0.15],kind:big?'great':'dual',back:big?{p:[.12,.74,-.2],r:[.12,0,-.38]}:{p:[.14,.7,-.17],r:[.15,0,-.5]},
    build(){return emoWeaponBuild(id,o);},
    update(n,t){const g=n.ch[1],d=n.ch[2],sp=o.style==='swift'?14:8;if(g)g.tint[3]=.25+.15*Math.sin(t*sp);
      if(d){d.tint[3]=.35+.2*Math.sin(t*6);if(id==='ignis'){d.s[0]=1+.15*Math.sin(t*17);d.s[2]=1+.1*Math.sin(t*13);}else if(id==='luminas')d.r[2]=t*1.2;else d.r[1]=t*(id==='ventus'?6:1.5);}}};}

/* ==================================================================
   아르케 (v0.9.11) — 보이드셰이드가 부서진 뒤 드러난 이든의 진정한 성검
   「공허 개방」(링크 100% · R + X) 동안 이든의 손에 고정된다. js/arche.js
   길게 휜 은빛 장검 + 검은 심 + 남색 손잡이와 은 소용돌이 + 날개 가드 + 푸른 구슬 (일러스트를 따름)
   ================================================================== */
WEAPONS.arche={name:'아르케',owner:'이든',desc:'보이드셰이드가 부서진 뒤 드러난 이든의 진정한 성검. 공허 개방 때만 손에 든다.',
  trail:'#a8d4ff',rest:[-0.5,0,0.15],kind:'dual',back:{p:[.14,.7,-.17],r:[.15,0,-.5]},
  build(){
    const L=1.5;
    const h=Node(MESH.get('w_arche_b',()=>{const g=GEO.merge(curvedBladeGeo(L,.085,.018,.06,'#dfe6f0','#ffffff',16),
        GEO.box(.022,L*.78,.02,'#1a1e2a').tr(.012,-L*.45,0),
        GEO.cyl(.022,.022,.34,8,'#2a3456').tr(0,.17,0),GEO.oct(.035,'#c8d0e0').sc(.8,1.8,.5).tr(0,.4,0));
      for(let k=0;k<4;k++)g.add(GEO.torus(.026,.007,10,4,'#c8d0e0').tr(0,.05+k*.08,0));
      g.add(GEO.cyl(.05,.05,.04,12,'#c8d0e0').rx(Math.PI/2));
      g.add(GEO.cone(.035,.24,5,'#2a2e3a').rz(-1.2).tr(.15,.05,0));g.add(GEO.cone(.035,.24,5,'#2a2e3a').rz(1.2).tr(-.15,.05,0));
      g.add(GEO.cone(.025,.16,5,'#c8d0e0').rz(-1.6).tr(.12,-.02,0));g.add(GEO.cone(.025,.16,5,'#c8d0e0').rz(1.6).tr(-.12,-.02,0));
      g.add(GEO.sph(.032,10,'#8ec8ff').tr(0,0,.03));return g;}));
    addTo(h,Node(MESH.get('w_arche_g',()=>curvedBladeGeo(L*1.02,.13,.004,.06,'#ffffff','#ffffff',16)),{mode:2,tint:hex('#a8d4ff').concat(.35)}));
    addTo(h,Node(MESH.get('w_arche_o',()=>GEO.sph(.06,10,'#ffffff')),{mode:2,tint:hex('#8ec8ff').concat(.6)}));
    return h;},
  update(n,t){const g=n.ch[0],o=n.ch[1];if(g)g.tint[3]=.28+.14*Math.sin(t*6);if(o)o.tint[3]=.45+.25*Math.sin(t*4);}};

/* ==================================================================
   아나비오시 (v0.9.11) — 네시스의 최종 무기 · 싱귤리스(Singulis) · 흡융의 검
   죽은 시간을 강제로 이어 붙여 기괴한 생명을 구현하는 검 — 오직 한 사람을 위한 부활의 제단.
   고유 심볼: 레수렉티오(Resurrectio) — 죽은 시간의 제단
   v0.22.2: 대검 → 한손검 (길이 1.05, 폭 .115 · 쥐는 각도·등 위치·공격 동작은 클라우스룸과 같다)
   외형: 서로 겹쳐 불완전하게 이어진 검신 · 봉합선 · 균열 · 가운데 불완전한 생명의 핵 ·
         제단 기둥 모양 손잡이 · 좌우 비대칭
   색: 검붉은색 · 어두운 자홍색 (주) / 잿빛 · 창백한 백색 (보조)
   ================================================================== */
WEAPONS.anabiosi={name:'아나비오시',owner:'네시스',desc:'네시스의 최종 무기, 싱귤리스 · 흡융의 검. 죽은 시간을 이어 붙이는 부활의 제단.',
  trail:'#d0306a',rest:[-0.5,0,0.15],kind:'dual',back:{p:[.14,.7,-.17],r:[.15,0,-.5]},
  build(){
    const L=1.05;
    const h=Node(MESH.get('w_ana_b',()=>{
      // 겹쳐 이어 붙인 검신 세 조각 (조금씩 어긋나게) — 비대칭
      const g=GEO.merge(bladeGeo(L*.42,.115,.026,'#5a0c22','#5a0c22').tr(0,-.02,0),
        bladeGeo(L*.42,.105,.026,'#6a1440','#6a1440').tr(.012,-L*.36,.003).rz(.015),
        bladeGeo(L*.38,.095,.026,'#4a0a1c','#8a8590').tr(-.01,-L*.66,.006).rz(-.02));
      // 봉합선 (창백한 백색 실밥)
      for(let k=0;k<9;k++){const y=-.14-k*.095;g.add(GEO.box(.095,.009,.036,'#ece8f0').rz((k%2?.5:-.5)).tr(0,y,0));}
      // 균열 (잿빛 틈)
      g.add(GEO.box(.008,.16,.037,'#8a8590').rz(.25).tr(.03,-.33,0));g.add(GEO.box(.007,.12,.037,'#8a8590').rz(-.35).tr(-.025,-.65,0));
      // 비대칭 가시 (한쪽만)
      for(let k=0;k<4;k++)g.add(GEO.cone(.016,.06+k*.01,4,'#3a0a18').rz(-Math.PI/2+.2).tr(.07,-.22-k*.16,0));
      g.add(GEO.box(.03,.1,.026,'#6a1440').rz(-.3).tr(-.065,-.4,0));
      // 제단 기둥 손잡이 (층층이 받침) + 잿빛 가드 (좌우 다른 모양)
      g.add(GEO.box(.04,.22,.04,'#3a3440').tr(0,.12,0));
      for(let k=0;k<3;k++)g.add(GEO.box(.062-k*.008,.016,.062-k*.008,'#8a8590').tr(0,.035+k*.08,0));
      g.add(GEO.box(.06,.06,.06,'#5a0c22').tr(0,.25,0));g.add(GEO.oct(.026,'#ece8f0').tr(0,.3,0));
      g.add(GEO.box(.15,.045,.06,'#5a5560').tr(.03,0,0));g.add(GEO.cone(.024,.13,5,'#5a5560').rz(1.3).tr(-.08,.03,0));g.add(GEO.cone(.02,.09,5,'#5a5560').rz(-1.0).tr(.14,.035,0));
      return g;}));
    // 생명의 핵 (맥동) · 균열 사이 빛
    addTo(h,Node(MESH.get('w_ana_core',()=>GEO.sph(.036,12,'#ffffff')),{mode:2,tint:hex('#ff3a8a').concat(.8)}),[.005,-.27,0]);
    addTo(h,Node(MESH.get('w_ana_g',()=>{const g=new Geo();for(let k=0;k<9;k++)g.add(GEO.box(.095,.012,.04,'#ffffff').rz((k%2?.5:-.5)).tr(0,-.14-k*.095,0));g.add(GEO.box(.011,.16,.04,'#ffffff').rz(.25).tr(.03,-.33,0));return g;}),{mode:2,tint:hex('#d0306a').concat(.35)}));
    return h;},
  update(n,t){const c=n.ch[0],g=n.ch[1],b=.5+.5*Math.sin(t*2.6)*Math.sin(t*1.1); // 불규칙한 심장 박동
    if(c){c.tint[3]=.45+.45*b;c.s[0]=c.s[1]=c.s[2]=.85+.3*b;}if(g)g.tint[3]=.2+.25*b;}};
