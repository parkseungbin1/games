# ⚡ 전 게임 60fps 일괄 성능 최적화 계획서

## 목표
모바일·PC 전 환경에서 14개 게임과 대시보드가 60fps로 매끄럽게 돌아가도록 GPU/Canvas 병목 3종을 일괄 제거합니다. (게임 규칙·세이브 무변경)

## 적용 항목
1. **전 캔버스 게임 `dpr` 상한 적용**: `Math.min(window.devicePixelRatio || 1, 1.5)` (스마트폰 3배 해상도 9배 픽셀 과부하 → 75% 절감)
2. **전 게임 `shadowBlur` 실시간 블러 제거**: `cloud-run`, `star-hunt`, `tail-run`, `color-flood`, `planet-merge`, `stack-up`, `sanctuary-merge`의 `shadowBlur` 제거
3. **대시보드(`index.html`) & `raccoon-mochi` CSS 블러 제거**: `backdrop-filter: blur` 및 움직이는 `filter: blur(24px)` 제거 → 순수 `radial-gradient` 파스텔 구름으로 대체
