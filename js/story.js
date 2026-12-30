/* ==================================================================
   액팅 소울 : 0 — 신들의 종언 (시즌 2 체험판)  v0.13.0
   js/story.js — 등장인물, 대본, 대화 진행, 대화 장면(3D 무대)

   대본(RAW) 줄 형식
     #card 제 1막|제목   막 제목 카드
     @bg forge           배경 전환 (assets/backgrounds.js 의 아이디)
     이든: 대사           인물 대사 (SPK 에 등록된 이름)
     > 문장               나레이션
     [sys] 문장           시스템 메시지
     !battle tut         전투 시작 (js/battle.js 의 BATTLES 아이디)
     !end                체험판 종료
   ================================================================== */
/* ---------------- speakers ---------------- */
const STORY_VER='v0.22.3'; // 파일 점검용
const SPK={
  '이든':{av:'eden',c:'#b49bff',full:'대행자 이든'},
  '네시스':{av:'nesis',c:'#9fdcff',full:'집행자 네시스'},
  '센티아':{c:'#59c8ff',e:'센',full:'센티아'},
  '센수스':{c:'#c77dff',e:'수',full:'센수스'},
  '클라우스룸':{c:'#eef3ff',e:'클',full:'클라우스룸'},
  '이럽디오':{c:'#4dff6a',e:'이',full:'이럽디오'},
  '에토스':{c:'#cfdcea',e:'E',full:'대 기록관 에토스'},
  '파토스':{c:'#a8c3dd',e:'P',full:'파토스'},
  '뮤토스':{c:'#a8c3dd',e:'M',full:'뮤토스'},
  '카이로스':{c:'#a8c3dd',e:'K',full:'카이로스'},
  '우니타스 대원':{av:'unitas',c:'#ff8f6b',e:'대',full:'분노의 우니타스 대원'},
  '다른 대원':{av:'unitas',c:'#ffa07a',e:'대',full:'분노의 우니타스 대원'},
  '액슐탄스':{c:'#ffd166',e:'액',full:'액슐탄스 · 기쁨의 몰레스'},
  '엘라':{c:'#ffe08a',e:'엘',full:'엘라 · 기쁨의 레비스'},
  '이라':{av:'ira',c:'#ff5c5c',e:'이',full:'이라 · 분노의 파레스'},
  '아르간트':{c:'#e0c3ff',e:'아',full:'아르간트 · 교만의 파레스'},
  '티보르':{c:'#7fa6c9',e:'티',full:'티보르 · 두려움의 파레스'},
  '루구스':{c:'#6c8fb3',e:'루',full:'루구스 · 슬픔의 몰레스'},
  '알투스':{c:'#d4b5ff',e:'알',full:'알투스 · 교만의 레비스'},
  '푸로르':{av:'furor',c:'#ff4d4d',e:'푸',full:'푸로르 · 분노의 몰레스'},
  '신체 변형의 피조물':{av:'karo',c:'#b07cff',e:'변',full:'신체 변형의 피조물 · 무타티오의 상급 피조물'},
  '골격 비대의 피조물':{av:'osa',c:'#9a7cff',e:'골',full:'골격 비대의 피조물 · 무타티오의 상급 피조물'},
  '심연의 피조물':{av:'abi',c:'#b46cff',e:'심',full:'심연의 피조물 · 파시스의 하급 피조물'},
  '종말의 피조물':{av:'mor',c:'#9a9ab8',e:'종',full:'종말의 피조물 · 파시스의 하급 피조물'},
  '추락의 피조물':{av:'fall',c:'#8f8a9e',e:'추',full:'추락의 피조물 · 넬리타스의 하급 피조물'},
  '부정의 피조물':{av:'neg',c:'#b8b4c8',e:'부',full:'부정의 피조물 · 넬리타스의 하급 피조물'},
  '넬리타스':{av:'nelitas',c:'#cfc8e0',e:'넬',full:'넬리타스 · 아바돈의 제3 초석 (허무)'},
  '파시스':{av:'phasis',c:'#d08cff',e:'파',full:'파시스 · 테흠의 제3 초석 (강림)'},
  '안식의 마을 주민':{c:'#b8b0a0',e:'民',full:'안식의 마을 주민'},
};

/* 대사 인물 ↔ 일러스트 (assets/images.js 의 chars 아이디) · 소속 감정 문양 */
const SPK_IMG={'이든':'eden','네시스':'nesis','센티아':'sentia','센수스':'sensus','클라우스룸':'klausroom','이럽디오':'eruptio',
  '에토스':'ethos','파토스':'pathos','뮤토스':'mythos','카이로스':'kairos','액슐탄스':'exultance','엘라':'ella',
  '이라':'ira','티보르':'tibor','루구스':'lugus','알투스':'altus','푸로르':'furor','아르간트':'arrogant','파시스':'phasis','넬리타스':'nelitas'};
const SPK_FAC={'우니타스 대원':'anger','다른 대원':'anger','이든':'void','네시스':'fusion'};
for(const n in SPK_IMG)if(SPK[n])SPK[n].img=SPK_IMG[n];
for(const n in SPK){const i=SPK[n].img&&IMAGES.chars[SPK[n].img];SPK[n].fac=(i&&i.faction)||SPK_FAC[n]||null;}
/* 주인공 쪽(왼쪽에 서는 인물) */
const ILLUSTRATED=new Set(Object.values(SPK_IMG));
const LEFT_SIDE=new Set(['eden','eden_s1','eden_s1_f','nesis','sentia','sensus','klausroom','eruptio']);

/* ---------------- script ---------------- */
const RAW={
0:`#card 프롤로그|침묵의 약속
@bg tower
> 1,000일 전, 모든 인과가 뒤바뀐 그날.
@cg fusion
> '흡융의 탑' 최상층은 비명과도 같은 사슬 소리로 가득했다. 집행자 네시스는 증오에 미쳐 날뛰었고, 대행자 이든은 그녀의 목을 겨누는 대신 손을 뻗었다.
> 그것은 처단이 아닌 포식이었다.
@cg void
> 이든의 권능 [태초의 공허]가 네시스를 좀먹던 저주와 업보를 통째로 삼켰다. 텅 빈 그릇이 된 그녀의 영혼에 죽은 리라의 용서가 깃들어, 새로운 신격의 씨앗이 맺혔다.
@cg off
@show eden_s1
> 이든은 그 신격을 봉인하고, 그날의 진실을 그녀의 기억에서 지운 채 평범한 소녀로서의 삶을 선물하려 했다.
> 하지만 이든은 몰랐다. 네시스가 단 한 순간도 잊지 않았음에도, 대행자가 바란 '평범한 소녀'를 연기하며 침묵을 선택했다는 것을.
@hide
@bg forge
> 공허와 흡융의 대 전쟁이 끝난 지 정확히 3년. 잿빛 폐허 위로, 하늘을 뒤덮은 공허 게이트가 차가운 빛의 가루를 소리 없이 흩뿌린다.
> 스테일 마을의 낡은 대장간. 대행자 이든은 1,000일이 넘는 시간 동안 이곳을 지켰다. 대행자는 신의 권능을 가진 채, 가장 인간답게 이 잿빛 시간을 견뎌왔다.
이럽디오: 마스터, 저 하늘의 공허 게이트가 오늘따라 유독 기분 나쁘게 번뜩여. 3년이나 참았으면 이제 저 가짜 하늘을 찢어발길 때도 됐잖아?
클라우스룸: 진정하십시오, 이럽디오. 저 너머는 켄오바의 영역입니다. 게이트 이면의 정체조차 파악하지 못한 채 덤벼드는 건 자살 행위나 다름없습니다.
이럽디오: 진정? 3년 동안 썩어가는 이 무덤에서 진정만 하다가 죽을 거냐!
네시스: 둘 다 그만해. ……이든이 3년 동안 지켜 온 곳이야. 무덤이라고 부르지 마.
이럽디오: ……쳇. 알았어, 마스터.
> 똑— 똑— 굳게 닫혀 있던 대장간의 낡은 문 너머로 규칙적인 노크음이 들려왔다.
> 쏟아져 들어온 것은 회색 빛이 아닌, 인공적이고 차가운 백색 조명. 정밀한 푸른 회로가 새겨진 무장을 갖춘 집단이 서 있었다.
에토스: 이든 님, 그리고 네시스 님. 시간이 되었습니다.
네시스: 아카이브……. 결국 올 것이 왔네요. 우리가 붙잡고 있던 이 시간도…….
에토스: 백의 관측탑에서 공허 게이트 내부에 이상한 에너지가 움직이는 것을 관측했습니다. 거짓된 평화라 해도, 더 이상 유지되기는 힘들어 보입니다.
> 이든은 3년 동안 손때가 묻은 모루를 마지막으로 한 번 쓸어내렸다.
> 네시스는 그 손끝을 오래 바라보았다. 이 따뜻한 3년이 누구를 위한 시간이었는지, 그녀는 누구보다 잘 알고 있었다.
이든: ......가자. 더 이상 미룰 수는 없겠군.
@bg ark
> 눈 깜짝할 사이 공간이 접혀 들어갔다. 다시 눈을 떴을 때 보인 것은 하늘 높이 솟은 백의 관측탑과 거대한 중앙 기록소, 그리고 열기를 내뿜는 백의 대장간이었다.
에토스: 어서 오십시오. 인류의 마지막 연대기이자, 신들에게 대항할 유일한 연산 장치. 저희의 방주, 레지스트리에 오신 것을 환영합니다.`,

1:`#card 제 1막|재회와 잿빛 평화
@bg ark
> 3년 전 광신에 젖어 있던 아카이브의 모습은 온데간데없었다. 푸른 격자무늬의 렐리움 회로들이 신경계처럼 뻗어 나가며 공간을 지탱하고 있었다.
센수스: 우와! 쟤네들 진짜 3년 사이에 딴사람이 됐네? 이든, 저기 떠다니는 푸른 빛들 다 뭐야?
센티아: 비효율적인 신앙심을 버리고 실용적인 무력을 택한 결과지. 저들의 장비는 현계 신의 인과율 고정 기술을 일부 복제한 것으로 보여.
에토스: 먼저 두 분의 능력치를 재검사해 볼 필요가 있겠군요. 이든 님의 출력값은 여전히 안정적입니다. 하지만 네시스 님은 상황이 다릅니다.
에토스: 네시스 님, 당신은 이든 님이 배려로 만들어준 그 침묵 속에서도 단 한 번도 '망각'을 선택하지 않으셨더군요.
> 이든의 눈이 미미하게 커졌다. 네시스의 기억이 지워지지 않았다는 사실을, 대행자는 처음 알게 되었다.
네시스: 이제 저를 위해 모르는 척하지 않아도 돼요, 이든. 저는 단 한 순간도 잊은 적 없으니까요. 당신이 만들어준 그 따뜻한 시간 속에서, 저는 제 힘을 증명할 준비를 마쳤어요.
이든: ……미안하다. 네가 혼자 그 기억과 힘을 감당하게 해서.
네시스: 아니에요. 덕분에 3년 동안 정말 따뜻했으니까요.
@bg chamber
에토스: 이 안식은 유통기한이 다했습니다. 에테르 시뮬레이션 챔버를 기동하죠. 시뮬레이션 중 입은 부상은 종료 시 모두 회복되니, 걱정 말고 연습하십시오.
센수스: 와! 이거 진짜 같다! 이든, 저기 큰 놈은 내가 쪼개버릴게! 헤헤, 신난다!
센티아: 적당히 좀 날뛰어! 이든 손목 나가는 꼴 보기 싫으니까 제대로 휘두르기나 해!
!battle tut
에토스: 방금 전의 출력값은 3년 전과는 비교도 할 수 없을 만큼 선명하군요. 이것이 대행자에 대한 진심 어린 신뢰의 결과입니까?
네시스: ……! 그런 걸... 입 밖으로 내지 않아도 되잖아요, 에토스.
이든: ……충분하다, 네시스.
> 네시스는 작은 목소리로 대답하며, 이든의 옷자락을 아무도 모르게 살짝 붙잡았다.
센수스: 헤헤, 역시 둘이 같이 있을 때가 제일 보기 좋아! 그치, 센티아 언니?
센티아: 누가 그래? …뭐, 이번 합은 아주 조금... 아주 조금 봐줄 만했어. 다음부턴 더 잘하라고.
에토스: 방금 여러분이 상대한 것은 '과거의 잔영'일 뿐입니다. 그 3년 동안, 공허체와 폴른은 저희 몰래 진화를 준비하고 있었을지도 모릅니다. 평화가 끝나는 것……. 그것이 두 분이 짊어진 숙명이겠지요.
이든: ……숙명이라. 이미 알고 있다. 평화는 늘 폭풍 전야처럼 짧았으니까.
이든: 그나저나 클라우스룸이 말하던 그 켄오바라는 곳은 대체 뭐지?
에토스: 여러분이 흔히 '저편의 세계'라고 부를 곳입니다. 네시스 님의 무구 콘솔라티오 두 자루도, 바로 켄오바에서 넘어온 존재지요.
> 무구들이 아카이브의 연산과 자연스럽게 맞물려 돌아가는 모습을 볼 때마다, 네시스의 가슴 한구석에는 서늘한 소외감이 스쳐 지나갔다.
파토스: 아카이브의 감정 공학 및 의상 설계를 담당하는 파토스예요. 이 의복에는 나노 렐리움 기술이 집약되어 있어서, 전투 중 훼손되더라도 실시간으로 구조를 재구성해요.
카이로스: 그리고 이 브로치는 아카이브의 중앙 연산 장치 '라그나'와 여러분을 잇는 단말기입니다.
뮤토스: 켄오바의 유산인 콘솔라티오라니... 흥미롭네요. 나중에 시간이 나면 제 작업실에 들러 주실 수 있을까요? 꼭 연구해 보고 싶어요.
@bg plaza
> 챔버를 나선 일행이 처음 발을 디딘 곳은 레지스트리의 중앙 광장. 신분이나 출신에 상관없이 누구나 편히 쉬며 물건을 주고받는 곳이었다.
안식의 마을 주민: ……죄송합니다. 과거 우리가 당신들에게 거짓된 안식만을 강요했던 것을, 이제야 깨달았습니다.
이든: 정말 이곳은 활기찬 기운으로 가득한 곳이군... 나쁘지만은 않아.
센수스: 와아! 맛있는 냄새가 엄청 많아! 이든, 저기 파는 거 뭐야? 과자다! 나 저거 먹어볼래!
네시스: 센수스, 그건 저의 마을에서 아이들이 즐겨 먹던 보리 과자예요. 씹을수록 고소하고 달콤해서… 당신 입맛에도 잘 맞을 것 같아요.
> 이든은 말없이 과자 몇 봉지를 샀다. 에고들이 옹기종기 모여 과자를 나눠 먹는 모습에, 네시스의 얼굴에도 비로소 옅은 미소가 번졌다.
@bg unity
> 우니타스의 본진, 유니티 하우스의 통합 로비. 이든과 네시스가 나타나자 우니타스 인원들이 일제히 동작을 멈췄다.
액슐탄스: 대행자 이든, 그리고 네시스 님. 에토스 님께 말씀 전해 들었어요. 3년 만이네요.
네시스: 저... 3년 전에는... 죄송했어요. 제가 여러분께 큰 상처를...
액슐탄스: 에이, 사과는 됐어요! 저기 가판대 과자 사 오신 거죠? 그거 광장에서 제일 인기 있는 건데, 센스 있으시네요!
이라: 흥, 과자 한 봉지로 3년의 앙금이 다 씻길 거라 생각하나 보군.
아르간트: …지켜보겠다. 네가 과거의 그 파괴적인 힘을 통제할 자격이 있는지, 아니면 여전히 불안정한 시한폭탄에 불과한지 말이다.
엘라: 과거는 과거일 뿐이잖아요. 지금은 우리와 함께 방주를 지키는 동료고요. 그 과자, 저희도 정말 좋아하거든요.
이든: ......다행이군.
> 네시스는 과자 봉지를 꼭 쥔 채 고개를 숙였다. 용서받았다고 말하기엔 아직 일렀다. 하지만 적어도, 문은 열려 있었다.
@bg alert
> 하지만 그 따뜻한 순간도 잠시, 유니티 하우스의 대형 스크린에 붉은 경고등이 들어왔다. 백의 관측탑으로부터 온 긴급 신호였다.
에토스: 우려하던 변이체들이 나오기 시작했습니다! 켄오바의 공허 기운에 직접 노출되어, 기존의 공허체와 폴른들이 변이한 것 같습니다!
이든: 적들이 나타난 정확한 위치는 어디지?
에토스: 제1 전초기지입니다! 분노의 우니타스 대원들이 방어를 맡고 있는 구역입니다!
이라: 흥, 제1 전초기지라면 푸로르가 지키는 곳이군. 오히려 잘됐어. 우리도 3년 동안 놀고만 있지 않았다는 걸 보여줄 차례야.
이든: 확실히 공허 게이트의 기운이 느껴지는군... 걱정 마라, 네시스. 저 게이트에서 무엇을 보내든, 내가 전부 포식할 테니까.
네시스: 네. 하지만 이번엔 저도 함께 싸울게요. 뒤에서 지켜보기만 하는 건, 3년이면 충분했으니까요.`,

2:`#card 제 2막|창조의 사냥개, 심연의 포식자
@bg alert
에토스: 공허체들의 침입 방향은 제1 전초기지 쪽입니다. 간이 방어막 수치가 위험 수준인 12%까지 떨어졌습니다. 3분 내에 물리적 돌파를 허용하게 됩니다.
이든: 이곳에서 그곳까지의 거리는?
에토스: 직선거리로 약 45km입니다. 일반적인 기동 부대로는 아무리 서둘러도 2시간 이상이 소요됩니다.
네시스: 2시간이라니... 도착하기 전에 전초기지의 인원들이 전부 사망하고 말 거예요. 이든, 무슨 방법이 없을까요?
에토스: 두 분이 입고 계시는 의상에는 아카이브의 공간 전이 시스템과 동기화할 수 있는 리미터가 내장되어 있습니다.
이든: 에토스, 제1 전초기지에 긴급 통신을 연결해라. 우리가 도착하기 30초 전, 방어막을 완전히 해제하라고 전해.
푸로르: 제정신이야, 이든?! 방어막을 해제하면 30초도 못 버티고 괴물들한테 찢긴다고!
이든: 푸로르, 무슨 일이 있어도 그 전에 도착한다. 그러니 나를 믿고 방어막을 해제해라.
푸로르: 좋아, 믿어보지! 전원, 긴장 풀지 마!! 방어막 해제 10초 전!
@bg outpost
> 방어막이 사라진 찰나의 공백을 뚫고, 푸른 궤적이 지면을 강타했다. 먼지 구름 사이로 이든과 네시스가 모습을 드러냈다.
네시스: 늦지... 않았죠? 분노의 우니타스 여러분!
우니타스 대원: ......하아, 죽는 줄 알았네. 대장, 방어막 끄라고 할 때 진심으로 유서라도 써놓을걸 하고 후회했다고요!
다른 대원: 투덜대지 마. 덕분에 우린 살았으니까.
푸로르: 잡담은 나중에! 대행자가 길을 열었으니, 우린 그 뒤를 받친다. 분노의 우니타스, 놈들의 심장부를 짓눌러버려! 간다!
!battle outpost
푸로르: 후우... 정말이지, 미친 도박이었어. 하지만 네 말대로 너희가 새로운 '방패'가 되어줬군. 덕분에 살았다.
푸로르: 방어막 재가동 완료. 제1 전초기지, 위기 상황 종료를 보고한다.
이든: ...단순한 진화가 아니군. 놈들은 우리의 공격 방식을 학습하고 있다.
에토스: 분석 결과... 금속화된 외피가 손톱 끝까지 코팅되어 있습니다. 놈들은 방어막 파장의 한 점에 힘을 집중해 짓이기고 있었습니다.
이든: 이제부터는 시스템이 아니라, 우리가 직접 놈들의 근원을 끊어야 할 때군.
@bg cliff
> 그 뒷모습을, 전장 너머 어두운 절벽 위에서 두 개의 기괴한 그림자가 지켜보고 있었다. 창조의 신 테흠의 계보, 변이의 초석 무타티오의 피조물들이었다.
신체 변형의 피조물: ...보았니? 저것이 무타티오 님께서 경계하시던 '포식자'의 힘이야. 우리 아이들의 금속질 외피마저 단숨에 녹여버리다니, 제법 맛깔나는 힘이네.
골격 비대의 피조물: 이번에는 확실히 수확이 있군. 저 거지 같던 방어막에 확실히 대미지가 박히고 있어.
신체 변형의 피조물: 후후후... 판이 더 재미있어지겠어. 가서 보고드리자고. 무타티오 님께서 기다리고 계셔.
@bg moles
> 우니타스 거점 기지의 회의실. 이든과 네시스, 푸로르가 한쪽에, 거점의 방어 체계를 지탱하는 간부들이 다른 한쪽에 마주 앉았다.
이든: 방어막은 더 이상 절대적인 벽이 아니다. 놈들이 우리 시스템을 완전히 파악하기 전에, 우리가 먼저 놈들의 근거지를 친다.
티보르: 잠깐!!! 강한 너희라면 문제없겠지! 하지만 다른 대원들은? 너에게 그들은 그저 승리를 위해 던져지는 장기말이라는 거야?
루구스: 이미 전초기지에서 많은 아이들이 돌아오지 못했습니다. 여기서 더 나가는 것이 과연 구원일지, 아니면 그저 죽음을 앞당기는 일일지... 가슴이 아프군요.
알투스: 우리 거점의 방어막은 아카이브 기술의 정수야. 데이터도 부족한 적진으로 정예를 보낼 만큼 우리가 약하지 않다는 뜻이지.
푸로르: 알투스, 난 현장에서 그 방어막이 짓이겨지는 소리를 직접 듣고 왔어. 놈들은 우리의 '기다림'을 학습의 기회로 삼고 있다고.
이든: 티보르, 네가 아끼는 그 대원들이 언제 가장 많이 죽는지 아나? 우리가 여기서 가장 안전한 대책을 세우겠다고 망설이는 '지금 이 순간'이다.
네시스: 간부님들의 걱정, 충분히 알아요. 하지만 저희는 현장에서 직접 봤어요. 놈들은 우리가 멈춰 있는 시간을 먹고 자라요.
티보르: ……말은 쉽지. 하지만 네 말이 틀렸다고는 못 하겠어.
티보르: ...좋아. 회의는 여기까지 하자. 이든, 네가 길을 열겠다면 우리 우니타스도 후방 지원을 아끼지 않을게. 다만, 반드시 살아서 돌아와야 해.
@bg waste
> 원정대는 전술 차량을 타고 제5 외곽 폐기 구역에 도착했다. 푸로르와 이라가 이끄는 분노의 우니타스 정예가 그 뒤를 따랐다. 폐기물 집하장 중심부의 게이트로부터 베리언트 에너지의 방출이 급증하고 있었다.
종말의 피조물: ...왔나. 파시스 님께서 말씀하신 '성가신 쥐새끼들'이.
심연의 피조물: 어머, 쥐새끼치고는 제법 눈빛이 살아있는데? 특히 저 보랏빛 눈의 인간... 파시스 님이 직접 눈독을 들이시는 이유를 이제야 알겠어.
센티아: 흥! 딱 봐도 머릿속까지 베리언트 에너지에 절여진 것들이 말은 많네!
클라우스룸: 저들은 단순한 괴수가 아니야. 테흠의 제3 초석 파시스의 의지를 직접 수행하는 '사자'야. 네시스, 심연의 피조물의 창끝을 보지 마.
이든: 푸로르, 이라! 너희는 종말의 피조물을 맡아라! 네시스, 심연의 피조물은 우리가 상대한다!
심연의 피조물: 날 상대하겠다고? 귀여워라. 그럼 그 눈이 공포로 물드는 과정을 지켜봐 줄게!
!battle abimor
@power 이든 on
[sys] 시스템 경보: 하급 피조물 '심연'의 정수를 흡수합니다.
[sys] 권능 '강림의 초석: 끝없는 심연'의 파편을 포식합니다.
[sys] 시스템 경보: 하급 피조물 '종말'의 정수를 흡수합니다.
[sys] 권능 '강림의 초석: 예정된 종말'의 파편을 포식합니다.
클라우스룸: 사자는 잘려 나갔지만 머리는 살아 있어. 파시스는 자신의 수족이 잘린 고통을 그대로 느꼈을 거야. 네시스, 이제부터가 진짜야.
@bg phasis
> 하늘을 뒤덮은 보랏빛 안개가 거대한 소용돌이를 일으켰다. 지면의 고철들이 자석에 이끌리듯 떠올라 금속 실로 얽히며, 하나의 형상을 빚어냈다. 테흠의 제3 초석, 강림의 초석 파시스의 강림이었다.
파시스: 나의 수족들을 꺾고, 게이트의 질서를 어지럽힌 쥐새끼들이 너희냐.
센티아: 이든, 조심해! 방금 잡은 애들이랑은 차원이 달라. 저 금속 날개 하나하나가 공간을 찢어발기는 살상 무기야!
센수스: 이든! 저 아줌마한테서 엄청 기분 나쁜 냄새가 나! 이든을 괴롭히면 내가 다 물어뜯어 버릴 거야! 앙!
이든: 그래, 센수스. 네 힘이 필요하다. 센티아는 적의 사각을 계속 읽어줘.
이럽디오: 마스터의 길을 막는다면, 초석이든 뭐든 전부 녹여버릴 거야. 가자, 마스터!
파시스: 가소롭구나. 너희의 그 보잘것없는 의지가 얼마나 허망하게 무너질지... 내 요람의 양분이 되어 깨닫게 해주마!
!battle phasis
@power 이든 off
> 파시스의 육체가 고철 가루가 되어 흩어지는 와중에도, 그녀의 보랏빛 눈동자만큼은 끈질기게 이든과 네시스를 응시하고 있었다.
파시스: 아하하... 대행자 이든, 그리고 네시스... 너희가 거둔 이 하찮은 승리가 어떤 파멸을 불러올지, 아직도 모르는구나.
파시스: 착각하지 마라. 나의 소멸은 끝이 아니다. 만물을 창조하시는 나의 신, 테흠께서 네놈들이 게이트를 욕되게 한 죄를 결코 잊지 않으실 테니까.
> 그녀가 있던 자리에는 사념과 권능이 응축된 '보랏빛 보석 결정' 하나만이 덩그러니 남았다.
센수스: 이든... 이 보석 엄청 반짝거려. 근데... 나쁜 괴물들이 또 올 거라는 엄청 슬픈 목소리가 들리는 것 같아.
센티아: 이든, 센수스 말이 맞아! 이 결정 안에서 아주 미세하고 규칙적인 파동이 발신되고 있어. 이건... 일종의 '좌표 신호'야!
클라우스룸: 경계해, 네시스! 사자가 죽어 남긴 결정은 동족들을 부르는 등불이야. 이계의 다른 초석들... 어쩌면 현계의 초석들까지 이 힘을 감지했을 거야.
네시스: 우리가... 양쪽 모두에게 표적이 됐다는 뜻인가요? 우린 그저 지키기 위해 싸운 것뿐인데...
@power 이든 on
> 이든은 결정을 손바닥 위에 올렸다. 날뛰던 파동이 공허 속에서 억눌리며, 점멸 속도가 눈에 띄게 줄어들었다.
이든: 완전히 지울 수는 없군. 하지만 적어도 실시간 위치 추적은 막아두었다. 이제부터 이놈은 우리를 사냥하는 미끼가 아니다.
@power 이든 off
#card 제 2막 · 장면 2|추락의 끝, 심연의 포식자
@bg road
> 파시스가 소멸한 폐기 구역을 뒤로하고 거점 기지로 향하던 수송 차량 세 대가 갑자기 비명을 지르며 멈춰 섰다. 전방의 공간이 검은 먹물을 뿌린 듯 번지더니, 현실의 풍경이 유리 파편처럼 조각나기 시작했다.
푸로르: (통신) 뭐지? 전방 확인 불능! 에토스, 경로 이탈인가? 앞차가 안 보여!! 우리 지금 어디에 있는 거야!
에토스: (통신) 치익... 경고! 현재 위치 측정 불가!... 방주의 시스템이 닿지 않는... '단절된 허무' 구역입니다!
이든: ...에토스와의 통신이 끊어졌군.
네시스: 에토스가 아카이브의 통신은 테벨 안이라면 어디서든 닿는다고 했는데... 연결이 끊어진 걸 보면, 저희는 지금 테벨이 아닌 켄오바의 차원으로 옮겨진 것 같아요.
이든: 주변에서 아무 소리도 들리지 않는군. 아마 우리 둘만 이곳으로 떨어진 거겠지.
@bg kenoba
> 순식간에 지면이 사라졌다. 끝을 알 수 없는 잿빛 심연을 지나 일행이 내려앉은 곳은, 하늘도 땅도 구분되지 않는 무채색의 황야였다.
> 안개 너머에서 육중한 금속음과 함께 두 그림자가 다가왔다.
추락의 피조물: 환영하지. 이곳은 모든 존재의 무게가 증명되는 곳, '추락의 끝'이다.
부정의 피조물: 운 좋게 창조의 사냥개를 잡았다고 해서 무사히 돌아갈 수 있을 거라 생각했나요? 가련하기도 해라. 당신들은 이제 기록에도 남지 않을 '무(無)'로 돌아갈 예정이랍니다.
센수스: 이든! 여기 너무 싫어! 맛있는 것도 하나도 없는 것 같고... 저 녀석들한테서 아주 기분 나쁜 냄새가 나!
이든: 방주로 가는 길을 방해받는 건 질색인데. 네놈들이 아바돈의 개들인가?
추락의 피조물: 무례하군. 우리는 그저 너희가 짊어진 그 가벼운 생명을, 본연의 무게인 '죽음'으로 되돌려줄 뿐이다. 견뎌봐라, 이 추락의 무게를!
> 추락의 피조물이 손을 바닥에 짚자 중력이 수십 배로 증폭되며 일행의 몸을 대지에 처박았다. 그 뒤에서 부정의 피조물이 낫을 치켜들며 쇄도했다.
부정의 피조물: 먼저, 그 발칙한 저항의 의지부터 '부정'해드리죠!
클라우스룸: [폐쇄 영역: 절대 금역] 전개! 네시스와 묶인 자의 존재는 그 누구도 지울 수 없습니다. 이 중력조차 제 허락 없이는 이 선을 넘지 못합니다.
네시스: 이럽디오! 저들의 힘을 받아치세요!
이럽디오: 아하하! 답답해 죽는 줄 알았네! 마스터, 지금이야! 억눌렀던 걸 전부 [분출]해버리라고!
> 낫 끝이 가슴팍에 닿기 직전, 이든은 품 안에서 요동치던 파시스의 결정을 꺼내 그대로 움켜쥐어 비틀었다. 콰드득— 결정이 가루가 되며, 그 안의 사념이 보랏빛 안개가 되어 이든의 팔을 타고 스며들었다.
@power 이든 on
[sys] 시스템 경보: 강림의 초석 '파시스'의 결정을 파괴, 권능을 추출합니다.
[sys] 권능 '강림의 초석: 금속 조작'을 포식합니다. 당신의 공허에 '강림'의 속성이 추가되었습니다.
이든: ...죽어서도 시끄럽군. 이제 조용히 내 안에서 길이나 터라.
부정의 피조물: 미친... 초석의 결정 사념을 제 손으로 깨부수고 흡수했다고? 인간의 그릇으로 감당할 리가 없다! 네놈의 영혼부터 붕괴될 것이다!
이든: 내 걱정 말고 네 목숨이나 걱정해. 네가 지우고 싶어 하던 내 의지가, 지금 네 목을 노리고 있으니까.
!battle fallneg
추락의 피조물: 아, 악...! 내 힘이... 내 존재가 지워지고 있어...! 넬리타스 님!! 살려주십...!
[sys] 시스템 경보: 하급 피조물 '추락'의 정수를 흡수합니다.
[sys] 권능 '허무의 초석: 중력 역전'의 파편을 포식합니다.
부정의 피조물: 오지 마... 오지 마, 이 괴물 같은 녀석! 나의 부정이... 왜 너에게는 통하지 않는 거지?!
이든: 바닥도 없는 구멍에 대고 소리쳐봤자 돌아오는 건 침묵뿐이다.
부정의 피조물: 아, 아악! 넬리타스 님...! 넬리...!
[sys] 시스템 경보: 하급 피조물 '부정'의 정수를 흡수합니다.
[sys] 권능 '허무의 초석: 개념 부정'의 파편을 포식합니다.
@power 이든 off
@bg nelitas
> 그 순간, 켄오바의 잿빛 하늘이 거대한 낫에 베인 듯 좌우로 갈라졌다. 모든 소리와 존재감을 지워버리는 절대적인 허무 속에서, 검은 드레스를 입은 여인이 천천히 하강했다. 아바돈의 제3 초석, 허무의 초석 넬리타스였다.
넬리타스: 이전의 상황은 대충 들었다. 신의 조각이라 해도 그 힘을 집어삼킬 수 있다니, 정말 대단하구나. 하지만 너의 그릇보다 강한 힘을 삼키는 순간, 너의 삶은 그곳에서 끝이 날 것이다.
넬리타스: 창조의 쓰레기를 부수더니, 이제는 내 심복들의 정수마저 탐내는구나. 대행자 이든... 아니, '신의 포식자'여.
이든: 주인이 오기 전에 밑반찬부터 좀 치워뒀지. 본 요리가 너무 싱거우면 곤란하니까.
넬리타스: 내 그림자들을 핥아 먹고 제법 기세등등하구나. 하지만 파편은 파편일 뿐. 나의 허무는 끝이 없다. 그 안을 채우기 전에 네 영혼부터 말라 죽게 해주마.
> 넬리타스가 손을 가볍게 털자, 두 사람 주변의 대기가 순식간에 진공으로 변했다. 소리도, 공기도, 베리언트 에너지의 흐름조차 차단된 [절대 허무: 진공의 감옥]이었다.
네시스: 윽... 이든! 공기가... 에너지가 소멸하고 있어요! 이 안에서는 어떤 기술도...!
이든: 지워지기 전에, 내가 먼저 으깨버리면 그만이다.
> 이든이 검을 수평으로 휘두르자, 진공의 벽이 종잇장처럼 찢겨 나갔다. 발밑의 중력을 역전시킨 대행자의 신형이 탄환처럼 넬리타스를 향해 쏘아졌다.
넬리타스: 천박하구나. 그 도둑질한 힘으로 나에게 닿을 수 있을 거라 믿는 것인가?
이든: 닿고 안 닿고는 내가 결정한다. 너는 그저 네 차례가 오면 조용히 먹히기나 해!
> 이든은 고개를 뒤로 젖히며 짐승 같은 괴성을 질렀다. 머리카락과 눈동자가 보랏빛으로 물들고, 등 뒤에 헤일로가 떠올랐다.
@power 이든 on
이든: ...드디어 이 힘의 사용법에 대해서 어느 정도 감이 잡히는군.
네시스: 이든...? 격이... 인간의 격이 아니에요. 초석들과 같은 급의 격이 발동되고 있어요!
넬리타스: 우리의 존재를 핥아 먹고는 감히 신의 흉내를 내는구나. 가소로운지고. [허무]가 너를 가두고, [소멸]이 너를 끝내리라.
클라우스룸: 사라지게 두지 않겠습니다. 이든 님의 존재가 흩어지지 않도록 제가 더 단단히 묶어 두겠습니다. 당신을 가두는 감옥은 저 하나로 족하니까요.
이럽디오: 그래, 그 감옥 안에서 힘을 압축해! 자, 넬리타스! 네 그 잘난 허무가 내 [폭발]보다 넓은지 어디 한번 보자고!
센티아: 바보같이 넋 놓고 있지 마, 이든. 딱히 네 걱정을 하는 건 아니지만... 공허를 더 넓게 벌려. 삼키지 못하면 꼴사납게 먹힐 줄 알아.
이든: 흉내...? 아니, 넬리타스. 이것은 네놈들이 가진 그 오만한 격을... 내 방식대로 깨부수어 삼키기 위한 '식기'다.
!battle nelitas
넬리타스: 그래... 그렇게 계속 힘을 먹어봐라!! 제 그릇보다 높은 힘을 탐하다가는, 결국 내부부터 소멸해 자아조차 남지 않은 괴물이 되어... 너의 소중한 사람들을 직접 죽이는 결말에 도달할 테니.
이든: 난 내 동료가 그런 나를 막아줄 거라고 믿고 있다. 그리고 내가 만약 괴물이 된다면... 가장 먼저 너희 신들의 목부터 물어뜯는 괴물이 되어주지.
> 콰직— 이든의 손아귀에서 넬리타스의 결정 사념이 가루가 되었다. 그녀의 모든 기억과 권능이 폭포수처럼 대행자의 공허 속으로 쏟아져 들어왔다.
[sys] 시스템 경보: 허무의 초석 '넬리타스'의 결정 사념을 파괴, 권능을 추출합니다.
[sys] 권능 '허무의 초석: 소멸의 진공'을 포식합니다. 당신의 공허에 '허무'의 속성이 부여됩니다.
이든: 윽...!
> 삼킨 허무가 [태초의 공허] 안에서 안정되지 못한 채 맹렬하게 충돌했다. 뼈마디가 타들어 가는 듯한 통증에 시야가 잠시 암전되었다. 이윽고 보랏빛 신격이 가라앉고, 머리카락과 눈동자가 본래의 색으로 돌아왔다.
네시스: 이든!
> 네시스가 무너지듯 기우는 이든의 팔을 붙잡았다. 닿은 손끝이 얼음처럼 차가웠다.
이든: ……괜찮다. 조금, 시끄러울 뿐이야.
> 넬리타스의 마지막 말이 귓가에 남아 있었다. 제 그릇보다 큰 힘을 탐하는 자의 끝. 이든은 그 말을 누구에게도 하지 않기로 했다.
@power 이든 off
센티아: 넬리타스를 포식하고 나서부터 이곳의 흐름이 불안정해지기 시작했어. 차원의 축이 무너지고 있다는 증거야.
네시스: 우리는 어떻게 되는 걸까요? 이든... 이대로 허무에 갇히는 건 아닐까요?
이든: 걱정 말고 위를 봐, 네시스. 장막이 사라지고 있어. 원래 있던 곳으로 되돌아간다는 뜻이지.
@bg road
> 잿빛 세계가 타버린 종이처럼 바스러지고, 그 너머로 수송 차량의 전조등 불빛과 차가운 새벽 공기가 스며들었다.
푸로르: 야! 이든! 너 진짜 죽고 싶어?! 갑자기 연기 속으로 쏙 사라져버리면 남겨진 우리는 어쩌라는 거야! 당장이라도 그 안개를 다 찢어발기고 들어가려던 참이었다고!
이라: 진정해, 푸로르. 소리만 지른다고 해결될 일이 아니잖아. 하아…… 그나저나 대행자, 이번엔 정말 저승길 문턱에 이름 석 자 박아두고 온 줄 알았어.
이라: 통신이 완전히 차단됐던 건 그 검은 안개... 외부와 격리된 이계의 차원 때문이었겠지. 무사해서 다행이야.
> 네시스는 동료들 사이에서 이든과 시선을 맞추며, 오직 두 사람만이 아는 비밀을 간직한 채 안도의 미소를 지었다.
네시스: 걱정 마세요, 이든. 이제 정말로... 우리 땅으로 돌아왔어요.
이든: 그래. 돌아왔다. ...가자, 거점 기지로.
%[sys] 체험판은 여기까지입니다. 이어지는 제 3막 '기록을 베는 자와 인과의 탑'은 정식 버전에서 만나요. (마스터 모드 → 전체 스토리를 켜면 이어서 볼 수 있어요)
%!end`
};
const CHAPTERS=[
  {n:'프롤로그',t:'침묵의 약속',d:'스테일 마을의 대장간, 그리고 방주로'},
  {n:'제 1막',t:'재회와 잿빛 평화',d:'에테르 챔버 전투 튜토리얼 · 유니티 하우스'},
  {n:'제 2막',t:'창조의 사냥개, 심연의 포식자',d:'제1 전초기지 방어전 · 테흠의 제3 초석 파시스 · 켄오바 — 아바돈의 제3 초석 넬리타스'},
];
function parseScript(src){
  return src.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{
    if(l.startsWith('%')){const o=parseScript(l.slice(1))[0];o.trial=1;return o;} // 체험판 전용 줄
    if(l==='!choice')return{t:'choice'};
    if(l.startsWith('#card ')){const[a,b]=l.slice(6).split('|');return{t:'card',n:a,x:b};}
    if(l.startsWith('@bg '))return{t:'bg',bg:l.slice(4).trim()};
    if(l.startsWith('@cg '))return{t:'cg',k:l.slice(4).trim()};
    if(l.startsWith('@show '))return{t:'show',k:l.slice(6).trim()};
    if(l==='@hide')return{t:'hide'};
    if(l.startsWith('@power ')){const a=l.slice(7).trim().split(/\s+/);return{t:'power',who:a[0],on:a[1]!=='off'};}
    if(l.startsWith('!battle '))return{t:'battle',id:l.slice(8).trim()};
    if(l==='!end')return{t:'end'};
    if(l.startsWith('> '))return{t:'nar',x:l.slice(2)};
    if(l.startsWith('[sys] '))return{t:'sys',x:'[ '+l.slice(6)+' ]'};
    const i=l.indexOf(': ');
    if(i>0&&i<12)return{t:'say',n:l.slice(0,i),x:l.slice(i+2)};
    return{t:'nar',x:l};
  });
}
const SCRIPT={};for(const k in RAW)SCRIPT[k]=parseScript(RAW[k]);

/* ---------------- runner ---------------- */
const run={ch:0,i:0};
let D={full:'',shown:0,typing:false,auto:false,autoT:0,step:null};
function startChapter(n){for(const k in POWER)delete POWER[k];
  run.ch=n;run.i=0;
  show('title',false);show('chap',false);show('fin',false);
  nextStep();
}
function nextStep(){
  const list=SCRIPT[run.ch];
  const st=list[run.i++];
  if(!st){
    if(run.ch+1>SAVE.unlocked){SAVE.unlocked=run.ch+1;persist();}
    if(SCRIPT[run.ch+1]&&(run.ch<2||(typeof fullOn==='function'&&fullOn())))startChapter(run.ch+1);else finish();
    return;
  }
  if(st.t==='say'||st.t==='nar'||st.t==='sys'||st.t==='battle'||st.t==='card'||st.t==='choice')saveResume(run.i-1);
  if(st.trial&&typeof fullOn==='function'&&fullOn())return nextStep(); // 전체 스토리: 체험판 끝 안내 건너뛰기
  if(st.t==='choice'){showChoice();return;}
  if(st.t==='bg'){GS.bg=st.bg;GS.bgT=0;standClear();setCG('off');return nextStep();}
  if(st.t==='cg'){setCG(st.k);return nextStep();}
  if(st.t==='power'){setPower(st.who,st.on);return nextStep();}
  if(st.t==='show'){standShow(st.k);standDim();return nextStep();}
  if(st.t==='hide'){standClear();return nextStep();}
  if(st.t==='card'){standClear();setCG('off');showCard(st);return;}
  if(st.t==='battle'){hideDialog();BATTLE_CH=run.ch;startBattle(st.id);return;}
  if(st.t==='end'){hideDialog();finish();return;}
  showLine(st);
}
function showCard(st){
  hideDialog();GS.mode='card';
  $('cardN').textContent=st.n;$('cardT').textContent=st.x;
  const c=$('card');show('card',true);requestAnimationFrame(()=>c.classList.add('on'));
  SFX.boss();
  let done=false;
  const go=()=>{if(done)return;done=true;c.classList.remove('on');c.onclick=null;setTimeout(()=>{show('card',false);nextStep();},450);};
  c.onclick=go;setTimeout(go,2600);
}
function showLine(st){
  GS.mode='dialog';D.step=st;
  show('dlg',true);show('dlgbar',true);show('stand',true);masterRefresh();
  const dl=$('dlg');dl.classList.toggle('nar',st.t==='nar');dl.classList.toggle('sys',st.t==='sys');
  const por=$('dPor');por.innerHTML='';por.style.display='none';
  if(st.t==='say'){
    const s=SPK[st.n]||{c:'#ddd',e:st.n[0],full:st.n};
    $('dNm').innerHTML='';
    if(s.fac){const f=document.createElement('img');f.className='fac';f.src=imgSrc(IMAGES.icons[s.fac].file);f.alt='';$('dNm').appendChild(f);}
    $('dNm').appendChild(document.createTextNode(s.full));$('dNm').style.color=s.c;
    if(s.img)standShow(s.img);                       // 전신 일러스트
    else{standDim();const e=document.createElement('div');e.className='emb';e.style.color=s.c;e.textContent=s.e||st.n[0];por.appendChild(e);por.style.display='';}
  }else{$('dNm').textContent=st.t==='sys'?'SYSTEM':'';$('dNm').style.color='#8fd8ff';standDim();}
  D.full=st.x;D.shown=0;D.typing=true;D.autoT=0;$('dTx').textContent='';
  STAGE.speaker=st.t==='say'?(SPK[st.n]&&SPK[st.n].av)||null:null;
}
function hideDialog(){show('dlg',false);show('dlgbar',false);show('stand',false);show('cg',false);}
/* ---------------- 일러스트 대화 (비주얼 노벨식) ----------------
   말하는 인물의 전신 일러스트가 좌우에 선다. 말하는 사람은 밝게, 나머지는 어둡게. */
const ST={L:null,R:null,lastId:null};
/* 배치 규칙 (v0.14.0)
   · 한 명만 있을 때는 화면 가운데
   · 두 명 이상이 나오면 양쪽(왼쪽·오른쪽)으로 나눠 선다 — 주인공 일행(이든·네시스·에고)은 가능하면 왼쪽
   · 세 번째 인물이 말하면, 방금 말한 상대는 남기고 더 먼저 말한 쪽 자리와 바꾼다 */
function standPut(side,id,anim){
  ST[side]=id;const el=$('st'+side),im=el.querySelector('img');
  if(!id){el.classList.add('hide');el.classList.remove('act','mid');return;}
  im.src=imgSrc(standFile(id));im.alt=IMAGES.chars[id].name;el.classList.toggle('pw',!!POWER[id]);el.classList.remove('hide');
  if(anim){el.classList.remove('in');void el.offsetWidth;el.classList.add('in');}
}
function standLayout(){const two=!!(ST.L&&ST.R);for(const sd of ['L','R'])$('st'+sd).classList.toggle('mid',!two&&!!ST[sd]);}
function standShow(id){
  show('stand',true);
  let side=ST.L===id?'L':ST.R===id?'R':null;
  if(!side){
    const cur=ST.L||ST.R,party=x=>LEFT_SIDE.has(x);
    if(!cur){side=party(id)?'L':'R';standPut(side,id,true);}               // 혼자 → 가운데
    else if(!(ST.L&&ST.R)){                                                 // 두 번째 인물 → 양쪽으로
      const newLeft=party(id)&&!party(cur);
      const curSide=newLeft?'R':'L';side=newLeft?'L':'R';
      if(ST[curSide]!==cur){standPut(curSide==='L'?'R':'L',null);standPut(curSide,cur,false);}
      standPut(side,id,true);
    }else{                                                                  // 세 번째 이후 → 먼저 말한 쪽과 교체
      side=ST.L===ST.lastId?'R':'L';
      const o=ST[side==='L'?'R':'L'];
      if(party(id)!==party(o)){const want=party(id)?'L':'R';if(want!==side){standPut(side,o,false);side=want;}} // 일행은 왼쪽, 상대는 오른쪽
      standPut(side,id,true);
    }
    standLayout();
  }
  $('stL').classList.toggle('act',side==='L');$('stR').classList.toggle('act',side==='R');ST.lastId=id;
}
/* @show 아이디 : 대사 없이 일러스트만 세우기(회상 등), @hide : 모두 내리기
   권능 집중 모드 — 권능의 에너지가 모이면 옷에 파란 선이 빛나는 모습(glow 이미지)으로 바뀐다
   대본: @power 이든 on / @power 이든 off  (네시스도 같음) */
const POWER={};
function standFile(id){const it=IMAGES.chars[id];return POWER[id]&&it.glow?it.glow:it.file;}
function setPower(who,on){
  const id=(SPK[who]&&SPK[who].img)||who;POWER[id]=on;
  for(const sd of ['L','R'])if(ST[sd]===id){const el=$('st'+sd);el.querySelector('img').src=imgSrc(standFile(id));el.classList.toggle('pw',on);if(on){el.classList.remove('pin');void el.offsetWidth;el.classList.add('pin');}}
}
function standDim(){$('stL').classList.remove('act');$('stR').classList.remove('act');}
function standClear(){ST.L=ST.R=ST.lastId=null;for(const s of ['stL','stR']){$(s).classList.add('hide');$(s).classList.remove('act','mid');}}
/* @cg 아이디 : 화면 가운데 큰 그림 (인물·무기·문양 아이디 또는 파일 경로), @cg off : 끄기 */
function setCG(k){
  const el=$('cg');if(!k||k==='off'){el.classList.add('hide');return;}
  const it=IMAGES.icons[k]||IMAGES.chars[k]||IMAGES.weapons[k];
  el.querySelector('img').src=it?imgSrc(it.file):imgSrc(k);el.classList.remove('hide');el.classList.remove('in');void el.offsetWidth;el.classList.add('in');
}
/* ---------------- 마스터 모드 ---------------- */
function chapterSkip(){ // 남은 막 전체(전투 포함) 건너뛰기
  if(run.ch+1>SAVE.unlocked){SAVE.unlocked=run.ch+1;persist();}
  hideDialog();if(SCRIPT[run.ch+1]&&(run.ch<2||fullOn())&&!(()=>{const e=SCRIPT[run.ch].slice(-1)[0];return e.t==='end'&&!(e.trial&&fullOn());})())startChapter(run.ch+1);else if(SCRIPT[run.ch].some(s=>s.t==='choice'))showChoice();else finish();
}
function jumpToBattle(id){ // 대본에서 그 전투 위치를 찾아 바로 시작
  for(const ch in SCRIPT){const L=SCRIPT[ch];const i=L.findIndex(s=>s.t==='battle'&&s.id===id);if(i<0)continue;
    run.ch=+ch;run.i=i+1;for(let k=i;k>=0;k--)if(L[k].t==='bg'){GS.bg=L[k].bg;break;}
    ['title','chap','fin','master','pause','result','over'].forEach(x=>show(x,false));GS.paused=false;
    BATTLE_CH=run.ch;startBattle(id);return;}
  if(BATTLES[id]){['title','chap','fin','master','pause','result','over'].forEach(x=>show(x,false));GS.paused=false;BATTLE_CH=null;startBattle(id);} // 대본 밖 시험 전투
}
const BATTLE_NAMES={tut:'1막 · 에테르 챔버 튜토리얼',outpost:'2막 · 제1 전초기지 방어전',abimor:'2막 · 심연 & 종말의 피조물',phasis:'2막 · 테흠의 제3 초석 파시스',fallneg:'2막 · 추락 & 부정의 피조물',nelitas:'2막 · 아바돈의 제3 초석 넬리타스'};
function masterUI(){
  const m=SAVE.master;$('mOn').textContent='마스터 모드: '+(m.on?'켜짐':'꺼짐');$('mOn').classList.toggle('gold',m.on);
  $('master').classList.toggle('off',!m.on);
  const O=$('mOpts');O.innerHTML='';
  MASTER_OPTS.forEach(([k,label],i)=>{const b=document.createElement('button');b.className='tg'+(m[k]?' on':'');b.innerHTML=`<span class="pk">${i+1}</span>`;b.appendChild(document.createTextNode(label));
    b.onclick=()=>{m[k]=!m[k];persist();SFX.ui();masterUI();if(k==='full')toast('전체 스토리 '+(m.full?'켜짐 — 엔딩까지 이어져요':'꺼짐 — 체험판(2막까지)'));pmBuild();};O.appendChild(b);});
  const F=document.createElement('div');F.className='mfill';  // 한 번 채우기 (전투 중)
  for(const [n,fn] of [['궁극기 게이지 채우기',()=>{P.ult.eden=P.ult.nesis=100;}],['링크 게이지 채우기',()=>{P.link=100;}]]){const b=document.createElement('button');b.className='sbtn';b.textContent=n;
    b.disabled=!m.on||!(typeof B!=='undefined'&&B);b.onclick=()=>{if(!B||!P)return;fn();SFX.ui();toast(n+' 완료');};F.appendChild(b);}
  O.appendChild(F);
  const SJ=$('mStory');SJ.innerHTML='';
  for(const c of chapterList()){const b=document.createElement('button');b.className='sbtn';b.textContent=c.n+' · '+c.t;b.disabled=!m.on;
    b.onclick=()=>{SFX.ui();['title','chap','fin','master','pause','result','over','hud','ctrl','pauseB'].forEach(x=>show(x,false));if(B){B=null;FX.clear();}GS.paused=false;startChapter(c.i);};SJ.appendChild(b);}
  const J=$('mJump');J.innerHTML='';
  for(const id in BATTLE_NAMES){const b=document.createElement('button');b.className='sbtn';b.textContent=BATTLE_NAMES[id];b.disabled=!m.on;
    b.onclick=()=>{SFX.ui();jumpToBattle(id);};J.appendChild(b);}
  masterRefresh();
}
function masterRefresh(){ // 버튼·배지 표시 갱신
  show('bChapSkip',M('skip'));show('bWin',M('skip')&&GS.mode==='battle');
  show('mBadge',SAVE.master.on&&GS.mode!=='title');
  show('mMaster',SAVE.master.on);show('pMaster',SAVE.master.on||!!(typeof B!=='undefined'&&B&&B.def&&B.def.bossMode)); // 보스전에서는 꺼져 있어도 켤 수 있게 // 마스터 모드가 꺼져 있으면 마스터 UI를 숨긴다
}
function openMaster(){masterUI();show('master',true);}
/* 마스터 항목 번호: 0 = 마스터 모드 켜기/끄기, 1~9 = MASTER_OPTS 순서 (v0.15.0)
   설정(일시정지) 창이나 마스터 모드 창이 열려 있을 때 숫자키로 바로 켜고 끈다 */
function masterToggleIdx(i){
  const m=SAVE.master;let label;
  if(i===0){m.on=!m.on;label='마스터 모드 '+(m.on?'켜짐':'꺼짐');}
  else{const o=MASTER_OPTS[i-1];if(!o)return;m[o[0]]=!m[o[0]];label=o[1]+' — '+(m[o[0]]?'켜짐':'꺼짐');}
  persist();SFX.ui();toast(label);
  if(!$('master').classList.contains('hide'))masterUI();pmBuild();masterRefresh();
  if(typeof updateHudStatic==='function'&&typeof B!=='undefined'&&B)updateHudStatic();
}
/* 전투 중 ` · F2 : 마스터 빠른 창 (전투를 멈추지 않음, 숫자키로 켜고 끄기, 다시 누르거나 Esc로 닫기) */
function toggleMQ(v){const el=$('mq');const on=v===undefined?el.classList.contains('hide'):v;el.classList.toggle('hide',!on);if(on){pmBuild('mq');SFX.ui();}}
function pmBuild(id){ // 설정 창 오른쪽 · 전투 중 빠른 창: 마스터 모드 항목
  if(!id){pmBuild('pMst');if(!$('mq').classList.contains('hide'))pmBuild('mq');return;}
  const el=$(id);if(!el)return;const m=SAVE.master;
  let h='<div class="pmt">마스터 모드 <small>숫자키로 켜고 끄기'+(id==='mq'?' · ` / F2 / Esc 닫기':'')+'</small></div>';
  h+=`<button class="tg pm${m.on?' on':''}" data-i="0"><span class="pk">0</span>마스터 모드: ${m.on?'켜짐':'꺼짐'}</button>`;
  MASTER_OPTS.forEach(([k,l],i)=>{h+=`<button class="tg pm${m[k]?' on':''}${m.on?'':' dim'}" data-i="${i+1}"><span class="pk">${i+1}</span>${l}</button>`;});
  el.innerHTML=h;el.querySelectorAll('button').forEach(b=>b.onclick=()=>masterToggleIdx(+b.dataset.i));
}
/* F2 / ` : 마스터 모드 켜기·끄기 */
function toggleMasterMode(){
  SAVE.master.on=!SAVE.master.on;persist();SFX.ui();
  if(!$('master').classList.contains('hide'))masterUI();masterRefresh();
  if(!$('chap').classList.contains('hide'))buildChap();
  if(!$('bossSel').classList.contains('hide'))bsMasterUI();
  toast('마스터 모드 '+(SAVE.master.on?'켜짐':'꺼짐'));
}
let toastT=null;
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),1600);}
$('mHalo').onclick=()=>{SFX.ui();show('master',false);openHaloView();};
$('mOn').onclick=()=>{SAVE.master.on=!SAVE.master.on;persist();SFX.ui();masterUI();pmBuild();};
$('mClose').onclick=()=>{SFX.ui();show('master',false);masterRefresh();if(!$('bossSel').classList.contains('hide'))bsMasterUI();if(!$('chap').classList.contains('hide'))buildChap();};
$('mMaster').onclick=()=>{audioInit();SFX.ui();openMaster();};
$('bChapSkip').addEventListener('click',e=>{e.stopPropagation();SFX.ui();chapterSkip();});
function dlgAdvance(){
  if(GS.mode!=='dialog')return;
  if(D.typing){D.shown=D.full.length;D.typing=false;$('dTx').textContent=D.full;return;}
  SFX.ui();nextStep();
}
function dlgUpdate(dt){
  if(GS.mode!=='dialog')return;
  if(D.typing){
    const before=Math.floor(D.shown);D.shown+=dt*42;
    if(Math.floor(D.shown)!==before){SFX.text();}
    if(D.shown>=D.full.length){D.shown=D.full.length;D.typing=false;}
    $('dTx').textContent=D.full.slice(0,Math.floor(D.shown));
  }else if(D.auto){D.autoT+=dt;if(D.autoT>1.2+D.full.length*0.03)dlgAdvance();}
}
function skipToAction(){
  const list=SCRIPT[run.ch];
  while(run.i<list.length){const st=list[run.i];
    if(st.t==='bg'){GS.bg=st.bg;standClear();setCG('off');run.i++;continue;}
    if(st.t==='cg'){setCG(st.k);run.i++;continue;}
    if(st.t==='power'){setPower(st.who,st.on);run.i++;continue;}
    if(st.t==='show'||st.t==='hide'){run.i++;continue;}
    if(st.t==='say'||st.t==='nar'||st.t==='sys'){run.i++;continue;}
    break;}
  nextStep();
}
$('dlg').addEventListener('click',()=>{audioInit();dlgAdvance();});
$('bSkip').addEventListener('click',e=>{e.stopPropagation();SFX.ui();skipToAction();});
$('bAuto').addEventListener('click',e=>{e.stopPropagation();D.auto=!D.auto;$('bAuto').classList.toggle('on',D.auto);});

/* ---------------- 이어하기 ---------------- */
function saveResume(i){SAVE.resume={ch:run.ch,i:i};persist();}
function chapInfo(ch){return ch<CHAPTERS.length?CHAPTERS[ch]:(typeof CHAPTERS_FULL!=='undefined'?CHAPTERS_FULL.find(c=>c.i===ch):null);}
function resumeLabel(){const r=SAVE.resume;if(!r||!SCRIPT[r.ch])return null;const c=chapInfo(r.ch);
  const st=SCRIPT[r.ch][r.i];const where=st&&st.t==='battle'?'전투 직전':'이야기 중';
  return (c?c.n+' — '+c.t:'제 '+r.ch+'막')+' · '+where;}
function resumeGame(){const r=SAVE.resume;if(!r||!SCRIPT[r.ch])return startChapter(0);
  for(const k in POWER)delete POWER[k];
  const L=SCRIPT[r.ch];GS.bg='title';standClear();setCG('off');
  for(let k=0;k<r.i&&k<L.length;k++){const st=L[k]; // 그 자리까지의 배경·권능 상태를 다시 맞춘다
    if(st.t==='bg'){GS.bg=st.bg;setCG('off');}else if(st.t==='cg')setCG(st.k);else if(st.t==='power')setPower(st.who,st.on);}
  run.ch=r.ch;run.i=r.i;
  show('title',false);show('chap',false);show('fin',false);nextStep();}
function titleRefresh(){const t=resumeLabel();show('mCont',!!t);$('mNew').classList.toggle('sec',!!t);
  if(t)$('mContSub').textContent=t;}
function finish(){delete SAVE.resume;persist();GS.mode='fin';GS.bg='title';hideDialog();show('fin',true);SFX.win();}

/* ---------------- title / chapter menu ---------------- */
$('verT').textContent='체험판 '+VERSION;$('verF').textContent=VERSION;
masterRefresh();
/* 휴대폰: 키보드가 없으므로 타이틀의 버전 글자를 2초 안에 5번 누르면 마스터 모드 켜기·끄기 (F2 · ` 와 같음) */
(()=>{let n=0,t0=0;$('verT').addEventListener('click',()=>{const t=performance.now();if(t-t0>2000)n=0;t0=t;if(++n>=5){n=0;toggleMasterMode();toast(SAVE.master.on?'마스터 모드 켜짐':'마스터 모드 꺼짐');}});})();
$('mNew').onclick=()=>{audioInit();SFX.ui();startChapter(0);};
$('mCont').onclick=()=>{audioInit();SFX.ui();resumeGame();};
$('mChap').onclick=()=>{audioInit();SFX.ui();buildChap();show('chap',true);};
$('chapBack').onclick=()=>{SFX.ui();show('chap',false);};
$('fTitle').onclick=()=>toTitle();
function buildChap(){
  const L=$('chapList');L.innerHTML='';
  chapterList().forEach(c=>{const i=c.i;const b=document.createElement('button');b.className='btn';
    const lock=i>SAVE.unlocked&&!M('unlock');b.disabled=lock;
    b.innerHTML=`<span>${c.n} — ${c.t}</span><small>${lock?'🔒 이전 막을 끝내면 열려요':c.d}</small>`;
    b.onclick=()=>{SFX.ui();startChapter(i);};L.appendChild(b);});
  $('chapSub').textContent=M('full')?'전체 스토리 · 프롤로그 ~ 제 18막 · 엔딩 A/B/C':'체험판 · 프롤로그 ~ 제 2막 (마스터 모드 → 전체 스토리를 켜면 끝까지)';
}
function toTitle(){if(typeof endPractice==='function')endPractice();
  ['fin','pause','over','result','hud','ctrl','pauseB','chap','card','map','interact','master','bWin','mBadge','stand','cg','gallery','bossSel','db'].forEach(i=>show(i,false));standClear();GS.map=false;hideDialog();releaseLock();
  B=null;GS.mode='title';GS.bg='title';GS.paused=false;show('title',true);FX.clear();titleRefresh();
}

/* ---------------- 대화 장면 3D 무대 ---------------- */
const STAGE={key:null,env:null,cfg:null,cast:[],rigs:{},speaker:null,t:0,W:40,
  set(key){
    if(this.key===key)return;
    const d=BACKGROUNDS[key]||BACKGROUNDS.title;this.key=key;this.def=d;
    this.env=d.build({w:this.W,h:this.W,arena:false});this.cfg=d.cfg;
    this.cast=(d.cast||[]).map(c=>{if(!this.rigs[c.id])this.rigs[c.id]=makeAvatar(c.id);return{id:c.id,rig:this.rigs[c.id],x:this.W/2+c.dx,z:this.W/2+c.dz,y:c.y||0,face:c.face};});
    FX.clear();
  },
  draw(dt){
    this.t+=dt;const t=this.t,cx=this.W/2,cz=this.W/2;
    const a=Math.sin(t*.12)*.35;let fx=cx,fz=cz;
    const sp=this.speaker&&this.cast.find(c=>c.id===this.speaker);
    if(sp){fx=lerp(cx,sp.x,.45);fz=lerp(cz,sp.z,.3);}
    this._fx=this._fx==null?fx:lerp(this._fx,fx,Math.min(1,dt*2));this._fz=this._fz==null?fz:lerp(this._fz,fz,Math.min(1,dt*2));
    const ttl=this.key==='title',R=ttl?13:4.8,by=this.cast.reduce((m,c)=>Math.max(m,c.y),0);
    R3.cam.pos=[cx+Math.sin(a)*R,(ttl?3.2:1.45)+by,cz+(ttl?3:0)+Math.cos(a)*R+(by?3:0)];
    R3.cam.tgt=[this._fx,(ttl?4.5:.45)+by,this._fz];R3.cam.fov=.9;
    if(this.def.cam){R3.cam.pos=this.def.cam.pos.slice();R3.cam.tgt=this.def.cam.tgt.slice();}
    R3.begin(this.cfg);
    drawSky(this.key,this.cfg);
    this.env.draw(t);
    for(const c of this.cast){
      if(GS.mode==='dialog'&&ILLUSTRATED.has(c.id))continue; // 일러스트로 나오는 인물은 3D 모델 생략
      const talking=this.speaker===c.id;
      animateAvatar(c.rig,{t:t+c.x,move:0,pose:null});
      if(talking){c.rig.head.r[0]+=Math.sin(t*9)*.05;}
      c.rig.root.p=[c.x,c.y,c.z];c.rig.root.r=[0,PI/2-c.face,0];
      const hol=c.rig.def.holo;
      FX.shadow(c.x,c.z,c.rig.def.shadow||.45,c.y?0:.38);
      R3.node(c.rig.root,null,hol?{a:.55}:null);
    }
    FX.update(dt);FX.draw();
    R3.end();
  },
};

/* ---------------- 도감 (인물 · 무기 · 문양) ---------------- */
let galTab='chars';
function buildGallery(){
  const G=$('gGrid');G.innerHTML='';
  for(const id in IMAGES[galTab]){const it=IMAGES[galTab][id],d=document.createElement('div');d.className='gi';
    d.innerHTML=`<img loading="lazy" alt=""><span></span><small></small>`;d.querySelector('img').src=imgSrc(it.file);
    d.querySelector('span').textContent=it.name;d.querySelector('small').textContent=it.sub||'';
    d.onclick=()=>{const v=$('gView'),b=$('gvPw');let pw=false;
      const upd=()=>{v.querySelector('img').src=imgSrc(pw?it.glow:it.file);v.querySelector('.gvn').textContent=it.name+(it.sub?' · '+it.sub:'')+(pw?' · 권능 집중':'');b.classList.toggle('on',pw);};
      b.classList.toggle('hide',!it.glow);b.onclick=e=>{e.stopPropagation();SFX.ui();pw=!pw;upd();};upd();v.classList.remove('hide');};
    G.appendChild(d);}
  document.querySelectorAll('.gtabs .sbtn').forEach(b=>b.classList.toggle('on',b.dataset.g===galTab));
}
document.querySelectorAll('.gtabs .sbtn').forEach(b=>b.onclick=()=>{SFX.ui();galTab=b.dataset.g;buildGallery();});
$('mGal').onclick=()=>{audioInit();SFX.ui();buildGallery();show('gallery',true);};
$('gClose').onclick=()=>{SFX.ui();show('gallery',false);};
$('gView').onclick=()=>$('gView').classList.add('hide');
