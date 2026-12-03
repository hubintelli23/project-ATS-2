/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.9.11
   js/vadium.js — 바디움의 에고 웨폰 전투 키트 (이든 · 네시스)

   이든 · 네시스 모두 X 키로 들고 있는 무기를 차례로 바꾼다 (X + 숫자 1~7 = 바로):
     이든   1 센티아 · 2 센수스      · 3 이그닉스(분노) · 4 테로르(두려움) · 5 젤리다(슬픔) · 6 루미나스(기쁨) · 7 벤투스(교만)
     네시스 1 이럽디오 · 2 클라우스룸 · 3~7 같음
   등에는 항상 파트너 에고 웨폰이 있고, Z 호출은 파트너가 나와 공격한다.

   바디움 무기마다 고유 E 스킬 (다른 무기와 겹치지 않음)
     이그닉스 분화 붕격 · 테로르 그림자 습격 · 젤리다 눈물 결정비 · 루미나스 광휘 십자참 · 벤투스 군림의 선풍
   바디움 무기를 들고 R(짧게) = 그 감정의 궁극기
     분노 진노의 겁화 · 두려움 공포의 심연 · 슬픔 비탄의 빙하 · 기쁨 환희의 태양 · 교만 오만한 폭풍 왕좌
   3연격 방식: heavy(이그닉스) 지면 충격파 · precise(테로르·루미나스) 관통 찌르기 · swift(젤리다·벤투스) 연속 난격
   감정 추가 효과: 분노 피해 +35% · 두려움 적 경직 · 슬픔 링크 축적 · 기쁨 회복 · 교만 보스·거구 피해 +50%
   ================================================================== */
'use strict';
const STYLE_KIT={
  heavy:{e:'붕격',cd:7,combo:[{d:.32,r:110,a:2.7,dmg:16},{d:.32,r:110,a:2.7,dmg:16},{d:.48,r:126,a:3.4,dmg:26,fin:'quake'}]},
  precise:{e:'일섬',cd:6,combo:[{d:.2,r:92,a:1.9,dmg:11},{d:.2,r:92,a:1.9,dmg:11},{d:.32,r:104,a:1.4,dmg:17,fin:'pierce'}]},
  swift:{e:'난무',cd:6,combo:[{d:.14,r:82,a:1.9,dmg:7},{d:.14,r:82,a:1.9,dmg:7},{d:.24,r:92,a:2.2,dmg:9,fin:'flurry'}]},
};
/* E 스킬 — 무기마다 하나씩, 다른 무기(센티아 뇌격 · 센수스 폭풍 돌진 · 이럽디오 폭염 · 클라우스룸 섬광 연참)와 겹치지 않는다 */
const VAD_E={
  ignis:{n:'분화 붕격',cd:8,d:'뛰어올라 내려찍고, 용암 고리가 3초간 남아 불태운다'},
  terror:{n:'그림자 습격',cd:7,d:'가장 가까운 적의 등 뒤로 순간 이동해 베고, 주변 적을 공포로 굳힌다'},
  zelida:{n:'눈물 결정비',cd:7,d:'주변 적들 머리 위로 얼음 결정이 연달아 떨어진다'},
  luminas:{n:'광휘 십자참',cd:7,d:'빛의 십자 참격 — 두 줄로 베고 파티를 회복한다'},
  ventus:{n:'군림의 선풍',cd:8,d:'앞으로 나아가는 회오리 — 적을 끌어모으며 여러 번 벤다'},
};
for(const id in EMO_WEAPONS){const o=EMO_WEAPONS[id],T=STYLE_KIT[o.style],E=VAD_E[id];
  KIT[id]={col:o.glow,emo:o.emo,style:o.style,e:{n:E.n,full:o.owner+' · '+E.n,cd:E.cd,d:E.d},combo:T.combo};}

/* 감정 추가 효과를 붙인 타격 */
function emoHit(e,dmg,o,emo){
  if(emo==='anger')dmg*=1.35;
  if(emo==='pride'&&(e.d.boss||e.d.heavy))dmg*=1.5;
  hitEnemy(e,dmg,o);
  if(emo==='fear'&&e.alive)e.stun=Math.max(e.stun,e.d.boss?.25:.7);
  if(emo==='joy'&&P.hp[P.active]>0)P.hp[P.active]=Math.min(CH[P.active].maxhp,P.hp[P.active]+CH[P.active].maxhp*.012);
  if(emo==='sorrow')addLink(2.5);
}
function emoArea(x,y,r,dmg,o,emo,arc,face){let n=0;hbPush({k:arc&&arc<6?'sec':'circ',x,y,r,arc,ang:face,col:o.col});
  for(const e of B.en){if(!e.alive||e.inv||e.spawnT>0)continue;const d=dist({x,y},e);if(d>r+e.r)continue;
    if(arc&&arc<6){let da=Math.atan2(e.y-y,e.x-x)-face;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>arc/2&&d>e.r+20)continue;}
    emoHit(e,dmg,{...o,ang:Math.atan2(e.y-y,e.x-x)},emo);n++;}return n;}
function emoLine(x,y,a,len,w,dmg,o,emo){hbPush({k:'line',x,y,ang:a,len,w,col:o.col});for(const e of B.en){if(!e.alive||e.inv||e.spawnT>0)continue;if(lineHitTest(e,x,y,a,len,w))emoHit(e,dmg,{...o,ang:a},emo);}}

/* 3타째 추가 효과 (battle.js doAttack에서 호출) */
function emoFinisher(k,K){
  const c=K.col,emo=K.emo;
  if(k.fin==='quake'){const x=P.x+Math.cos(P.face)*60,y=P.y+Math.sin(P.face)*60;emoArea(x,y,120,12,{kb:160,col:c,big:1},emo);
    FX.ring(x*S,y*S,.2,120*S,c,.4);FX.burst(x*S,.2,y*S,18,c,5,.5,.1);B.shake=Math.max(B.shake,.25);SFX.boom();}
  else if(k.fin==='flurry'){for(let i=0;i<3;i++)P.pend.push({t:.06+i*.06,fn:()=>{emoArea(P.x,P.y,96,5,{kb:30,col:c},emo,2.6,P.face);FX.slash(P.x*S,P.y*S,P.face+rand(-.4,.4),90*S,2.2,c,i%2?1:-1,1.0,.25);SFX.slashE();}});}
}
/* E 스킬 (무기별) */
function emoSkillE(w){
  const K=KIT[w],c=K.col,emo=K.emo;const tg=aimFace(320);
  if(w==='ignis'){ // 분화 붕격
    setPose('heavy',.45);P.vz=260;P.pend.push({t:.38,fn:()=>{const x=P.x+Math.cos(P.face)*70,y=P.y+Math.sin(P.face)*70;
      emoArea(x,y,150,30,{kb:220,col:c,big:1},emo);FX.ring(x*S,y*S,.3,150*S,c,.5);FX.pillar(x*S,y*S,.8,4,c,.45);FX.burst(x*S,.3,y*S,30,c,7,.6,.12);
      B.shake=Math.max(B.shake,.45);SFX.boom();B.vz={x,y,r:120,t:3,tick:0,col:c,emo};}});}
  else if(w==='terror'){ // 그림자 습격
    const e=tg||nearestEnemy(P.x,P.y,420);FX.burst(P.x*S,1,P.y*S,16,c,5,.4,.09);
    if(e){const a=angTo(e,P)+PI;P.x=clamp(e.x+Math.cos(a)*(e.r+40),30,B.w-30);P.y=clamp(e.y+Math.sin(a)*(e.r+40),30,B.h-30);P.face=angTo(P,e);}
    setPose('atk',.35);P.iT=Math.max(P.iT,.3);SFX.dash();
    P.pend.push({t:.08,fn:()=>{emoArea(P.x,P.y,110,30,{kb:90,col:c,big:1},emo,2.4,P.face);FX.slash(P.x*S,P.y*S,P.face,120*S,2.6,c,1,1.1,.3);
      for(const x of B.en)if(x.alive&&dist(x,P)<220)x.stun=Math.max(x.stun,x.d.boss?.4:1.4);FX.ring(P.x*S,P.y*S,.2,220*S,c,.35);SFX.slashE();}});}
  else if(w==='zelida'){ // 눈물 결정비
    setPose('cast',.5);const T=B.en.filter(e=>e.alive&&!e.inv&&dist(e,P)<380).sort((a,b)=>dist(a,P)-dist(b,P));
    for(let i=0;i<7;i++){const e=T[i%Math.max(1,T.length)],x=e?e.x+rand(-20,20):P.x+Math.cos(P.face+rand(-.6,.6))*rand(80,260),y=e?e.y+rand(-20,20):P.y+Math.sin(P.face+rand(-.6,.6))*rand(80,260);
      P.pend.push({t:.1+i*.09,fn:()=>{emoArea(x,y,62,14,{kb:40,col:c},emo);FX.pillar(x*S,y*S,.35,3,c,.35);FX.burst(x*S,.4,y*S,10,'#ffffff',4,.4,.08);SFX.zap&&SFX.zap();}});}}
  else if(w==='luminas'){ // 광휘 십자참
    setPose('atk',.45);const a=P.face,len=300;
    P.pend.push({t:.1,fn:()=>{for(const b of [a,a+PI/2]){emoLine(P.x-Math.cos(b)*len/2,P.y-Math.sin(b)*len/2,b,len,60,24,{kb:100,col:c,big:1},emo);
        FX.beam([(P.x-Math.cos(b)*len/2)*S,1,(P.y-Math.sin(b)*len/2)*S],[(P.x+Math.cos(b)*len/2)*S,1,(P.y+Math.sin(b)*len/2)*S],.2,c,.8);}
      healAll(.06);ftxt(P.x,P.y,'회복 +6%','#fff2b0',0,2.6);FX.ring(P.x*S,P.y*S,.3,90*S,c,.4);SFX.perfect();}});}
  else if(w==='ventus'){ // 군림의 선풍
    setPose('cast',.4);B.tor=B.tor||[];B.tor.push({x:P.x+Math.cos(P.face)*40,y:P.y+Math.sin(P.face)*40,a:P.face,t:2.2,tick:0,col:c,emo,r:90});SFX.dash();}
}
/* E 지속 효과 (용암 고리 · 회오리) — battle.js updateUlt에서 매 프레임 */
function updateVadFx(dt,t){
  const v=B.vz;if(v){v.t-=dt;v.tick-=dt;if(v.tick<=0){v.tick=.4;emoArea(v.x,v.y,v.r,6,{col:v.col,nolink:true},v.emo);}
    if(Math.random()<.6)FX.burst(v.x*S+rand(-3,3),.2,v.y*S+rand(-3,3),1,v.col,2,.5,.07);if(v.t<=0)B.vz=null;}
  if(B.tor)for(const o of B.tor){o.t-=dt;o.x=clamp(o.x+Math.cos(o.a)*150*dt,30,B.w-30);o.y=clamp(o.y+Math.sin(o.a)*150*dt,30,B.h-30);
    for(const e of B.en){if(!e.alive||e.d.boss)continue;const d=dist(e,o);if(d<o.r*1.8&&d>8){e.x+=(o.x-e.x)/d*120*dt;e.y+=(o.y-e.y)/d*120*dt;}}
    o.tick-=dt;if(o.tick<=0){o.tick=.25;emoArea(o.x,o.y,o.r,8,{kb:-40,col:o.col},o.emo);}
    if(Math.random()<.9)FX.burst(o.x*S,rand(.2,2),o.y*S,1,o.col,3,.4,.07);}
  if(B.tor)B.tor=B.tor.filter(o=>o.t>0);
  for(const e of B.en)if(e.mulT>0&&e.d.tier!=='top'&&e.d.tier!=='final'){e.mulT-=dt;if(e.mulT<=0)e.dmgMul=1;} // 교만 궁극기 약화 해제 (보스는 bosses.js)
  const u=B.eu;if(u)emoUltTick(u,dt,t);
}
function drawVadFx(t){
  if(B.vz)R3.draw(FX.m.edge,mat(B.vz.x*S,.06,B.vz.y*S,t,B.vz.r*S,1,B.vz.r*S),{mode:2,tint:B.vz.col,a:.55});
  if(B.tor)for(const o of B.tor)for(let i=0;i<4;i++)R3.draw(FX.m.torus,mat(o.x*S,.4+i*.5,o.y*S,t*(8+i),(o.r*S)*(.5+i*.18),1,(o.r*S)*(.5+i*.18)),{mode:2,tint:o.col,a:.45});
  const u=B.eu;if(u)emoUltDraw(u,t);
}

/* ================================================================
   감정 궁극기 — 바디움 무기를 들고 R(짧게)을 누르면 그 감정의 궁극기가 나간다 (이든 · 네시스 공통)
   센티아·센수스·이럽디오·클라우스룸을 들고 있으면 원래 궁극기 (공허 궤도 / 융합 나선)
   ================================================================ */
const EMO_ULT={
  anger:{n:'진노의 겁화',bark:'전부 불살라 버린다!',d:'불기둥이 세 겹으로 터져 나간다 · 큰 피해'},
  fear:{n:'공포의 심연',bark:'……어둠에 삼켜져라.',d:'주변 적을 모두 3초간 굳히고 어둠의 가시로 꿰뚫는다'},
  sorrow:{n:'비탄의 빙하',bark:'이 슬픔으로, 모든 것을 멈춘다.',d:'빙하가 적을 얼리고 하늘에서 얼음창이 떨어진다 · 링크 +40'},
  joy:{n:'환희의 태양',bark:'다 같이 웃자, 끝까지!',d:'작은 태양이 떠올라 파티를 50% 회복하고 빛줄기를 쏟는다'},
  pride:{n:'오만한 폭풍 왕좌',bark:'내 앞에 무릎 꿇어라.',d:'폭풍 왕좌가 적을 끌어모아 찢고, 6초간 받는 피해 +50%'},
};
function heldEmo(k){const o=EMO_WEAPONS[P.held[k]];return o?o.emo:null;}
function ultName(k){if(SING_IDS.includes(P.held[k]))return SING[k].ult;const e=heldEmo(k);return e?EMO_ULT[e].n:CH[k].ult.n;}
function emoUltStart(k,emo){
  const c=EMO_INFO[emo].col;B.ucine={who:k,t:0,dur:1.0,face:P.face,emo,name:EMO_ULT[emo].n};P.iT=Math.max(P.iT,1.6);setPose('cast',1);
  SFX.boss();flash(c,.3);B.stats.ults=(B.stats.ults||0)+1;emblemPop(emo,c,1.1);
  const ci=IMAGES.chars[k];cutIn(ci&&(ci.glow||ci.file),'L',EMO_ULT[emo].n,c,false,1.1);bark(CH[k].name,EMO_ULT[emo].bark);
}
function emoUltFire(k,emo){
  const c=EMO_INFO[emo].col;B.shake=Math.max(B.shake,.5);
  B.eu={emo,k,x:P.x,y:P.y,t:0,dur:emo==='anger'?1.6:emo==='fear'?2.4:emo==='pride'?3:2.6,tick:0,col:c,n:0};
  if(emo==='fear'){for(const e of B.en)if(e.alive&&dist(e,P)<480)e.stun=Math.max(e.stun,e.d.boss?1:3);SFX.void();}
  else if(emo==='sorrow'){for(const e of B.en)if(e.alive&&dist(e,P)<460)e.stun=Math.max(e.stun,e.d.boss?.8:2.5);addLink(40);SFX.drain();}
  else if(emo==='joy'){healAll(.5);ftxt(P.x,P.y,'회복 +50%','#fff2b0',1,2.8);B.eu.y-=0;SFX.perfect();}
  else if(emo==='pride'){for(const e of B.en)if(e.alive){e.dmgMul=1.5;e.mulT=6;}SFX.boss();}
  else SFX.boom();
}
function emoUltTick(u,dt){
  u.t+=dt;u.tick-=dt;const c=u.col,emo=u.emo;
  if(emo==='anger'){if(u.n<3&&u.t>=u.n*.45){const r=130+u.n*110;emoArea(u.x,u.y,r,46,{kb:200,col:c,big:1},emo);
      FX.ring(u.x*S,u.y*S,.3,r*S,c,.55);for(let i=0;i<8;i++){const a=i/8*TAU+u.n;FX.pillar((u.x+Math.cos(a)*r*.8)*S,(u.y+Math.sin(a)*r*.8)*S,.5,4,c,.5);}B.shake=Math.max(B.shake,.5);SFX.boom();u.n++;}}
  else if(emo==='fear'){if(u.tick<=0&&u.t<2.1){u.tick=.35;for(const e of B.en)if(e.alive&&!e.inv&&dist(e,u)<480){emoHit(e,18,{col:c},emo);FX.pillar(e.x*S,e.y*S,.25,2.4,c,.3);}SFX.slashE();}}
  else if(emo==='sorrow'){if(u.tick<=0&&u.t<2.3){u.tick=.18;const tg=B.en.filter(e=>e.alive&&!e.inv&&dist(e,u)<460);const e=pick(tg.length?tg:[{x:u.x+rand(-200,200),y:u.y+rand(-200,200)}]);
      emoArea(e.x,e.y,70,22,{kb:30,col:c},emo);FX.pillar(e.x*S,e.y*S,.35,6,c,.45);FX.burst(e.x*S,.3,e.y*S,10,'#ffffff',4,.4,.08);}}
  else if(emo==='joy'){if(u.tick<=0&&u.t<2.3){u.tick=.15;const tg=B.en.filter(e=>e.alive&&!e.inv&&dist(e,P)<500);if(tg.length){const e=pick(tg);emoHit(e,20,{col:c},emo);
      FX.beam([P.x*S,5,P.y*S],[e.x*S,.8,e.y*S],.14,c,.6);}}}
  else if(emo==='pride'){u.x=P.x;u.y=P.y;for(const e of B.en){if(!e.alive||e.d.boss)continue;const d=dist(e,u);if(d<360&&d>30){e.x+=(u.x-e.x)/d*200*dt;e.y+=(u.y-e.y)/d*200*dt;}}
    if(u.tick<=0){u.tick=.22;emoArea(u.x,u.y,150,14,{kb:-30,col:c},emo);}}
  if(u.t>=u.dur)B.eu=null;
}
function emoUltDraw(u,t){
  const c=u.col,k=Math.min(1,u.t/.4);
  if(u.emo==='joy'){R3.draw(FX.m.sph,mat(P.x*S,5,P.y*S,0,.9*k),{mode:2,tint:c,a:.8});R3.draw(FX.m.torus,mat(P.x*S,5,P.y*S,t*2,1.6*k,1,1.6*k,PI/2,0),{mode:2,tint:'#ffffff',a:.5});}
  else if(u.emo==='fear')R3.draw(FX.m.edge,mat(u.x*S,.06,u.y*S,t,16*k,1,16*k),{mode:2,tint:c,a:.6});
  else if(u.emo==='sorrow'){R3.draw(FX.m.edge,mat(u.x*S,.06,u.y*S,-t*.5,15*k,1,15*k),{mode:2,tint:c,a:.6});}
  else if(u.emo==='pride')for(let i=0;i<5;i++)R3.draw(FX.m.torus,mat(P.x*S,.4+i*.7,P.y*S,t*(5+i),(2+i*.8)*k,1,(2+i*.8)*k),{mode:2,tint:c,a:.4});
}
