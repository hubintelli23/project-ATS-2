/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.9.11
   js/practice.js — 연습장

   주인공 무기
     이든   — 파트너 센티아 · 센수스 + 바디움의 에고 웨폰 5종 (이그닉스·테로르·젤리다·루미나스·벤투스, js/vadium.js)
              + 권능 '태초의 공허' (Q 공허 · 궁극기 · 즉사기 파훼 [삼킴])
     네시스 — 파트너 이럽디오 · 클라우스룸 + 권능 '흡융' (Q 흡융 · 궁극기 · 즉사기 파훼 [수용·반사])
     X 키로 들고 있는 무기를 차례로 바꾸고, 등에는 항상 파트너 무기 (Z 호출)

   연습장 (타이틀 → 연습장)
     · 화면 왼쪽 '연습장 시스템' 창 (P 키 / 휴대폰은 ⚙ 버튼으로 열고 닫기)
     · 숫자 키 1~6 = 제한 해제 켜기/끄기 (1 쿨타임 · 2 궁극기 · 3 링크 · 4 체력 · 5 공격력 10배 · 6 타격 범위), X + 숫자 = 무기
         손 무기 · 등(호출) 파트너 바꾸기 · 쿨타임 무제한 · 궁극기 게이지 무한 · 링크 게이지 무한 · 체력 무한 · 공격력 10배
         상대 소환 (허수아비 · 적 무리 · 거구 · 상위 보스 파시스) · 피해량 측정(DPS)
     (최상위 · 최종 보스는 타이틀 → 보스전 — js/bosses.js · js/finalboss.js)
   ================================================================== */
'use strict';
/* ================================================================
   연습장
   ================================================================ */
ET.pdummy={name:'연습용 허수아비',sub:'피해량 측정',hp:30000,r:24,spd:0,ai:'dummy',dmg:0,col:'#58d6ff',holo:1,hgt:2.4,heavy:1,av:'holobrute'};
BATTLES.practice={arena:'chamber',w:1400,h:1100,allies:[],obj:'연습장 — 시스템 창(P)에서 무기와 상대를 고르세요',practice:1,
  init(){PRAC.dmg=[];PRAC.total=0;PRAC.max=0;applyLoadout('eden',PRAC.load.eden[0],PRAC.load.eden[1]);applyLoadout('nesis',PRAC.load.nesis[0],PRAC.load.nesis[1]);
    pracSpawn('dummy1');show('prac',true);pracBuild();$('prac').classList.toggle('min',!!inp.touch);
    setTimeout(()=>B&&bark('에토스','연습장 시뮬레이션 가동. 시스템 창에서 무기와 제한을 조정할 수 있습니다.'),500);},
  tick(dt){ // 허수아비는 쓰러지지 않는다 · 쓰러져도 바로 부활
    for(const e of B.en)if(e.alive&&e.type==='pdummy'&&e.hp<e.maxhp*.3){e.hp=e.maxhp;ftxt(e.x,e.y,'체력 회복','#9fe8ff',0,e.d.hgt+.4);}
    for(const k of ['eden','nesis'])if(P.hp[k]<=0&&!B.over){P.hp[k]=CH[k].maxhp;ftxt(P.x,P.y,CH[k].name+' 부활','#9fe8ff',1,2.6);}
    PRAC.uiT-=dt;if(PRAC.uiT<=0){PRAC.uiT=.25;pracStats();}},
};
const PRAC={on:false,opt:{},load:{eden:['sentia','sensus'],nesis:['eruptio','klausroom']},dmg:[],total:0,max:0,uiT:0};
const PRAC_OPTS=[['nocd','쿨타임 무제한'],['ultinf','궁극기 게이지 무한'],['linkinf','링크 게이지 무한'],['god','체력 무한 (무적)'],['dmg','공격력 10배'],['hitbox','타격 범위 보기']];
const DEF_WEAPONS={eden:['sentia','sensus'],nesis:['eruptio','klausroom']}; // 파트너 에고 웨폰
function startPractice(){PRAC.on=true;document.body.classList.add('prac');BATTLE_CH=null;startBattle('practice');}
function endPractice(){PRAC.on=false;show('prac',false);document.body.classList.remove('prac');CH.eden.weapons=DEF_WEAPONS.eden.slice();CH.nesis.weapons=DEF_WEAPONS.nesis.slice();}
/* 손 무기 · 등(호출) 파트너 바꾸기 (연습장) — 전투 중에는 X 키로 차례로 바뀐다 */
function applyLoadout(k,held,back){
  if(!arsenalOf(k).includes(held))held=arsenalOf(k)[0];
  if(!CH[k].weapons.includes(back)||back===held)back=CH[k].weapons.find(w=>w!==held);
  B.egos=B.egos.filter(g=>g.owner!==k); // 날아가던 호출 취소
  P.held[k]=held;P.back[k]=back;setHeld(P.rig[k],held,backFor(k,held));
  PRAC.load[k]=[held,back];P.cdE[k]=0;P.cdZ[k]=0;if(P.active===k)P.combo=0;updateHudStatic();
}
function weaponOptions(k,sel,slot){
  const L=slot?CH[k].weapons:arsenalOf(k);
  return L.map(id=>{const o=EMO_WEAPONS[id];return `<option value="${id}"${id===sel?' selected':''}>${WEAPONS[id].name}${o?' ('+EMO_INFO[o.emo].n+'의 바디움)':''}</option>`;}).join('');
}
const PRAC_FOES=[['dummy1','허수아비 1'],['dummy3','허수아비 3'],['mob','적 무리'],['brute','금속 외피 거구'],['phasis','상위 보스 · 파시스'],['clear','상대 모두 지우기']];
function pracBuild(){
  const el=$('pracBody');
  let h='<div class="pg"><b>무기 (전투 중 X로 차례로 바꾸기)</b>';
  for(const k of ['eden','nesis']){const [a,b]=PRAC.load[k];
    h+=`<div class="pw"><span style="color:${CH[k].col}">${CH[k].name}</span><label>손<select data-k="${k}" data-s="0">${weaponOptions(k,a,0)}</select></label><label>등 (호출)<select data-k="${k}" data-s="1">${weaponOptions(k,b,1)}</select></label></div>`;}
  h+='<div class="pinfo" id="pwInfo"></div></div><div class="pg"><b>제한 해제 · 숫자 키 1~6</b>';
  PRAC_OPTS.forEach(([k,n],i)=>{h+=`<label class="tg"><input type="checkbox" data-o="${k}"${PRAC.opt[k]?' checked':''}> <span class="pk">${i+1}</span> ${n}</label>`;});
  h+='<div class="prow"><button class="sbtn" data-f="ult">궁극기 채우기</button><button class="sbtn" data-f="link">링크 채우기</button><button class="sbtn" data-f="hp">체력 회복</button></div></div>';
  h+='<div class="pg"><b>상대</b><div class="prow">'+PRAC_FOES.map(([k,n])=>`<button class="sbtn" data-p="${k}">${n}</button>`).join('')+'</div>';
  h+='</div>';
  h+='<div class="pg"><b>피해량</b><div id="pStat" class="pstat"></div><div class="prow"><button class="sbtn" data-f="reset">측정 초기화</button><button class="sbtn" data-f="exit">연습장 나가기</button></div></div>';
  el.innerHTML=h;
  el.querySelectorAll('select').forEach(s=>s.onchange=()=>{SFX.ui();const k=s.dataset.k,l=PRAC.load[k].slice();l[+s.dataset.s]=s.value;
    applyLoadout(k,l[0],l[1]);pracBuild();s.blur();});
  el.querySelectorAll('input[data-o]').forEach(c=>c.onchange=()=>{PRAC.opt[c.dataset.o]=c.checked;SFX.ui();c.blur();});
  el.querySelectorAll('button[data-f]').forEach(b=>b.onclick=()=>{SFX.ui();const f=b.dataset.f;
    if(f==='ult')P.ult.eden=P.ult.nesis=100;else if(f==='link')P.link=100;else if(f==='hp')healAll(1);
    else if(f==='reset'){PRAC.dmg=[];PRAC.total=0;PRAC.max=0;pracStats();}else if(f==='exit'){toTitle();}b.blur();});
  el.querySelectorAll('button[data-p]').forEach(b=>b.onclick=()=>{SFX.ui();pracSpawn(b.dataset.p);b.blur();});
  pracInfo();pracStats();
}
function pracInfo(){const k=P.active,w=heldOf(k),K=KIT[w],b=backOf(k),o=EMO_WEAPONS[w];const el=$('pwInfo');if(!el)return;
  const fx={anger:'피해 +35%',fear:'적 경직',sorrow:'링크 게이지 축적',joy:'맞힐 때마다 회복',pride:'보스·거구 피해 +50%'};
  el.innerHTML=`<i style="color:${K.col}">●</i> ${CH[k].name} — 손 ${WEAPONS[w].name}${o?' ('+EMO_INFO[o.emo].n+'의 바디움)':''} · 등 ${WEAPONS[b].name}<br><small>E ${K.e.n}${o?' · '+fx[o.emo]:''} · 호출 ${KIT[b].call.n} · 권능 Q ${CH[k].q.full} · 궁극기 ${ultName(k)}</small>`;}
function pracSpawn(k){
  const cx=B.w/2,cy=B.h*.34;
  if(k==='clear'){for(const e of B.en)if(e.alive){e.alive=false;}B.bossIds=[];B.haz=[];B.eb=[];B.hud=null;return;}
  if(k==='dummy1')spawn('pdummy',cx,cy);
  else if(k==='dummy3')for(let i=-1;i<=1;i++)spawn('pdummy',cx+i*170,cy+Math.abs(i)*40);
  else if(k==='mob'){for(let i=0;i<5;i++)spawn('claw',cx+rand(-260,260),cy+rand(-80,60));for(let i=0;i<2;i++)spawn('spitter',cx+rand(-300,300),cy-60);}
  else if(k==='brute')spawn('brute',cx,cy);
  else if(k==='phasis'){const e=spawn('phasis',cx,cy-40);B.bossIds.push(e);}
  B.hud=null;
}
function pracStats(){
  const el=$('pStat');if(!el||!B)return;const now=B.t;PRAC.dmg=PRAC.dmg.filter(d=>now-d[0]<5);
  const d5=PRAC.dmg.reduce((s,d)=>s+d[1],0),span=Math.max(1,Math.min(5,PRAC.dmg.length?now-PRAC.dmg[0][0]:1));
  el.innerHTML=`<span>최근 5초 DPS</span><b>${Math.round(d5/span)}</b><span>누적 피해</span><b>${Math.round(PRAC.total)}</b><span>최대 일격</span><b>${PRAC.max}</b>`;
  const key=P.held.eden+P.back.eden+P.held.nesis+P.back.nesis+P.active;
  if(PRAC._w!==key){PRAC._w=key;for(const k of ['eden','nesis']){PRAC.load[k]=[P.held[k],P.back[k]]; // X로 바꾼 무기를 창에도 반영
    document.querySelectorAll(`#pracBody select[data-k=${k}]`).forEach(el=>{el.value=PRAC.load[k][+el.dataset.s];});}pracInfo();}
}
function pracDamage(d){if(!PRAC.on)return;PRAC.dmg.push([B.t,d]);PRAC.total+=d;PRAC.max=Math.max(PRAC.max,d);}
/* 숫자 키로 제한 해제 켜기/끄기 (X를 누른 채 숫자는 무기 선택) */
function pracToggle(i){const o=PRAC_OPTS[i];if(!o||!B)return;const k=o[0];PRAC.opt[k]=!PRAC.opt[k];SFX.ui();
  toast(o[1]+' '+(PRAC.opt[k]?'켜짐':'꺼짐'));const c=document.querySelector(`#pracBody input[data-o=${k}]`);if(c)c.checked=PRAC.opt[k];}
function togglePrac(){if(!PRAC.on||!B)return;const el=$('prac');el.classList.toggle('min');if(!el.classList.contains('min'))releaseLock();SFX.ui();}
$('mPrac').onclick=()=>{audioInit();SFX.ui();startPractice();};
$('pracT').onclick=e=>{e.stopPropagation();togglePrac();};
$('pracB').onclick=e=>{e.stopPropagation();togglePrac();};
Object.assign(BATTLE_NAMES,{practice:'연습장'});
