/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.9.0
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
WEAPONS.axe={name:'분노의 전투 도끼',owner:'렉소르',desc:'분노의 우니타스 대장 렉소르의 도끼.',trail:'#ff6b5b',rest:[-0.4,0,0],
  build(){return Node(MESH.get('w_axe',()=>GEO.merge(GEO.cyl(.03,.03,1.1,8,'#4a3326').tr(0,-.45,0),GEO.box(.04,.32,.3,'#c9ced8').tr(0,-.85,.14),GEO.box(.045,.34,.03,'#ff6b5b').tr(0,-.85,.3))));}};
WEAPONS.blade={name:'분노의 장검',owner:'콘투수스',desc:'',trail:'#ff8f6b',rest:[-0.5,0,0],
  build(){return Node(MESH.get('w_blade',()=>GEO.merge(hilt(.18,'#3a2622',.16,'#ff8f6b'),bladeGeo(.85,.07,.018,'#d9dde6'))));}};
WEAPONS.spear={name:'분노의 창',owner:'투몰투스',desc:'',trail:'#ffa07a',rest:[-0.3,0,0],
  build(){return Node(MESH.get('w_spear',()=>GEO.merge(GEO.cyl(.025,.025,1.8,8,'#3a2a22').tr(0,-.6,0),GEO.cone(.05,.3,8,'#d9dde6').rx(Math.PI).tr(0,-1.65,0),GEO.box(.1,.03,.03,'#ffa07a').tr(0,-1.45,0))));}};
WEAPONS.abiSpear={name:'심연의 창',owner:'아비',desc:'공간을 왜곡해 잔상을 남기는 창. 강림의 초석: 끝없는 심연.',trail:'#c98cff',rest:[-0.2,0,0],
  build(){
    const n=Node(MESH.get('w_abi',()=>GEO.merge(GEO.cyl(.022,.022,2.1,8,'#2a1640').tr(0,-.7,0),GEO.cone(.07,.45,8,'#f3e6ff').rx(Math.PI).tr(0,-1.95,0),GEO.torus(.06,.015,10,6,'#b46cff').tr(0,-1.6,0))));
    addTo(n,Node(MESH.get('w_abi_g',()=>GEO.cone(.12,.6,8,'#b46cff').rx(Math.PI).tr(0,-1.95,0)),{mode:2,tint:[1,1,1,.5]}));
    return n;
  }};
WEAPONS.morBlade={name:'종말의 대검',owner:'모르',desc:'예정된 종말을 내려치는 칠흑의 대검.',trail:'#ffb36b',rest:[2.4,0,0.2],
  build(){
    const n=Node(MESH.get('w_mor',()=>GEO.merge(hilt(.4,'#16161e',.42,'#3a3a4a'),bladeGeo(1.75,.3,.06,'#2a2a36','#5a5a6e'))));
    addTo(n,Node(MESH.get('w_mor_r',()=>GEO.merge(GEO.box(.04,.12,.07,'#b46cff').tr(0,-.4,0),GEO.box(.04,.12,.07,'#b46cff').tr(0,-.8,0),GEO.box(.04,.12,.07,'#b46cff').tr(0,-1.2,0))),{mode:1}));
    return n;
  }};
WEAPONS.needle={name:'강림의 금속 바늘',owner:'파시스',desc:'파시스의 날개를 이루는 금속 바늘. 공간을 꿰매는 살상 무기.',trail:'#f0d8ff',rest:[0,0,0],
  build(){return Node(MESH.get('w_needle',()=>GEO.merge(GEO.cone(.035,1.2,6,'#efe6ff').rx(Math.PI).tr(0,-.6,0))),{});}};
/* 사신의 낫 — 아포칼립스 아누비스 (v0.9.0) */
WEAPONS.anubisScythe={name:'사신의 낫',owner:'아누비스',desc:'존재의 끝을 집행하는 아포칼립스의 낫. 닿은 것을 회색 먼지로 되돌린다.',trail:'#c8ccda',rest:[2.3,0,0.2],
  build(){
    const n=Node(MESH.get('w_anu_s',()=>{const g=GEO.merge(GEO.cyl(.03,.03,2.1,8,'#16161c').tr(0,-.6,0),GEO.box(.08,.08,.08,'#4a4e5a').tr(0,.45,0));
      for(let i=0;i<9;i++){const a=i/8*1.5;g.add(GEO.box(.13-i*.011,.05,.02,'#2a2c34').tr(Math.sin(a)*.55,.5+ (1-Math.cos(a))*.05,0).rz(-a*.9).tr(.0,-.02,0));}
      return g;}));
    addTo(n,Node(MESH.get('w_anu_e',()=>{const g=new Geo();for(let i=0;i<9;i++){const a=i/8*1.5;g.add(GEO.box(.02,.05,.022,'#ffffff').tr(Math.sin(a)*.55+.05,.46+(1-Math.cos(a))*.05,0).rz(-a*.9));}return g;}),{mode:1,tint:hex('#d8dce8').slice()}));
    return n;}};


/* ==================================================================
   감정의 에고 웨폰 15종 (v0.9.0) — 우니타스 몰레스·파레스·레비스 지휘관들의 무기
   몰레스(M) = 중량급 대검 · 파레스(P) = 정교한 검 · 레비스(L) = 가볍고 빠른 검
   연습장에서 이든이 모두 사용할 수 있다. 모양은 assets/img/weapons/ 일러스트를 따른다.
   EMO_WEAPONS[아이디] = {emo, tier, owner, blade(칼날색), glow(빛), guard(가드색), shape}
     shape: great(대검) · sword(곧은 검) · curve(휜 도) · crystal(결정 검) · twin(쌍검)
   ================================================================== */
const EMO_INFO={joy:{n:'기쁨',col:'#ffd86a'},anger:{n:'분노',col:'#ff5a3a'},fear:{n:'공포',col:'#b46cff'},sorrow:{n:'슬픔',col:'#7fd8ff'},pride:{n:'교만',col:'#6aff7a'}};
const EMO_WEAPONS={
  exultance:{emo:'joy',tier:'M',owner:'액슐탄스',shape:'great',blade:'#d6e6f4',glow:'#9fd8ff',guard:'#f0c040'},
  gaudium:{emo:'joy',tier:'P',owner:'가우디움',shape:'sword',blade:'#fff6e2',glow:'#ffe9a8',guard:'#e8c060'},
  ella:{emo:'joy',tier:'L',owner:'엘라',shape:'sword',blade:'#fff4c8',glow:'#8ff4ff',guard:'#f2c84a',short:1},
  furor:{emo:'anger',tier:'M',owner:'푸로르',shape:'great',blade:'#3a2620',glow:'#ff6a1a',guard:'#2a1a16',chain:1},
  ira:{emo:'anger',tier:'P',owner:'이라',shape:'sword',blade:'#5a1a10',glow:'#ff4a1a',guard:'#2a1210',wide:1},
  lugos:{emo:'anger',tier:'L',owner:'루고스',shape:'crystal',blade:'#d2f2ff',glow:'#7fe0ff',guard:'#9fdcff'},
  favor:{emo:'fear',tier:'M',owner:'파보르',shape:'great',blade:'#2a2234',glow:'#b05aff',guard:'#4a4458',slim:1},
  tibor:{emo:'fear',tier:'P',owner:'티보르',shape:'curve',blade:'#1a1020',glow:'#c04aff',guard:'#2a1a30',jag:1},
  mattus:{emo:'fear',tier:'L',owner:'매투스',shape:'curve',blade:'#3a2a48',glow:'#c08aff',guard:'#8a8a9a'},
  lugus:{emo:'sorrow',tier:'M',owner:'루구스',shape:'great',blade:'#2a0a10',glow:'#ff3a4a',guard:'#1a1016'},
  tristatia:{emo:'sorrow',tier:'P',owner:'트리스타티아',shape:'crystal',blade:'#c8f6ff',glow:'#7fe8ff',guard:'#2a3a48'},
  lacri:{emo:'sorrow',tier:'L',owner:'라크리',shape:'twin',blade:'#d8f2ff',glow:'#9fdcff',guard:'#7ab8e8'},
  festadium:{emo:'pride',tier:'M',owner:'페스타디움',shape:'great',blade:'#1e3a24',glow:'#5aff7a',guard:'#2a3a2e',flame:1},
  arrogant:{emo:'pride',tier:'P',owner:'아르간트',shape:'curve',blade:'#2a3a2a',glow:'#7aff5a',guard:'#c8d0c0',long:1},
  altus:{emo:'pride',tier:'L',owner:'알투스',shape:'curve',blade:'#1a2a1a',glow:'#5aff4a',guard:'#2a2a2a'},
};
function emoWeaponBuild(id,o){
  const L=o.shape==='great'?1.4:o.long?1.25:o.short?.82:1.0,K='w_emo_'+id;
  const h=Node(MESH.get(K+'_h',()=>{const big=o.shape==='great';const g=GEO.merge(GEO.cyl(big?.026:.02,big?.026:.02,big?.34:.22,8,o.guard).tr(0,big?.17:.11,0),
      GEO.box(big?.38:o.shape==='curve'?.08:.22,.045,.07,o.guard),GEO.sph(big?.035:.026,8,o.glow).tr(0,big?.35:.23,0));
    if(o.emo==='joy'&&big){g.add(GEO.box(.14,.1,.02,'#f0c040').rz(.5).tr(.2,.06,0));g.add(GEO.box(.14,.1,.02,'#f0c040').rz(-.5).tr(-.2,.06,0));}
    if(o.chain)for(let j=0;j<4;j++)g.add(GEO.torus(.03,.008,8,4,'#4a4e5a').ry(j%2?Math.PI/2:0).tr(.12,-.05-j*.05,0));
    return g;}));
  const blade=()=>{
    if(o.shape==='curve')return curvedBladeGeo(L,o.jag?.07:.05,.014,.13,o.blade,o.glow,12);
    if(o.shape==='crystal'){const g=bladeGeo(L,.09,.03,o.blade,'#ffffff');for(let i=0;i<4;i++)g.add(GEO.oct(.05,o.glow).sc(1,2,.5).tr((i%2?.06:-.06),-.1-i*.12,0));return g;}
    if(o.shape==='twin')return GEO.merge(bladeGeo(L,.06,.016,o.blade,'#ffffff'),bladeGeo(L*.8,.05,.012,o.blade,'#ffffff').tr(.09,-.05,0));
    const w=o.shape==='great'?(o.slim?.15:.22):o.wide?.1:.07;return bladeGeo(L,w,o.shape==='great'?.04:.02,o.blade,o.shape==='great'?o.blade:'#ffffff');};
  addTo(h,Node(MESH.get(K+'_b',blade),{name:'blade'}));
  addTo(h,Node(MESH.get(K+'_g',()=>o.shape==='curve'?curvedBladeGeo(L*1.02,.1,.004,.13,o.glow,'#ffffff',12):bladeGeo(L*1.02,o.shape==='great'?.3:.14,.004,o.glow)),{mode:2,tint:[1,1,1,.4],name:'glow'}));
  if(o.flame||o.emo==='anger'&&o.shape==='great')addTo(h,Node(MESH.get(K+'_f',()=>GEO.cone(.18,L,10,o.glow).rx(Math.PI).tr(0,-L*.55,0).sc(1,1,.5)),{mode:2,tint:[1,1,1,.28],name:'flame'}));
  return h;
}
for(const id in EMO_WEAPONS){const o=EMO_WEAPONS[id],big=o.shape==='great';
  WEAPONS[id]={name:(IMAGES.weapons[id]&&IMAGES.weapons[id].name)||id,owner:o.owner,emo:o.emo,tier:o.tier,icon:o.emo,img:id,
    desc:EMO_INFO[o.emo].n+'의 '+({M:'몰레스',P:'파레스',L:'레비스'})[o.tier]+' '+o.owner+'의 에고 웨폰.',
    trail:o.glow,rest:big?[2.55,0,0.2]:[-0.5,0,0.15],kind:big?'great':'dual',back:big?{p:[.12,.74,-.2],r:[.12,0,-.38]}:{p:[.14,.7,-.17],r:[.15,0,-.5]},
    build(){return emoWeaponBuild(id,o);},
    update(n,t){const g=n.ch[1];if(g)g.tint[3]=.25+.15*Math.sin(t*(o.tier==='L'?14:8));const f=n.ch[2];if(f){f.s[0]=1+.15*Math.sin(t*17);f.tint[3]=.22+.1*Math.sin(t*11);}}};}
