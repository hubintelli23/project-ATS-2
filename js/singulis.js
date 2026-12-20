/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.17.0
   js/singulis.js — 싱귤리스(최종 무기) 개방 · 이든 아르케 / 네시스 아나비오시

   이든   「공허 개방」 → 아르케     (보이드셰이드가 부서진 뒤 드러난 진정한 성검)
   네시스 「흡융 개방」 → 아나비오시 (싱귤리스 · 흡융의 검 · 죽은 시간을 이어 붙이는 부활의 제단)
   사용할 수 있는 곳: 모든 전투 (v0.15.0 — 개인 궁극기 게이지가 가득 차면 언제든)

   발동: 궁극기 게이지 100% · R 0.5초 홀딩 (휴대폰: 궁극기 버튼 길게) — 지금 싸우는 캐릭터의 싱귤리스가 열린다 (궁극기 게이지 사용)
         v0.17.0: 개방 키는 V (휴대폰: 각성 버튼). R 홀딩은 공명(링크 0) 전용
   15초 동안 — 손 무기 고정 (X로 못 바꿈) · 파트너 에고 웨폰 둘 다 등 뒤로 · 등 뒤 헤일로 · 권능 집중
     아르케:     3타 공허 초승달 참격 / E 「공허 성참」 / 마무리 「종언의 일섬」
     아나비오시: 3타 봉합 참격(회복) / E 「죽은 시간의 봉합」 / 마무리 「레수렉티오 — 죽은 시간의 제단」(부활·회복)
     Z: 짧게 = 등 뒤 에고 웨폰 호출 · 누른 채 1/2 (휴대폰: 호출 길게) = 두 에고 웨폰 중 골라서 호출 (각자 쿨타임, 둘 다 동시에 가능) (v0.14.1)
     R(짧게) 또는 15초가 끝나면 마무리 기술 → 원래 무기로 돌아온다
   마스터 모드: 싱귤리스를 다른 무기처럼 X로 바꿔 들 수 있다 (8번 · X + 8) — 시간 제한 없음, R(짧게) = 마무리 기술 (궁극기 게이지)
   ================================================================== */
'use strict';
const SING={
  eden:{id:'arche',open:'공허 개방',ult:'종언의 일섬',col:'#a8d4ff',col2:'#b48cff',halo:'eden',emblem:'arche',power:'void',
    barkOpen:'……열려라, 공허. 아르케.',barkEnd:['끝이다.','공허로 돌아가라.']},
  nesis:{id:'anabiosi',open:'흡융 개방',ult:'레수렉티오 — 죽은 시간의 제단',col:'#d0306a',col2:'#8a1030',halo:'nesis',emblem:'anabiosi',power:'fusion',
    barkOpen:'……이어 붙여, 죽은 시간을. 아나비오시.',barkEnd:['다시, 살아나.','이 제단은 단 한 사람을 위해.']},
};
const SING_IDS=['arche','anabiosi'];
KIT.arche={col:'#a8d4ff',e:{n:'공허 성참',full:'아르케 · 공허 성참',cd:5,d:'앞으로 크게 뻗는 공허 참격파 — 적을 끌어당긴다'},
  combo:[{d:.22,r:112,a:2.3,dmg:16},{d:.22,r:112,a:2.3,dmg:16},{d:.36,r:130,a:2.8,dmg:28,fin:'sing'}]};
KIT.anabiosi={col:'#d0306a',e:{n:'죽은 시간의 봉합',full:'아나비오시 · 죽은 시간의 봉합',cd:6,d:'주변 적을 봉합선으로 꿰매 끌어당긴 뒤 뜯어낸다 — 맞힌 만큼 회복'},
  combo:[{d:.3,r:118,a:2.6,dmg:18},{d:.3,r:118,a:2.6,dmg:18},{d:.44,r:134,a:3.0,dmg:30,fin:'sing'}]};
const ownerOfSing=id=>id==='arche'?'eden':id==='anabiosi'?'nesis':null;
/* 싱귤리스를 들면 파트너 둘 다 등 뒤 */
/* 등 뒤 무기 (v0.17.0): 에고 웨폰 둘 중 하나를 들면 다른 하나만, 그 밖의 무기(바디움·아르케·아나비오시 등)를 들면 두 자루 모두 */
function backFor(k,held){return CH[k].weapons.includes(held)?P.back[k]:CH[k].weapons;}
/* v0.22.1: 아르케·아나비오시는 3막(각성)부터 평소 전투에서도 개방 가능. 마스터 모드면 언제나 가능
   BATTLE_CH = 대본에서 시작한 전투의 막 번호 (보스전·연습장 등 대본 밖 전투는 null → 3막을 열었는지로 판단) */
let BATTLE_CH=null;
function singAllowed(){if(SAVE.master&&SAVE.master.on)return true;return BATTLE_CH==null?SAVE.unlocked>=3:BATTLE_CH>=3;}
function singOn(k){return !!(B&&B.sing&&B.sing[k]);}
/* Z 홀드로 두 에고 웨폰 중 골라 소환하는 상태 (v0.17.0): 에고 웨폰이 아닌 무기를 들고 있을 때 (두 자루 모두 등 뒤) */
function egoPickOn(k){return singOn(k)||(!!B&&typeof heldOf==='function'&&!CH[k].weapons.includes(heldOf(k)));}
function singReady(){const k=P.active;return !!B&&!singOn(k)&&P.ult[k]>=100&&singAllowed()&&P.hp[k]>0;}
function startSing(){
  if(!B)return;const k=P.active,S=SING[k];if(singOn(k))return;
  if(!singAllowed()){ftxt(P.x,P.y,'아직 열리지 않은 힘입니다','#c9b6ff',0,2.6);return;}
  if(P.ult[k]<100){ftxt(P.x,P.y,'궁극기 게이지 부족','#ffd27a',0,2.6);return;}
  P.ult[k]=0;const R=P.rig[k];if(!R.wpn[S.id])R.wpn[S.id]=WEAPONS[S.id].build();
  B.sing=B.sing||{};B.sing[k]={t:15,prev:P.held[k]};B.egos=B.egos.filter(g=>g.owner!==k);
  P.held[k]=S.id;setHeld(R,S.id,backFor(k,S.id));P.cdE[k]=0;P.combo=0;P.iT=Math.max(P.iT,1.2);setPose('cast',.8);
  flash(S.col,.5);SFX.link();B.shake=.7;B.hitstop=.12;
  emblemPop(S.emblem,S.col,1.4);emblemPop(S.power,S.col2,1.2);cutIn(IMAGES.chars[k].glow,k==='eden'?'L':'R',S.open+' · '+WEAPONS[S.id].name,S.col,false,1.4);
  FX.pillar(P.x*S_,P.y*S_,1.2,12,S.col,1);FX.ring(P.x*S_,P.y*S_,.2,6,S.col2,.8);FX.burst(P.x*S_,1.4,P.y*S_,50,S.col,8,1,.12);
  bark(CH[k].name,S.barkOpen);updateHudStatic();
}
const S_=S; // 렌더 배율 (SING 설정과 이름이 겹치지 않게)
function updateSing(dt){
  if(!B.sing){show('arT',false);return;}let txt='';
  for(const k of ['eden','nesis']){const a=B.sing[k];if(!a)continue;a.t-=dt;if(a.t<=0){singFinish(k);continue;}
    txt+=(txt?'   ':'')+SING[k].open+' · '+WEAPONS[SING[k].id].name+' '+a.t.toFixed(1)+'초';}
  if(txt){setT($('arT'),txt+'  ·  '+(inp.touch?'각성':'V')+': 마무리  ·  '+(inp.touch?'호출 길게':'Z 누른 채 1 / 2')+': 에고 웨폰 고르기');show('arT',true);}else show('arT',false);
}
/* 3타째 */
function singFin(){
  const k=P.active,w=P.held[k],a=P.face;
  if(w==='arche'){const c='#a8d4ff';lineHit(P.x,P.y,a,260,60,20,{kb:140,col:c,big:1});
    FX.slash(P.x*S_,P.y*S_,a,200*S_,2.8,c,1,1.3,.35);FX.beam([P.x*S_,1,P.y*S_],[(P.x+Math.cos(a)*260)*S_,1,(P.y+Math.sin(a)*260)*S_],.18,'#b48cff',.6);SFX.void();}
  else{const c='#d0306a';const n=hitArea(P.x,P.y,150,22,{kb:120,col:c,big:1},2.8,a); // 봉합 참격 — 맞힌 만큼 회복
    FX.slash(P.x*S_,P.y*S_,a,150*S_,2.8,c,-1,1.3,.35);FX.slash(P.x*S_,P.y*S_,a+.4,130*S_,2.2,'#ece8f0',1,1.1,.25);
    if(n){P.hp.nesis=Math.min(CH.nesis.maxhp,P.hp.nesis+CH.nesis.maxhp*.015*n);}SFX.drain();}
}
/* E */
function singSkillE(){
  const k=P.active,w=P.held[k];aimFace(400);
  if(w==='arche'){const a=P.face,len=520,c='#a8d4ff';setPose('atk',.45);
    P.pend.push({t:.12,fn:()=>{
      for(const e of B.en){if(!e.alive||e.d.boss||e.inv)continue;if(lineHitTest(e,P.x,P.y,a,len,120)){const dd=Math.min(len,dist(e,P)),tx=P.x+Math.cos(a)*dd,ty=P.y+Math.sin(a)*dd;e.x+=(tx-e.x)*.5;e.y+=(ty-e.y)*.5;}}
      lineHit(P.x,P.y,a,len,90,42,{kb:60,col:c,big:1});
      FX.beam([P.x*S_,1.1,P.y*S_],[(P.x+Math.cos(a)*len)*S_,1.1,(P.y+Math.sin(a)*len)*S_],.4,c,1);
      FX.beam([P.x*S_,1.1,P.y*S_],[(P.x+Math.cos(a)*len)*S_,1.1,(P.y+Math.sin(a)*len)*S_],.18,'#b48cff',.8);
      for(let i=1;i<=5;i++){const d=len*i/5;FX.burst((P.x+Math.cos(a)*d)*S_,1,(P.y+Math.sin(a)*d)*S_,6,c,4,.4,.08);}
      B.shake=Math.max(B.shake,.4);SFX.void();SFX.slashE();}});}
  else{ // 죽은 시간의 봉합 — 주변 적(최대 6)을 봉합선으로 꿰어 끌어당긴 뒤 뜯어낸다
    const c='#d0306a',T=B.en.filter(e=>e.alive&&!e.inv&&e.spawnT<=0&&dist(e,P)<340).sort((a,b)=>dist(a,P)-dist(b,P)).slice(0,6);
    setPose('cast',.6);B.stitch={T,t:.55,x:P.x,y:P.y};SFX.drain();
    P.pend.push({t:.55,fn:()=>{let n=0;
      for(const e of T){if(!e.alive)continue;if(!e.d.boss){e.x+=(P.x-e.x)*.45;e.y+=(P.y-e.y)*.45;}hitEnemy(e,36,{kb:-40,col:c,big:1,ang:angTo(e,P)});n++;
        FX.burst(e.x*S_,1,e.y*S_,10,c,5,.4,.09);FX.burst(e.x*S_,1,e.y*S_,5,'#ece8f0',3,.3,.07);}
      if(n){P.hp.nesis=Math.min(CH.nesis.maxhp,P.hp.nesis+CH.nesis.maxhp*.03*n);addLink(4*n);ftxt(P.x,P.y,'흡융 +'+(3*n)+'%','#ffb0d0',0,2.6);}
      B.stitch=null;B.shake=Math.max(B.shake,.35);SFX.slashN();}});}
}
/* 마무리 — R(짧게) 또는 시간 종료 */
function singFinish(k){
  const a=B.sing&&B.sing[k];if(!a)return;delete B.sing[k];singStrike(k);
  P.held[k]=a.prev;setHeld(P.rig[k],a.prev,backFor(k,a.prev));if(P.active===k)P.combo=0;updateHudStatic();
}
function singStrike(k){
  k=k||P.active;const S=SING[k],x=P.x,y=P.y,f=P.face;
  cutIn(IMAGES.chars[k].glow,k==='eden'?'L':'R',S.ult,S.col,false,1.2);emblemPop(S.emblem,S.col,1.2);flash(k==='eden'?'#ffffff':'#ffd0e0',.6);SFX.boss();B.shake=1;B.hitstop=.15;
  if(k==='eden'){ // 종언의 일섬
    lineHit(x,y,f,760,170,130,{kb:260,col:S.col,big:1});hitArea(x,y,280,60,{kb:200,col:S.col2,big:1});
    FX.beam([x*S_,1.2,y*S_],[(x+Math.cos(f)*760)*S_,1.2,(y+Math.sin(f)*760)*S_],.8,'#ffffff',1.2);FX.beam([x*S_,1.2,y*S_],[(x+Math.cos(f)*760)*S_,1.2,(y+Math.sin(f)*760)*S_],.4,S.col,1.2);
    FX.ring(x*S_,y*S_,.3,280*S_,S.col2,.7);FX.pillar(x*S_,y*S_,1.6,12,S.col,1);FX.burst(x*S_,1.4,y*S_,70,'#dfeaff',10,1.2,.14);}
  else{ // 레수렉티오 — 죽은 시간의 제단: 제단 안 큰 피해 · 쓰러진 동료 부활 · 파티 40% 회복
    hitArea(x,y,300,110,{kb:-120,col:S.col,big:1});
    for(let i=0;i<6;i++){const a=i/6*TAU;FX.pillar((x+Math.cos(a)*220)*S_,(y+Math.sin(a)*220)*S_,.45,9,i%2?S.col:'#ece8f0',1);}
    FX.ring(x*S_,y*S_,.3,300*S_,S.col,.8);FX.ring(x*S_,y*S_,.2,220*S_,'#ece8f0',.6);FX.burst(x*S_,1.4,y*S_,70,S.col,10,1.2,.14);
    for(const c of ['eden','nesis']){if(P.hp[c]<=0){P.hp[c]=CH[c].maxhp*.5;ftxt(x,y,CH[c].name+' 부활','#ffd0e0',1,3);}else P.hp[c]=Math.min(CH[c].maxhp,P.hp[c]+CH[c].maxhp*.4);}
    ftxt(x,y,'회복 +40%','#ffd0e0',1,2.6);}
  bark(CH[k].name,pick(S.barkEnd));
}
/* 등 뒤 헤일로 · 봉합선 */
function drawSing(t){
  if(B.sing){const k=P.active,a=B.sing[k];if(a){const p=Math.min(1,(15-a.t)/.6);haloBehind(SING[k].halo,P.x,P.y,P.face,.55*p,t,.85*p);}}
  const st=B.stitch;if(st)for(const e of st.T)if(e.alive){FX.beam([P.x*S_,1.1,P.y*S_],[e.x*S_,1,e.y*S_],.05,'#ece8f0',.15);FX.beam([P.x*S_,1.1,P.y*S_],[e.x*S_,1,e.y*S_],.12,'#d0306a',.12);}
}
