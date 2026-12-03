/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.9.4
   js/vadium.js — 바디움의 에고 웨폰 전투 키트 (이든)

   이든은 X 키로 들고 있는 무기를 차례로 바꾼다:
     센티아 → 센수스 → 이그닉스(분노) → 테로르(두려움) → 젤리다(슬픔) → 루미나스(기쁨) → 벤투스(교만) → 센티아
   등에는 항상 파트너 에고 웨폰(센티아 또는 센수스)이 있고, Z 호출은 파트너가 나와 공격한다.
   네시스는 이럽디오 ↔ 클라우스룸.

   바디움 무기 키트 — 형태(style)가 공격 방식을, 감정(emo)이 추가 효과를 정한다
     heavy   (이그닉스)        : 묵직한 3연격, 3타 = 지면 충격파 / E 붕격 (뛰어올라 내려찍기)
     precise (테로르 · 루미나스) : 정교한 3연격, 3타 = 관통 찌르기 / E 일섬 (돌진 베기)
     swift   (젤리다 · 벤투스)  : 빠른 3연격, 3타 = 연속 난격     / E 난무 (주변 연속 베기)
     분노 = 피해 +35% · 두려움 = 적 경직 · 슬픔 = 링크 게이지 축적 · 기쁨 = 맞힐 때마다 회복 · 교만 = 보스·거구 피해 +50%
   ================================================================== */
'use strict';
const STYLE_KIT={
  heavy:{e:'붕격',cd:7,combo:[{d:.32,r:110,a:2.7,dmg:16},{d:.32,r:110,a:2.7,dmg:16},{d:.48,r:126,a:3.4,dmg:26,fin:'quake'}]},
  precise:{e:'일섬',cd:6,combo:[{d:.2,r:92,a:1.9,dmg:11},{d:.2,r:92,a:1.9,dmg:11},{d:.32,r:104,a:1.4,dmg:17,fin:'pierce'}]},
  swift:{e:'난무',cd:6,combo:[{d:.14,r:82,a:1.9,dmg:7},{d:.14,r:82,a:1.9,dmg:7},{d:.24,r:92,a:2.2,dmg:9,fin:'flurry'}]},
};
for(const id in EMO_WEAPONS){const o=EMO_WEAPONS[id],T=STYLE_KIT[o.style],en=EMO_INFO[o.emo].n;
  KIT[id]={col:o.glow,emo:o.emo,style:o.style,e:{n:en+' '+T.e,full:o.owner+' · '+en+' '+T.e,cd:T.cd},combo:T.combo};}

/* 감정 추가 효과를 붙인 타격 */
function emoHit(e,dmg,o,emo){
  if(emo==='anger')dmg*=1.35;
  if(emo==='pride'&&(e.d.boss||e.d.heavy))dmg*=1.5;
  hitEnemy(e,dmg,o);
  if(emo==='fear'&&e.alive)e.stun=Math.max(e.stun,e.d.boss?.25:.7);
  if(emo==='joy'&&P.hp[P.active]>0)P.hp[P.active]=Math.min(CH[P.active].maxhp,P.hp[P.active]+CH[P.active].maxhp*.012);
  if(emo==='sorrow')addLink(2.5);
}
function emoArea(x,y,r,dmg,o,emo,arc,face){let n=0;
  for(const e of B.en){if(!e.alive||e.inv||e.spawnT>0)continue;const d=dist({x,y},e);if(d>r+e.r)continue;
    if(arc&&arc<6){let da=Math.atan2(e.y-y,e.x-x)-face;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>arc/2&&d>e.r+20)continue;}
    emoHit(e,dmg,{...o,ang:Math.atan2(e.y-y,e.x-x)},emo);n++;}return n;}
function emoLine(x,y,a,len,w,dmg,o,emo){for(const e of B.en){if(!e.alive||e.inv||e.spawnT>0)continue;if(lineHitTest(e,x,y,a,len,w))emoHit(e,dmg,{...o,ang:a},emo);}}

/* 3타째 추가 효과 (battle.js doAttack에서 호출) */
function emoFinisher(k,K){
  const c=K.col,emo=K.emo;
  if(k.fin==='quake'){const x=P.x+Math.cos(P.face)*60,y=P.y+Math.sin(P.face)*60;emoArea(x,y,120,12,{kb:160,col:c,big:1},emo);
    FX.ring(x*S,y*S,.2,120*S,c,.4);FX.burst(x*S,.2,y*S,18,c,5,.5,.1);B.shake=Math.max(B.shake,.25);SFX.boom();}
  else if(k.fin==='flurry'){for(let i=0;i<3;i++)P.pend.push({t:.06+i*.06,fn:()=>{emoArea(P.x,P.y,96,5,{kb:30,col:c},emo,2.6,P.face);FX.slash(P.x*S,P.y*S,P.face+rand(-.4,.4),90*S,2.2,c,i%2?1:-1,1.0,.25);SFX.slashE();}});}
}
/* E 스킬 */
function emoSkillE(w){
  const K=KIT[w],c=K.col,emo=K.emo;aimFace(300);
  if(K.style==='heavy'){ // 붕격: 살짝 뛰어올라 앞쪽을 내려찍는다
    setPose('heavy',.45);P.vz=260;const fx=()=>{const x=P.x+Math.cos(P.face)*70,y=P.y+Math.sin(P.face)*70;
      emoArea(x,y,150,32,{kb:240,col:c,big:1},emo);FX.ring(x*S,y*S,.3,150*S,c,.5);FX.pillar(x*S,y*S,.8,4,c,.45);FX.burst(x*S,.3,y*S,30,c,7,.6,.12);
      B.shake=Math.max(B.shake,.45);SFX.boom();};P.pend.push({t:.38,fn:fx});}
  else if(K.style==='precise'){ // 일섬: 앞으로 돌진하며 한 줄로 벤다
    const a=P.face,len=240;emoLine(P.x,P.y,a,len,70,28,{kb:120,col:c,big:1},emo);
    FX.beam([P.x*S,1,P.y*S],[(P.x+Math.cos(a)*len)*S,1,(P.y+Math.sin(a)*len)*S],.22,c,.9);
    P.dvx=Math.cos(a)*len/.16;P.dvy=Math.sin(a)*len/.16;P.dashT=.16;P.dashI=.2;P.perfectUsed=true;setPose('dash',.2);SFX.dash();SFX.slashE();}
  else{ // 난무: 제자리에서 빠르게 다섯 번 베기
    setPose('atk',.5);for(let i=0;i<5;i++)P.pend.push({t:i*.08,fn:()=>{emoArea(P.x,P.y,112,8,{kb:40,col:c},emo);
      FX.slash(P.x*S,P.y*S,rand(0,TAU),110*S,3.2,c,i%2?1:-1,1.05,.3);if(i===4)FX.ring(P.x*S,P.y*S,.2,112*S,c,.3);SFX.slashE();}});}
}
