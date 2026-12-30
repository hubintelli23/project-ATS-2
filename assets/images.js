/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.11.0
   assets/images.js — 이미지 목록 (인물 일러스트 · 무기 · 문양)

   새 이미지 추가 방법
   1) 파일을 assets/img/chars (인물) · weapons (무기) · icons (문양) 폴더에 넣는다 (webp·png·jpg 모두 가능)
   2) 아래 목록에 한 줄 추가:  아이디:{name:'표시 이름', file:'chars/파일이름.webp'}
   3) 대사에 쓰려면 js/story.js 의 SPK 에서 그 인물에 img:'아이디' 를 넣는다
   faction: 감정 문양(joy·anger·pride·fear·sorrow) — 대화 이름표 옆에 표시
   glow: '권능 집중' 모습 — 권능의 에너지가 모였을 때 옷에 파란 선이 빛나는 특수 모드
         (궁극기 게이지 가득 · 궁극기 · 링크 컷인, 대본 @power 이든 on)
   ================================================================== */
'use strict';
const IMG_BASE='assets/img/';
const IMAGES={
  chars:{
    eden:{name:'이든',file:'chars/eden.webp',glow:'chars/eden_glow.webp',sub:'대행자 · 남성'},
    eden_s1:{name:'대행자 (시즌 1 · 회상)',file:'chars/agent_m.webp',sub:'회상 장면 전용'},
    eden_s1_f:{name:'대행자 · 여성 (시즌 1 · 회상)',file:'chars/agent_f.webp',sub:'회상 장면 전용'},
    eden_f:{name:'이든',file:'chars/eden_f.webp',glow:'chars/eden_f_glow.webp',sub:'대행자 · 여성'},
    nesis:{name:'네시스',file:'chars/nesis.webp',glow:'chars/nesis_glow.webp',sub:'집행자'},
    nesis_executor:{name:'네시스 (집행자)',file:'chars/nesis_executor.webp'},
    nesis_traveler:{name:'네시스 (여행자)',file:'chars/nesis_traveler.webp'},
    sentia:{name:'센티아',file:'chars/sentia.webp',sub:'이든의 에고 웨폰'},
    sensus:{name:'센수스',file:'chars/sensus.webp',sub:'이든의 에고 웨폰'},
    klausroom:{name:'클라우스룸',file:'chars/claustrum.webp',sub:'네시스의 콘솔라티오'},
    eruptio:{name:'이럽디오',file:'chars/eruptio.webp',sub:'네시스의 콘솔라티오'},
    ethos:{name:'에토스',file:'chars/ethos.webp',sub:'대 기록관'},
    pathos:{name:'파토스',file:'chars/pathos.webp',sub:'감정 공학 · 의상 설계'},
    kairos:{name:'카이로스',file:'chars/kairos.webp',sub:'시공간 관측'},
    mythos:{name:'뮤토스',file:'chars/mythos.webp',sub:'무구 연구 · 정보 분석'},
    exultance:{name:'액슐탄스',file:'chars/exsultans.webp',sub:'기쁨의 몰레스',faction:'joy'},
    ella:{name:'엘라',file:'chars/ella.webp',sub:'기쁨의 레비스',faction:'joy'},
    ira:{name:'이라',file:'chars/ira.webp',sub:'분노의 파레스',faction:'anger'},
    arrogant:{name:'아르간트',file:'chars/arrogant.webp',sub:'교만의 파레스',faction:'pride'},
    lugus:{name:'루구스',file:'chars/lugus.webp',sub:'슬픔의 몰레스',faction:'sorrow'},
    furor:{name:'푸로르',file:'chars/furor.webp',sub:'분노의 몰레스',faction:'anger'},
    // ── 감정의 우니타스 5팀 (팀마다 3명) ──
    lira:{name:'리라',file:'chars/lira.webp'},
    recto:{name:'렉토',file:'chars/recto.webp'},
    luminas:{name:'루미나스',file:'chars/luminas.webp',sub:'기쁨의 바디움',faction:'joy'},
    majes:{name:'마제스',file:'chars/majes.webp'},
    mattus:{name:'매투스',file:'chars/mattus.webp',sub:'두려움의 레비스',faction:'fear'},
    ventus:{name:'벤투스',file:'chars/ventus.webp',sub:'교만의 바디움',faction:'pride'},
    stilla:{name:'스틸라',file:'chars/stilla.webp'},
    altus:{name:'알투스',file:'chars/altus.webp',sub:'교만의 레비스',faction:'pride'},
    epitaph:{name:'에피타프',file:'chars/epitaph.webp'},
    exodus:{name:'엑소더스',file:'chars/exodus.webp'},
    elegia:{name:'엘레기아',file:'chars/elegia.webp'},
    ignis:{name:'이그닉스',file:'chars/ignis.webp',sub:'분노의 바디움',faction:'anger'},
    index:{name:'인덱스',file:'chars/index.webp'},
    zelida:{name:'젤리다',file:'chars/zelida.webp',sub:'슬픔의 바디움',faction:'sorrow'},
    jubilo:{name:'쥬빌로',file:'chars/jubilo.webp'},
    terror:{name:'테로르',file:'chars/terror.webp',sub:'두려움의 바디움',faction:'fear'},
    tremor:{name:'트레모르',file:'chars/tremor.webp'},
    tristatia:{name:'트리스타티아',file:'chars/tristatia.webp',sub:'슬픔의 파레스',faction:'sorrow'},
    tibor:{name:'티보르',file:'chars/tibor.webp',sub:'두려움의 파레스',faction:'fear'},
    pyros:{name:'피로스',file:'chars/pyros.webp'},
    auren:{name:'아우렌',file:'chars/auren.webp',sub:'우니타스의 수장 · 통합의 군주'},
    auren_battle:{name:'아우렌 (전투)',file:'chars/auren_battle.webp',sub:'우니타스의 수장 · 전투 모습'},
    auren_awaken:{name:'아우렌 (각성)',file:'chars/auren_awaken.webp',sub:'우니타스의 수장 · 각성한 모습'},
    // ---- 시즌 2 확정 이미지 (v0.10.0) ----
    abaddon:{name:'아바돈',file:'chars/abaddon.webp',sub:'이계 · 소멸의 신'},
    anubis:{name:'아누비스',file:'chars/anubis.webp',sub:'아바돈의 화신체 · 아포칼립스'},
    nebula:{name:'네블라',file:'chars/nebula.webp',sub:'아바돈의 초석 · 풍화·균열'},
    carcer:{name:'카르케르',file:'chars/carcer.webp',sub:'아바돈의 초석 · 정적·망집'},
    nelitas:{name:'넬리타스',file:'chars/nelitas.webp',sub:'아바돈의 초석 · 허무'},
    tehom:{name:'테흠',file:'chars/tehom.webp',sub:'이계 · 창조의 신'},
    tiamat:{name:'티아마트',file:'chars/tiamat.webp',sub:'테흠의 화신체 · 카오스'},
    mutatio:{name:'무타티오',file:'chars/mutatio.webp',sub:'테흠의 초석 · 변이·증식'},
    orbis:{name:'오르비스',file:'chars/orbis.webp',sub:'테흠의 초석 · 혼돈·융해'},
    phasis:{name:'파시스',file:'chars/phasis.webp',sub:'테흠의 초석 · 강림'},
    lethe:{name:'레테',file:'chars/lethe.webp',sub:'현계 · 소멸(망각)의 신'},
    lena:{name:'레나',file:'chars/lena.webp',sub:'레테의 화신체 · 오블리비언'},
    stele:{name:'스텔레',file:'chars/stele.webp',sub:'레테의 초석 · 이름·언어'},
    vinculum:{name:'빈쿨룸',file:'chars/vinculum.webp',sub:'레테의 초석 · 인연·고통'},
    tabula:{name:'타블라',file:'chars/tabula.webp',sub:'레테의 초석 · 존재'},
    ader:{name:'아더',file:'chars/ader.webp',sub:'아이테르의 화신체 · 제네시스'},
    fabrica:{name:'팹리카',file:'chars/fabrica.webp',sub:'아이테르의 초석 · 형상·규격'},
    edictum:{name:'에딕툼',file:'chars/edictum.webp',sub:'아이테르의 초석 · 복원·율법'},
    fixio:{name:'픽시오',file:'chars/fixio.webp',sub:'아이테르의 초석 · 인과'},
    hael:{name:'하엘',file:'chars/hael.webp',sub:'쿠피디타스 · 교만'},
    hael2:{name:'하엘 (각성)',file:'chars/hael2.webp',sub:'쿠피디타스 · 교만 · 각성한 모습'},
    logan:{name:'로간',file:'chars/logan.webp',sub:'쿠피디타스 · 탐욕'},
    siren:{name:'시렌',file:'chars/siren.webp',sub:'쿠피디타스 · 질투'},
    taerak:{name:'태락',file:'chars/taerak.webp',sub:'쿠피디타스 · 분노'},
    lias:{name:'리아스',file:'chars/lias.webp',sub:'쿠피디타스 · 색욕'},
    mugan:{name:'무간',file:'chars/mugan.webp',sub:'쿠피디타스 · 폭식'},
    ren:{name:'렌',file:'chars/ren.webp',sub:'쿠피디타스 · 나태'},
  },
  weapons:{
    sentia:{name:'센티아',file:'weapons/sentia.webp'},
    sensus:{name:'센수스',file:'weapons/sensus.webp'},
    eruptio:{name:'이럽디오',file:'weapons/eruptio.webp'},
    anabiosi:{name:'아나비오시',file:'weapons/anabiosi.webp'},
    arrogant:{name:'아르간트의 무기',file:'weapons/arrogant.webp'},
    arche:{name:'아르케',file:'weapons/arche.webp'},
    exultance:{name:'액슐탄스의 무기',file:'weapons/exultance.webp'},
    ira:{name:'이라의 무기',file:'weapons/ira.webp'},
    tristatia:{name:'트리스타티아의 무기',file:'weapons/tristatia.webp'},
    tibor:{name:'티보르의 무기',file:'weapons/tibor.webp',sub:'두려움의 파레스 티보르가 쓰는 검'},
    klausroom:{name:'클라우스룸',file:'weapons/klausroom.webp',sub:'네시스의 검 · 콘솔라티오'},
    lugus:{name:'루구스의 무기',file:'weapons/lugus.webp',sub:'슬픔의 몰레스'},
    mattus:{name:'매투스의 무기',file:'weapons/mattus.webp',sub:'두려움의 레비스'},
    ella:{name:'엘라의 무기',file:'weapons/ella.webp',sub:'기쁨의 레비스'},
    altus:{name:'알투스의 무기',file:'weapons/altus.webp',sub:'교만의 레비스'},
    furor:{name:'푸로르의 무기',file:'weapons/furor.webp'},
    voidshade_great:{name:'공허의 파편 · 보이드셰이드 (대검)',file:'weapons/voidshade_great.webp'},
    voidshade_straight:{name:'공허의 파편 · 보이드셰이드 (직검)',file:'weapons/voidshade_straight.webp'},
  },
  icons:{
    sentia:{name:'센티아 문양',file:'icons/sentia.webp'},
    sensus:{name:'센수스 문양',file:'icons/sensus.webp'},
    klausroom:{name:'클라우스룸 문양',file:'icons/klausroom.webp'},
    eruptio:{name:'이럽디오 문양',file:'icons/eruptio.webp'},
    anabiosi:{name:'아나비오시 문양',file:'icons/anabiosi.webp'},
    arche:{name:'아르케 문양',file:'icons/arche.webp'},
    voidshard:{name:'공허의 파편 문양',file:'icons/voidshard.webp'},
    void:{name:'태초의 공허',file:'icons/void.webp',sub:'이든의 권능'},
    fusion:{name:'흡융',file:'icons/fusion.webp',sub:'네시스의 권능'},
    pride:{name:'교만',file:'icons/pride.webp'},
    joy:{name:'기쁨',file:'icons/joy.webp'},
    fear:{name:'두려움',file:'icons/fear.webp'},
    anger:{name:'분노',file:'icons/anger.webp'},
    sorrow:{name:'슬픔',file:'icons/sorrow.webp'},
    pride_c:{name:'교만 결정',file:'icons/pride_c.webp'},
    joy_c:{name:'기쁨 결정',file:'icons/joy_c.webp'},
    fear_c:{name:'두려움 결정',file:'icons/fear_c.webp'},
    anger_c:{name:'분노 결정',file:'icons/anger_c.webp'},
    sorrow_c:{name:'슬픔 결정',file:'icons/sorrow_c.webp'},
  },
};
const imgSrc=f=>IMG_BASE+f;
/* 이든 성별 (v0.10.0) — 설정의 '이든: 남성/여성'에 따라 이든 일러스트를 바꿔 끼운다.
   게임 곳곳은 IMAGES.chars.eden 만 보면 되고, 도감에도 고른 성별 하나만 나온다. */
const EDEN_ART={m:IMAGES.chars.eden,f:IMAGES.chars.eden_f,s1m:IMAGES.chars.eden_s1,s1f:IMAGES.chars.eden_s1_f};
delete IMAGES.chars.eden_f;delete IMAGES.chars.eden_s1_f;
function applyEdenArt(g){const f=g==='f';IMAGES.chars.eden=f?EDEN_ART.f:EDEN_ART.m;IMAGES.chars.eden_s1=f?EDEN_ART.s1f:EDEN_ART.s1m;}
