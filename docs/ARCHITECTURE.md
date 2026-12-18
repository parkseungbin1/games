# 🛠️ 별빛 아케이드 기술 설계서 (Architecture Spec)

## 1. 현재 시스템 구조 (Zero-Build Static Web)
- **프론트엔드**: 순수 HTML5 + CSS3 + Vanilla JS (외부 프레임워크/번들러 없음, GitHub Pages 즉시 배포)
- **공용 코어 (`assets/arcade.js`)**:
  - 모든 게임이 `<script src="../assets/arcade.js?v=...">`를 로드해 단일 `window.Arcade` 싱글톤 공유
  - 기능: 코인 지갑, 2~10배 잭팟, 가위바위보 슬롯, Lv.100 도전과제, 로컬 TOP 5 랭킹, Web Audio BGM, 5개국어 감지, 후원 상점
- **에셋 (`assets/`)**: 13종의 투명 PNG 스프라이트 + 사쿠라 배경 JPEG + 파비콘 PNG

---

## 2. 데이터 영속성 및 `localStorage` 스키마

| 키 이름 | 타입 | 용도 |
|---|---|---|
| `starlight-coins` | `number` | 통합 보유 별빛 코인 |
| `starlight-stats` | `{ plays, coins, rpsWins, highMult, totalSc }` | Lv.100 단계별 도전과제 누적 통계 |
| `starlight-prog-ach` | `{ [id]: number }` | 각 누적 도전과제 현재 달성 레벨 (0~100) |
| `starlight-ach` | `{ [id]: timestamp }` | 단발성 도전과제 달성 시각 |
| `starlight-ranks` | `{ [gameId]: Array<{score, meta, at}> }` | 게임별 로컬 TOP 5 기록 |
| `starlight-rps-daily` | `{ date: "YYYY-M-D", count: number }` | 한국 로컬 날짜 기준 일일 가위바위보 사용 횟수 |
| `starlight-sup-tier` | `number (0~5)` | 후원 패키지 등급 (일일 슬롯 한도 `5 + tier`) |
| `starlight-lang` | `'ko' \| 'en' \| 'ja' \| 'zh' \| 'es'` | 사용자 선택 언어 (미설정 시 `navigator.language` 자동 감지) |

> **고도화 시 권장**: 스키마 버전(`starlight-schema-v`)을 추가해 추후 저장 데이터 내보내기/불러오기(JSON 백업) 및 Steam Cloud / Google Play Saved Games 동기화에 대비합니다.

---

## 3. 글로벌 확장 아키텍처 (온라인 랭킹 · 메일 · 스토어 브릿지)

```
[13개 HTML5 게임 + index.html]
        │
        ▼
[assets/arcade.js] ──▶ [PlatformBridge 추상화 계층]
                            ├── Web (GitHub Pages): localStorage + Cloudflare Workers(온라인 랭킹) + Web3Forms(제안 메일)
                            ├── Android (Capacitor): AdMob(보상형/전면) + Google Play Billing(₩5,000~₩100,000)
                            └── Steam (Electron/Tauri): Steamworks Achievements + Leaderboards + Cloud Save
```

### A. 플랫폼 브릿지 (`window.ArcadeBridge`) 도입 설계
- 현재 `openShop()`은 웹 테스트용 즉시 해금이지만, `ArcadeBridge.purchase(tierId)` 추상화 메서드를 두면:
  - 웹에서는 테스트 체험/후원 안내
  - 안드로이드에서는 `Google Play Billing` 결제창 호출
  - 스팀에서는 `Steam Microtransaction` 호출로 **게임 코드 수정 없이** 스토어별 결제가 붙습니다.

### B. 온라인 랭킹 & 아이디어 제안 백엔드 (무료 티어)
- **온라인 랭킹**: `Cloudflare Workers` + `D1 (SQLite)` 2개 엔드포인트
  - `POST /api/score` (게임ID, 닉네임, 점수, 서명/치트 기본 검증)
  - `GET /api/rank?game=...` (상위 50명 반환)
- **아이디어 제안 메일**: `Web3Forms` 또는 `Cloudflare Email Workers` 연동으로 메일 앱 없이 1클릭 전송

---

## 4. 성능 및 유지보수 개선 포인트
1. **캐시 무효화 자동화**: 현재 `arcade.js?v=8`을 수동 증가시키는 대신, `README`/배포 체크리스트 또는 루트에서 버전 상수 관리.
2. **공용 i18n 사전 분리 (`assets/i18n.js`)**: 각 게임의 오버레이·버튼·HUD 문구까지 `data-i18n` 속성으로 일괄 번역.
3. **모바일 반응형 통일**: 모든 캔버스 게임에 `viewport-fit=cover` 및 터치 가상 패드/스와이프 표준화.
