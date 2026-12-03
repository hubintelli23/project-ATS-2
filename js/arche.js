/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.9.8
   js/arche.js — 공허 개방 · 아르케 (이든)

   설정: 링크 만렙에서 「공허 개방」 → 이든의 무기가 아르케로 바뀌고 등 뒤에 헤일로가 생긴다.
         거의 마지막에 열리는 능력 — 본편 체험판(0~2막)에서는 잠겨 있다.
   사용할 수 있는 곳: 연습장 · 보스전 · 마스터 모드가 켜져 있을 때 (모든 전투)

   발동: 이든 · 링크 게이지 100% · R + X (R을 누른 채 X, 또는 X를 누른 채 R) / 휴대폰: '공허 개방' 버튼
   15초 동안 — 손 무기 아르케 고정 (X로 못 바꿈) · 등 뒤 이든 헤일로 · 권능 집중(파란 선)
     3연격: 3타 = 공허 초승달 참격 / E 「공허 성참」: 앞으로 크게 뻗는 공허 참격파 (끌어당김)
     R(짧게) 또는 15초가 끝나면 「종언의 일섬」으로 마무리하고 원래 무기로 돌아온다
   ================================================================== */
'use strict';
KIT.arche={col:'#a8d4ff',e:{n:'공허 성참',full:'아르케 · 공허 성참',cd:5,d:'앞으로 크게 뻗는 공허 참격파 — 적을 끌어당긴다'},
  combo:[{d:.22,r:112,a:2.3,dmg:16},{d:.22,r:112,a:2.3,dmg:16},{d:.36,r:130,a:2.8,dmg:28,fin:'arche'}]};
const ARCHE={dur:15,ult:'종언의 일섬'};
function archeAllowed(){return (typeof PRAC!=='undefined'&&PRAC.on)||!!(B&&B.def&&B.def.bossMode)||SAVE.master.on;}
function archeReady(){return !!B&&!B.arche&&P.active==='eden'&&P.link>=100&&archeAllowed()&&P.hp.eden>0;}
function startArche(){
  if(!B||B.arche)return;
  if(!archeAllowed()){ftxt(P.x,P.y,'아직 열리지 않은 힘입니다','#c9b6ff',0,2.6);return;}
  if(P.active!=='eden'){ftxt(P.x,P.y,'공허 개방은 이든만','#c9b6ff',0,2.6);return;}
  if(P.link<100){ftxt(P.x,P.y,'링크 게이지 부족','#c9b6ff',0,2.6);return;}
  P.link=0;const R=P.rig.eden;if(!R.wpn.arche)R.wpn.arche=WEAPONS.arche.build();
  B.arche={t:ARCHE.dur,prev:P.held.eden};B.egos=B.egos.filter(g=>g.owner!=='eden');
  P.held.eden='arche';setHeld(R,'arche',P.back.eden);P.cdE.eden=0;P.combo=0;P.iT=Math.max(P.iT,1.2);setPose('cast',.8);
  flash('#e8f2ff',.55);SFX.link();B.shake=.7;B.hitstop=.12;
  emblemPop('arche','#a8d4ff',1.4);emblemPop('void','#b48cff',1.2);cutIn(IMAGES.chars.eden.glow,'L','공허 개방 · 아르케','#a8d4ff',false,1.4);
  FX.pillar(P.x*S,P.y*S,1.2,12,'#a8d4ff',1);FX.ring(P.x*S,P.y*S,.2,6,'#b48cff',.8);FX.burst(P.x*S,1.4,P.y*S,50,'#dfeaff',8,1,.12);
  bark('이든','……열려라, 공허. 아르케.');updateHudStatic();show('arT',true);
}
function updateArche(dt){
  const a=B.arche;if(!a)return;a.t-=dt;
  setT($('arT'),'공허 개방 · 아르케  '+Math.max(0,a.t).toFixed(1)+'초  ·  R: 종언의 일섬');
  if(a.t<=0)archeFinish();
}
/* 3타째 — 공허 초승달 참격 */
function archeFin(){const a=P.face,c='#a8d4ff';lineHit(P.x,P.y,a,260,60,20,{kb:140,col:c,big:1});
  FX.slash(P.x*S,P.y*S,a,200*S,2.8,c,1,1.3,.35);FX.beam([P.x*S,1,P.y*S],[(P.x+Math.cos(a)*260)*S,1,(P.y+Math.sin(a)*260)*S],.18,'#b48cff',.6);SFX.void();}
/* E — 공허 성참 */
function archeSkillE(){
  aimFace(400);const a=P.face,len=520,c='#a8d4ff';setPose('atk',.45);
  P.pend.push({t:.12,fn:()=>{
    for(const e of B.en){if(!e.alive||e.d.boss||e.inv)continue;if(lineHitTest(e,P.x,P.y,a,len,120)){const tx=P.x+Math.cos(a)*Math.min(len,dist(e,P)),ty=P.y+Math.sin(a)*Math.min(len,dist(e,P));e.x+=(tx-e.x)*.5;e.y+=(ty-e.y)*.5;}}
    lineHit(P.x,P.y,a,len,90,42,{kb:60,col:c,big:1});
    FX.beam([P.x*S,1.1,P.y*S],[(P.x+Math.cos(a)*len)*S,1.1,(P.y+Math.sin(a)*len)*S],.4,c,1);
    FX.beam([P.x*S,1.1,P.y*S],[(P.x+Math.cos(a)*len)*S,1.1,(P.y+Math.sin(a)*len)*S],.18,'#b48cff',.8);
    for(let i=1;i<=5;i++){const d=len*i/5;FX.burst((P.x+Math.cos(a)*d)*S,1,(P.y+Math.sin(a)*d)*S,6,c,4,.4,.08);}
    B.shake=Math.max(B.shake,.4);SFX.void();SFX.slashE();}});
}
/* 종언의 일섬 — R(짧게) 또는 시간이 끝나면 */
function archeFinish(){
  const a=B.arche;if(!a)return;B.arche=null;show('arT',false);
  const x=P.x,y=P.y,f=P.face,c='#a8d4ff';
  cutIn(IMAGES.chars.eden.glow,'L',ARCHE.ult,c,false,1.2);emblemPop('arche',c,1.2);flash('#ffffff',.6);SFX.boss();B.shake=1;B.hitstop=.15;
  lineHit(x,y,f,760,170,130,{kb:260,col:c,big:1});hitArea(x,y,280,60,{kb:200,col:'#b48cff',big:1});
  FX.beam([x*S,1.2,y*S],[(x+Math.cos(f)*760)*S,1.2,(y+Math.sin(f)*760)*S],.8,'#ffffff',1.2);FX.beam([x*S,1.2,y*S],[(x+Math.cos(f)*760)*S,1.2,(y+Math.sin(f)*760)*S],.4,c,1.2);
  FX.ring(x*S,y*S,.3,280*S,'#b48cff',.7);FX.pillar(x*S,y*S,1.6,12,c,1);FX.burst(x*S,1.4,y*S,70,'#dfeaff',10,1.2,.14);
  bark('이든',pick(['끝이다.','공허로 돌아가라.']));
  P.held.eden=a.prev;setHeld(P.rig.eden,a.prev,P.back.eden);if(P.active==='eden')P.combo=0;updateHudStatic();
}
/* 등 뒤 헤일로 */
function drawArche(t){if(!B.arche)return;const k=Math.min(1,(ARCHE.dur-B.arche.t)/.6),r=P.active==='eden';
  if(r)haloBehind('eden',P.x,P.y,P.face,.55*k,t,.85*k);}
