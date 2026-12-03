/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.9.11
   js/main.js — 시작과 메인 루프
   ================================================================== */
'use strict';
/* 파일 점검 — GitHub에 일부 파일만 올렸을 때 무엇이 빠졌는지 타이틀 화면에 알려 준다 */
(function fileCheck(){
  const NEED=[['assets/images.js','IMAGES'],['assets/weapons.js','WEAPONS'],['assets/avatars.js','AVATARS'],['assets/effects.js','FX'],['assets/halos.js','HALOS'],
    ['assets/items.js','ITEMS'],['assets/backgrounds.js','BACKGROUNDS'],['js/core.js','SAVE'],['js/story.js','SCRIPT'],['js/battle.js','BATTLES'],['js/vadium.js','EMO_ULT'],
    ['js/singulis.js','SING'],['js/bosses.js','TOP_BOSSES'],['js/finalboss.js','FINAL_BOSSES'],['js/practice.js','PRAC']];
  const miss=[];for(const [f,g] of NEED){let ok=false;try{ok=eval('typeof '+g)!=='undefined';}catch(e){}if(!ok)miss.push(f);}
  const errs=(window.__loadErr||[]).slice(0,6);
  if(!miss.length&&!errs.length)return;
  const el=document.getElementById('fileErr');
  el.innerHTML='<b>파일 점검 — 일부 파일이 없거나 버전이 섞여 있어요</b>'+(miss.length?'<div>빠졌거나 못 불러온 파일: '+miss.join(', ')+'</div>':'')+
    (errs.length?'<div>오류: '+errs.join('<br>')+'</div>':'')+'<small>zip 안의 파일을 모두 같은 버전으로 올린 뒤 새로고침(Ctrl+F5) 해 주세요. 휴대폰은 탭을 닫고 다시 열어 주세요.</small>';
  el.classList.remove('hide');
})();
(function boot(){
  let ok=false;
  try{ok=R3.init(glc);}catch(e){console.error(e);ok=false;}
  if(!ok){$('nogl').classList.remove('hide');return;}
  FX.init();resize();window.addEventListener('resize',resize);
  let last=performance.now();
  function frame(now){
    const ms=now-last;let rdt=Math.min(.05,ms/1000);last=now;gfxTick(ms);
    if(GS.paused)rdt=0;
    GS.t+=rdt;
    try{
      if(GS.view==='halo'){STAGE.set('haloview');STAGE.draw(Math.min(.05,ms/1000));ov.setTransform(1,0,0,1,0,0);ov.clearRect(0,0,ovc.width,ovc.height);}
      else if(B&&(GS.mode==='battle'||GS.mode==='over'||GS.mode==='result')){
        if(GS.mode==='battle'&&!GS.map)battleUpdate(rdt);
        if(B){render3D(rdt);updateHud();}
      }else{
        STAGE.set(GS.bg);STAGE.draw(rdt);dlgUpdate(rdt);
        ov.setTransform(1,0,0,1,0,0);ov.clearRect(0,0,ovc.width,ovc.height);
      }
    }catch(err){console.error(err);}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
/* 테스트·디버그용 접근점 */
window.ASDBG={GS,get B(){return B},get P(){return P},inp,startBattle,startChapter,nextStep,skipToAction,run,SAVE,R3,STAGE};
