/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.13.0
   js/main.js — 시작과 메인 루프
   ================================================================== */
'use strict';
/* 파일 점검 — GitHub에 일부 파일만 올렸을 때 무엇이 빠졌는지 타이틀 화면에 알려 준다 */
(function fileCheck(){
  // [파일, 이 파일이 최신(v0.23.0)이면 있어야 하는 것]
  const NEED=[['assets/images.js',"IMAGES.chars.auren"],['assets/weapons.js',"WEAPONS.anabiosi.kind==='dual'"],['assets/avatars.js',"AVATARS.nelitas"],
    ['assets/effects.js','FX'],['assets/halos.js','HALOS'],['assets/items.js','ITEMS'],['assets/backgrounds.js','BACKGROUNDS.kenoba'],['assets/vnbg.js','VNBG.nightsky'],
    ['js/core.js',"VERSION==='v0.23.0'"],['js/story.js',"STORY_VER==='v0.23.0'"],['js/story_full.js',"RAW_FULL[21]"],['js/battle.js','awakeAct'],['js/vadium.js','ultName'],
    ['js/singulis.js',"singAllowed&&BATTLE_CH!==undefined"],['js/bosses.js','dbPress'],['js/finalboss.js','FINAL_BOSSES'],['js/practice.js','pracToggle']];
  const miss=[];for(const [f,g] of NEED){let ok=false;try{ok=!!eval(g);}catch(e){}if(!ok)miss.push(f);}
  window.__fileMiss=miss;showFileErr();
})();
function showFileErr(){
  const miss=window.__fileMiss||[],errs=(window.__loadErr||[]).slice(-6);
  if(!miss.length&&!errs.length)return;
  const el=document.getElementById('fileErr');
  el.innerHTML='<b>파일 점검 — 일부 파일이 없거나 예전 버전이에요</b>'+(miss.length?'<div>빠졌거나 예전 버전인 파일: '+miss.join(', ')+'</div>':'')+
    (errs.length?'<div>오류: '+errs.join('<br>')+'</div>':'')+'<small>이 파일들을 zip 안의 것으로 다시 올린 뒤 새로고침(Ctrl+F5) 해 주세요. 휴대폰은 탭을 닫고 다시 열어 주세요. 상자를 누르면 닫혀요.</small>';
  el.classList.remove('hide');el.onclick=()=>el.classList.add('hide');
}
// 실행 중 오류(연습장 진입 등)도 화면에 표시
addEventListener('error',e=>{if(e.filename)setTimeout(showFileErr,0);});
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
      const vn2d=!GS.view&&!(B&&(GS.mode==='battle'||GS.mode==='over'||GS.mode==='result'))&&(GS.mode==='dialog'||GS.mode==='card'||GS.mode==='choice')&&GS.bg&&GS.bg!=='title';
      VN.on(vn2d); // 스토리는 2D, 전투는 3D
      if(vn2d){VN.draw(GS.bg,rdt);dlgUpdate(rdt);ov.setTransform(1,0,0,1,0,0);ov.clearRect(0,0,ovc.width,ovc.height);}
      else if(GS.view==='halo'){STAGE.set('haloview');STAGE.draw(Math.min(.05,ms/1000));ov.setTransform(1,0,0,1,0,0);ov.clearRect(0,0,ovc.width,ovc.height);}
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
titleRefresh(); // 저장된 진행이 있으면 '이어하기' 표시
/* 테스트·디버그용 접근점 */
window.ASDBG={GS,get B(){return B},get P(){return P},inp,startBattle,startChapter,nextStep,skipToAction,run,SAVE,R3,STAGE};
