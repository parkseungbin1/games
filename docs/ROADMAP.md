# 🌟 별빛 아케이드 (`STARLIGHT ARCADE`) 이어서 작업하기 (동기화 가이드)

집이나 다른 PC에서 이어서 작업할 때, AI에게 아래처럼 말하면 바로 이어서 진행할 수 있습니다:
> **"https://github.com/parkseungbin1/games.git 클론(또는 pull)해서 `docs/ROADMAP.md` 보고 Batch 2 이어서 해줘"**

---

## ✅ 완료된 작업 (현재 `main` 브랜치 반영 완료)
- [x] **13종 오리지널 게임 구축** (`index.html` + 13개 하위 폴더 + `assets/` 나노 바나나 스프라이트 13종)
- [x] **공용 아케이드 코어 (`assets/arcade.js?v=9`)**:
  - 통합 별빛 코인 · **2~10배 동등 확률 보석 잭팟**
  - **✌️ 가위바위보 슬롯** (하루 5회 + 후원 등급당 +1회, 패배 시 `-500` 코인)
  - **🏆 Lv.100 단계별 누적 도전과제 5종** (`×10` 스케일링) + 단발성 도전과제 11종 + **TOP 5 랭킹**
  - **🛍️ 별빛 상점**: 영구 강화 3종(`코인 부스터`, `시작 체력`, `시작 스킬`), `럭키 부적`, 프로필 칭호 3종, 개발자 후원 5단계(`₩5,000 ~ ₩100,000`)
  - **📅 7일 출석 & 🎯 일일 미션 3종** (+올클리어 보너스 500)
  - **⚙️ 설정 창**: 국가/브라우저 언어 자동 감지 + 5개국어(`KO/EN/JA/ZH/ES`) + Web Audio BGM
  - **💌 아이디어 제안함**: `mailto:` + 클립보드 복사 *(수신 이메일 `IDEA_EMAIL`은 공개 저장소 보안상 비워둠)*
- [x] **Batch 1 (액션·러너 4종 고도화)** — 커밋 `040fcd1`:
  - `cloud-run`: 6종 캐릭터 고유 능력(활공, 3단 점프, 깃털 부활, 별 자석, 1.3배 점수, UFO 구조)
  - `brick-bounce`: 고양이 마스코트 + 100% 필살기 게이지(멀티볼+와이드 패들)
  - `star-hunt`: 6초 무지개 피버 모드 + 캐릭터별 고유 탄환
  - `starlight-knights` (`별빛 모험단`): 5직업 손 무기·고유 공격 + 우주 고양이 미니 펫 + 보스 붉은 장판 예고선

- [x] **Batch 2 (머지 4종 고도화)**:
  - `sanctuary-merge`: 수호자별 고유 투사체 + 성소 마법 스킬 2종(`❄️ 눈보라 빙결`, `⚡ 별빛 폭격`)
  - `starlight-2048`: 되돌리기(3회) + 젤리 폭탄(2회) + 콤보 진화 팝업
  - `cafe-merge`: 연속 서빙 해피 콤보 피버(최대 3배) + 마카롱타워 특별 주문
  - `planet-merge`: 통 흔들기(2회) + 합체/위험 3단 표정 변화

- [x] **Batch 3 (퍼즐 5종 고도화)**:
  - `block-drop`: 2줄 이상 동시 클리어 시 무지개 젤리 대폭발
  - `stack-up`: 5연속 완벽 무지개 피버 층 + 파스텔 풍선 배경
  - `color-flood`: 구출한 우주친구 본진 응원 애니메이션
  - `tail-run`: 별 먹을 시 5초 무적·점수 2배 무지개 피버
  - `safe-zone`: 1판 1회 🐶 강아지 안전 칸 힌트

- [x] **공통 게임 UI 5개국어 자동 동기화 + 저장 데이터 백업/복원**
- [x] **초귀여움 업그레이드** ([CUTENESS_PLAN.md](CUTENESS_PLAN.md)): 대시보드 살아있는 마스코트 4종(말랑 스쿼시·말풍선·시간대별 💤·효과음), 파스텔 밤/딸기우유 테마·젤리 UI·유성우, 전 13개 게임 공용 응원 미니 펫 위젯
- [x] **모바일 젤리 드롭 조작 개선** ([BLOCK_DROP_MOBILE_PLAN.md](BLOCK_DROP_MOBILE_PLAN.md)): 보드 직접 제스처(탭 회전·좌우 드래그·아래 쓱 하드드롭·위 쓱 보관), 양손 엄지 분리형 터치 패드, 세로 착지 가이드 레일 + 선명한 고스트 + 미세 진동
- [x] **별빛 너구리 & 모찌모찌 2종류 캐릭터 세트** ([CHIBI_RACCOON_PLAN.md](CHIBI_RACCOON_PLAN.md)): 전 캐릭터 8종 모찌모찌 PNG 추가, 설정에서 기본/모찌모찌 2종류 전환, 대시보드 5번째 마스코트·응원 펫·`구름 달리기`·`별똥 사냥` 너구리 합류
- [x] **14번째 게임: 🔨🍡 너구리 모찌 강화하기 (+0~+100강 · 100종 진화)** ([RACCOON_MOCHI_ENHANCE_GDD.md](RACCOON_MOCHI_ENHANCE_GDD.md)): 검 강화하기 스타일, 10등급 × 10종(일반·과일·디저트·동물·요정·보석·영웅·전설10종·신화10종·우주대왕10종) 크기 성장 & 실루엣 변신, 10강 안전 체크포인트, 모찌 팔기, 100종 도감
- [x] **전 게임 1~100 스테이지 통합 시스템** ([ALL_GAMES_100_STAGES_PLAN.md](ALL_GAMES_100_STAGES_PLAN.md)): 기존 13개 게임 전체 1~100 스테이지 목표·하단 스테이지 뱃지·5챕터 맵 모달·클리어 보너스·대시보드 카드 진행도 표시
- [x] **🏓 튕겨 깨기 60fps 최적화 + 아이템 8종 + 액티브 필살기** ([BRICK_BOUNCE_UPGRADE_PLAN.md](BRICK_BOUNCE_UPGRADE_PLAN.md)): 벽돌 오프스크린 캐싱 & `shadowBlur` 제거, 파이어볼·레이저·바닥 방어막·폭탄 공 추가, 직접 발동 `⚡ 별빛 유성우` 필살기
- [x] **⚡ 전 게임 60fps 일괄 성능 최적화** ([PERF_60FPS_PLAN.md](PERF_60FPS_PLAN.md)): 전 11개 캔버스 게임 `dpr <= 1.5` 상한 적용, `shadowBlur` 실시간 블러 전면 제거, 대시보드 `backdrop-filter`·`filter: blur` 제거
- [x] **🏡 나만의 별빛 마을 (`STARLIGHT VILLAGE`)** ([STARLIGHT_VILLAGE_GDD.md](STARLIGHT_VILLAGE_GDD.md)): 대시보드 상단 60fps 인터랙티브 마을(8종 건물 건설·Lv.5 업그레이드, 회전 관람차·벚꽃잎·분수대, 아장아장 노는 8종 친구들, 최대 24시간 방치 코인 수확)
- [x] **🎵 사운드 리마스터** ([SOUND_REMASTER_PLAN.md](SOUND_REMASTER_PLAN.md)): 에코 리버브 포함 3종 멀티트랙 BGM(`🌙 별빛 오르골`, `☕ 딸기우유 로파이`, `🎮 별빛 아케이드`), 설정 창 트랙 선택·볼륨 슬라이더, 말랑 효과음 업그레이드

---

## ⏳ 추후 선택 진행 (외부 계정/키 필요)
- **온라인 랭킹 & 제안 메일**: Cloudflare Workers + D1 / Web3Forms `Access Key` 연동
- **스토어 패키징**: Android (`Capacitor` + AdMob + RevenueCat) & Steam (`Electron` + `steamworks.js`)

---

## 📄 관련 문서
- [종합 기획서 (GDD.md)](GDD.md)
- [기술 설계서 (ARCHITECTURE.md)](ARCHITECTURE.md)
- [13개 게임 전체 고도화 계획서 (UPGRADE_PLAN_13_GAMES.md)](UPGRADE_PLAN_13_GAMES.md)
