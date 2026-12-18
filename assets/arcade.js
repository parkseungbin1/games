/* 별빛 아케이드 공용 코어: 통합 코인 · 2~10배 동등 확률 잭팟 · 가위바위보 슬롯 · 도전과제 · TOP5 랭킹 · BGM */
(function () {
  const K = {
    coins: 'starlight-coins',
    ach: 'starlight-ach',
    rank: 'starlight-ranks',
    bgm: 'starlight-bgm',
    played: 'starlight-played',
    supporter: 'starlight-supporter',
    charm: 'starlight-charm',
    lang: 'starlight-lang',
    rpsDaily: 'starlight-rps-daily',
    supTier: 'starlight-sup-tier',
    stats: 'starlight-stats',
    progAch: 'starlight-prog-ach',
    upgrades: 'starlight-upgrades',
    titleBadge: 'starlight-title',
    checkin: 'starlight-checkin',
    dailyMission: 'starlight-daily-m',
    theme: 'starlight-theme',
    petOn: 'starlight-pet',
    charStyle: 'starlight-char-style',
    stages: 'starlight-stages',
    village: 'starlight-village',
    bgmTrack: 'starlight-bgm-track',
    bgmVol: 'starlight-bgm-vol',
  };
  const VILLAGE_BLDGS = [
    { id: 'tent',       icon: '🏕️', name: '별빛 텐트',       baseCost: 150,   rate: 2,   max: 5, freeLv1: true,  desc: '별빛 친구들이 쉬어가는 포근한 아지트' },
    { id: 'mochi',      icon: '🍡', name: '너구리 모찌 가게', baseCost: 300,   rate: 5,   max: 5, freeLv1: false, desc: '말랑 모찌 김이 모락모락 피어오르는 가게' },
    { id: 'sakura',     icon: '🌸', name: '벚꽃 소원 나무',   baseCost: 600,   rate: 10,  max: 5, freeLv1: false, desc: '분홍 벚꽃잎이 흩날리는 소원 나무' },
    { id: 'fountain',   icon: '⛲', name: '별빛 분수대',     baseCost: 1200,  rate: 18,  max: 5, freeLv1: false, desc: '반짝이는 별빛 물방울이 춤추는 광장' },
    { id: 'ferris',     icon: '🎡', name: '파스텔 관람차',   baseCost: 2500,  rate: 32,  max: 5, freeLv1: false, desc: '밤하늘을 천천히 도는 꿈의 관람차' },
    { id: 'cafe',       icon: '🧁', name: '컵케이크 카페',   baseCost: 5000,  rate: 55,  max: 5, freeLv1: false, desc: '달콤한 디저트 향기가 퍼지는 2층 카페' },
    { id: 'observatory',icon: '🔭', name: '달빛 천문대',     baseCost: 10000, rate: 95,  max: 5, freeLv1: false, desc: '은하수를 관찰하는 돔 천문대' },
    { id: 'castle',     icon: '🏰', name: '별빛 대왕 궁전',   baseCost: 30000, rate: 200, max: 5, freeLv1: false, desc: '별빛 마을의 최종 랜드마크 황금 궁전' },
  ];
  const STAGE_GAMES = {
    'block-drop':        { name: '젤리 드롭',       unit: '점', base: 300,  step: 220,  pow: 1.35 },
    'brick-bounce':      { name: '튕겨 깨기',       unit: '점', base: 150,  step: 120,  pow: 1.30 },
    'planet-merge':      { name: '행성 합치기',     unit: '점', base: 180,  step: 140,  pow: 1.32 },
    'tail-run':          { name: '꼬리 잇기',       unit: '점', base: 60,   step: 45,   pow: 1.25 },
    'safe-zone':         { name: '햄찌 정원',       unit: '점', base: 100,  step: 80,   pow: 1.28 },
    'stack-up':          { name: '탑 쌓기',         unit: '층', base: 5,    step: 1.05, pow: 1.02 },
    'cloud-run':         { name: '구름 달리기',     unit: '점', base: 120,  step: 95,   pow: 1.30 },
    'color-flood':       { name: '우주친구 모으기', unit: '점', base: 100,  step: 75,   pow: 1.25 },
    'star-hunt':         { name: '별똥 사냥',       unit: '점', base: 180,  step: 140,  pow: 1.32 },
    'starlight-knights': { name: '별빛 모험단',     unit: '점', base: 120,  step: 95,   pow: 1.30 },
    'sanctuary-merge':   { name: '성소 머지 디펜스',unit: '점', base: 150,  step: 110,  pow: 1.30 },
    'starlight-2048':    { name: '별빛 친구 2048',  unit: '점', base: 200,  step: 160,  pow: 1.35 },
    'cafe-merge':        { name: '카페 디저트 머지',unit: '점', base: 120,  step: 90,   pow: 1.28 },
  };
  function detectGameId() {
    const p = (location.pathname || '').replace(/\\/g, '/').toLowerCase();
    for (const id of Object.keys(STAGE_GAMES)) if (p.includes('/' + id + '/')) return id;
    return null;
  }
  function stageTarget(gameId, st) {
    const g = STAGE_GAMES[gameId];
    if (!g) return 100;
    const raw = g.base + Math.pow(st - 1, g.pow) * g.step;
    const boss = (st % 10 === 0) ? 1.18 : 1;
    const val = Math.round(raw * boss);
    return g.unit === '층' ? Math.max(5, val) : Math.round(val / 10) * 10;
  }
  const MOCHI_MAP = {
    'star-kitty.png': 'mochi-kitty.png',
    'char-bunny.png': 'mochi-bunny.png',
    'char-duck.png': 'mochi-duck.png',
    'char-puppy.png': 'mochi-puppy.png',
    'char-raccoon.png': 'mochi-raccoon.png',
    'char-wolfcat.png': 'mochi-wolfcat.png',
    'cloud-fairy.png': 'mochi-fairy.png',
    'tail-dino.png': 'mochi-dino.png',
  };
  const COIN_UPGRADES = [
    { id: 'coinBoost', icon: '💎', name: '코인 부스터',   desc: '게임 보상 코인 +10% (레벨당)', max: 10, baseCost: 200 },
    { id: 'hpBoost',   icon: '❤️', name: '튼튼한 모험가', desc: '별빛 모험단·별똥 사냥 시작 체력 +1', max: 3, baseCost: 500 },
    { id: 'skillBoost',icon: '⚡', name: '시작 스킬 업',  desc: '별빛 모험단 시작 스킬 충전 +1', max: 3, baseCost: 600 },
  ];
  const COSMETIC_TITLES = [
    { id: 'rookie', icon: '🌟', name: '별빛 루키',   cost: 500 },
    { id: 'master', icon: '👑', name: '별빛 마스터', cost: 5000 },
    { id: 'legend', icon: '🌌', name: '코스모스 전설', cost: 50000 },
  ];
  const CHECKIN_REWARDS = [100, 200, 350, 500, 800, 1200, 3000];
  const DAILY_MISSIONS = [
    { id: 'play2', icon: '🎮', name: '아무 게임 2판 플레이', goal: 2, rwd: 150 },
    { id: 'rps1',  icon: '✌️', name: '가위바위보 1회 승리',  goal: 1, rwd: 200 },
    { id: 'sc300', icon: '🌟', name: '한 판에 300점 달성',   goal: 1, rwd: 300 },
  ];
  const MAX_PROG_LV = 100;
  const PROG_ACHS = [
    { id: 'plays',    icon: '🎮', name: '꾸준한 플레이어',   unit: '판',   base: 10,    rwd: 50 },
    { id: 'coins',    icon: '💰', name: '누적 별빛 코인',     unit: '코인', base: 5000,  rwd: 200 },
    { id: 'rpsWins',  icon: '✌️', name: '가위바위보 마스터',  unit: '승',   base: 10,    rwd: 80 },
    { id: 'highMult', icon: '💎', name: '행운의 잭팟(7배+)',  unit: '회',   base: 10,    rwd: 120 },
    { id: 'totalSc',  icon: '🏆', name: '누적 아케이드 점수', unit: '점',   base: 10000, rwd: 150 },
  ];
  const progGoal = (p, lv) => lv === 0 ? p.base : lv === 1 ? p.base * 10 : Math.round(p.base * 10 * Math.pow(1.16, lv - 1));
  const progReward = (p, lv) => Math.round(p.rwd * Math.pow(1.12, lv));
  const todayStr = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  const SUPPORTER_TIERS = [
    { lv: 1, price: "₩5,000",   icon: "☕", name: "광고 제거 & 커피 한 잔",   coins: 3000,   perk: "광고 영구 제거(예정) · 하루 슬롯 +1회(총 6회) · 👑배지" },
    { lv: 2, price: "₩10,000",  icon: "🍰", name: "개발자 야식 & 부적 팩",   coins: 8000,   perk: "🍀 럭키부적 자동장착 · 하루 슬롯 +2회(총 7회)" },
    { lv: 3, price: "₩30,000",  icon: "⌨️", name: "장비 업그레이드 팩",      coins: 28000,  perk: "하루 슬롯 +3회(총 8회) · 코인 +28,000" },
    { lv: 4, price: "₩50,000",  icon: "🚀", name: "서버비 든든 지원 팩",     coins: 55000,  perk: "하루 슬롯 +4회(총 9회) · 코인 +55,000" },
    { lv: 5, price: "₩100,000", icon: "👑", name: "명예의 전당 VIP 팩",      coins: 130000, perk: "하루 슬롯 +5회(총 10회) · VIP 👑배지 · 코인 +130,000" },
  ];
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  const ACHS = {
    first_play:  { icon: '🌟', name: '첫 별빛',         desc: '아무 게임이나 첫 판 완료',          reward: 30 },
    jackpot_10:  { icon: '💎', name: '10배 잭팟!',      desc: '2~10배 보석 룰렛에서 10배 당첨',    reward: 100 },
    rps_win:     { icon: '✌️', name: '가위바위보 고수', desc: '럭키 가위바위보 슬롯에서 승리',     reward: 40 },
    rich_500:    { icon: '💰', name: '별빛 부자',       desc: '누적 별빛 코인 500개 달성',         reward: 50 },
    all_games:   { icon: '🎮', name: '아케이드 탐험가', desc: '5개 이상 서로 다른 게임 플레이',    reward: 120 },
    sk_boss:     { icon: '⚔️', name: '모험단 영웅',     desc: '별빛 모험단에서 점수 500점 달성',   reward: 80 },
    sh_ace:      { icon: '🚀', name: '우주 에이스',     desc: '별똥 사냥에서 점수 1,000점 달성',   reward: 80 },
    pm_sun:      { icon: '☀️', name: '태양의 주인',     desc: '행성 합치기에서 1,500점 달성',      reward: 80 },
    su_tower:    { icon: '🎂', name: '하늘까지 쌓기',   desc: '탑 쌓기에서 20층 달성',             reward: 60 },
    cf_win:      { icon: '🌈', name: '우주친구 대장',   desc: '우주친구 모으기 1판 클리어',        reward: 70 },
    supporter:   { icon: '☕', name: '개발자 후원자',   desc: '개발자 개발비 응원 상점 이용',      reward: 100 },
  };

  // 스타일 한 번만 주입
  const style = document.createElement('style');
  style.textContent = `
    #arc-toast-wrap{position:fixed;top:14px;right:14px;z-index:9999;display:flex;flex-direction:column;gap:8px;pointer-events:none}
    .arc-toast{background:rgba(20,22,48,.96);border:1px solid #ffe08a;border-radius:12px;padding:10px 14px;color:#f4f3ff;font-family:"Segoe UI","Malgun Gothic",sans-serif;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.45);display:flex;align-items:center;gap:10px;animation:arcSlide .3s ease-out}
    .arc-toast b{color:#ffe08a}
    @keyframes arcSlide{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:translateX(0)}}
    #arc-rps-modal{position:fixed;inset:0;z-index:9998;background:rgba(10,12,28,.82);display:flex;align-items:center;justify-content:center;padding:16px;font-family:"Segoe UI","Malgun Gothic",sans-serif}
    #arc-rps-box{background:#1b1e42;border:2px solid #ffb3d1;border-radius:18px;padding:20px 22px;max-width:340px;width:100%;text-align:center;color:#f4f3ff;box-shadow:0 16px 44px rgba(0,0,0,.6)}
    #arc-rps-box h3{font-size:19px;margin-bottom:6px;color:#ffe08a}
    #arc-rps-box p{font-size:13px;color:#c2bee0;margin-bottom:14px;line-height:1.5}
    .arc-rps-btns{display:flex;gap:10px;justify-content:center;margin-bottom:12px}
    .arc-rps-btns button{flex:1;background:#262b5c;border:1px solid #484f91;border-radius:12px;padding:12px 6px;font-size:26px;cursor:pointer;color:#fff;transition:transform .1s,border-color .1s}
    .arc-rps-btns button:hover{transform:translateY(-2px);border-color:#ffe08a}
    .arc-rps-btns button span{display:block;font-size:11px;margin-top:4px;color:#d6d3ee;font-weight:700}
    #arc-rps-res{min-height:46px;font-size:14px;font-weight:700;margin-bottom:10px;color:#8df0d4}
    #arc-rps-close{background:linear-gradient(90deg,#ffe08a,#ffb3d1);color:#14152c;border:0;border-radius:8px;padding:8px 20px;font-weight:800;font-size:13px;cursor:pointer}
    .arc-cute-pt{position:fixed;pointer-events:none;z-index:10000;font-size:16px;animation:arcPtFloat .9s ease-out forwards}
    @keyframes arcPtFloat{0%{opacity:1;transform:translate(0,0) scale(.6)}40%{opacity:1;transform:translate(var(--dx),var(--dy)) scale(1.15)}100%{opacity:0;transform:translate(calc(var(--dx)*1.3),calc(var(--dy) - 26px)) scale(.8)}}
    #arc-pet-wrap{position:fixed;right:12px;bottom:12px;z-index:9980;display:flex;flex-direction:column;align-items:flex-end;gap:5px;pointer-events:none;font-family:"Segoe UI","Malgun Gothic",sans-serif}
    #arc-pet-bub{background:rgba(255,244,250,.96);color:#3a2248;border:2px solid #ffb3d1;border-radius:14px 14px 4px 14px;padding:5px 10px;font-size:11.5px;font-weight:700;box-shadow:0 6px 18px rgba(255,150,200,.28);max-width:170px;line-height:1.35;opacity:0;transform:translateY(6px) scale(.9);transition:opacity .2s,transform .2s;pointer-events:none}
    #arc-pet-bub.show{opacity:1;transform:translateY(0) scale(1)}
    #arc-pet-btn{pointer-events:auto;position:relative;width:54px;height:54px;border-radius:50%;border:2px solid rgba(255,179,209,.75);background:radial-gradient(circle at 35% 30%,rgba(255,220,238,.35),rgba(34,28,66,.88));box-shadow:0 6px 20px rgba(255,160,210,.3);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:4px;animation:arcPetBreath 2.6s ease-in-out infinite;transition:border-color .15s}
    #arc-pet-btn img{width:42px;height:42px;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 6px rgba(0,0,0,.35))}
    #arc-pet-btn.squish{animation:arcPetSquish .42s cubic-bezier(.34,1.56,.64,1)}
    #arc-pet-btn.jump{animation:arcPetJump .65s ease-out}
    #arc-pet-zzz{position:absolute;top:-6px;right:-4px;font-size:13px;animation:arcZzz 2.2s ease-in-out infinite;pointer-events:none}
    @keyframes arcPetBreath{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-3px) scale(1.03,.97)}}
    @keyframes arcPetSquish{0%{transform:scale(1,1)}28%{transform:scale(1.26,.76)}58%{transform:scale(.9,1.14)}100%{transform:scale(1,1)}}
    @keyframes arcPetJump{0%{transform:translateY(0) scale(1)}30%{transform:translateY(-18px) scale(1.12) rotate(-8deg)}60%{transform:translateY(-4px) scale(.94) rotate(6deg)}100%{transform:translateY(0) scale(1)}}
    @keyframes arcZzz{0%,100%{transform:translateY(0) scale(.9);opacity:.75}50%{transform:translateY(-5px) scale(1.1);opacity:1}}
    #arc-stage-pill{position:fixed;left:12px;bottom:12px;z-index:9975;background:rgba(28,24,58,.92);border:1.5px solid #ffe08a;border-radius:999px;padding:6px 12px;color:#fff7fc;font-family:"Segoe UI","Malgun Gothic",sans-serif;font-size:11.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;gap:6px;box-shadow:0 6px 18px rgba(0,0,0,.4);transition:transform .16s}
    #arc-stage-pill:hover{transform:translateY(-2px);border-color:#ffb3d9}
    #arc-stage-pill b{color:#ffe08a}
    .arc-st-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:10px 0 12px}
    .arc-st-btn{background:#232754;border:1.5px solid #484f91;border-radius:10px;padding:6px 2px;color:#fff;cursor:pointer;font-family:inherit;font-size:11.5px;font-weight:800;display:flex;flex-direction:column;align-items:center;gap:1px}
    .arc-st-btn.boss{border-color:#ffe08a;background:rgba(255,224,138,.14)}
    .arc-st-btn.cur{border-color:#ffb3d9;box-shadow:0 0 10px rgba(255,179,217,.45)}
    .arc-st-btn.locked{opacity:.35;pointer-events:none}
  `;
  document.head.appendChild(style);

  function toast(icon, title, sub) {
    let wrap = document.getElementById('arc-toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'arc-toast-wrap'; document.body.appendChild(wrap); }
    const el = document.createElement('div');
    el.className = 'arc-toast';
    el.innerHTML = `<span style="font-size:22px">${icon}</span><div><div><b>${title}</b></div><div style="font-size:11px;color:#c2bee0">${sub}</div></div>`;
    wrap.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 320); }, 3200);
  }

  // 🎵 유료 게임급 3종 멀티트랙 Web Audio BGM 엔진 (오르골 · 로파이 · 아케이드 + 에코 리버브)
  const BGM_TRACKS = {
    musicbox: {
      name: '🌙 별빛 오르골', ms: 340,
      mel: [659, 784, 988, 880, 784, 659, 587, 659, 784, 659, 523, 0, 587, 659, 784, 880, 988, 880, 784, 659, 587, 523, 587, 0],
      bas: [262, 330, 392, 220, 262, 330, 175, 220, 262, 196, 247, 294, 175, 220, 262, 196, 247, 294, 262, 330, 392, 262, 330, 392],
    },
    lofi: {
      name: '☕ 딸기우유 로파이', ms: 420,
      chords: [
        [262, 330, 392, 494], [262, 330, 392, 494],
        [220, 262, 330, 392], [220, 262, 330, 392],
        [294, 349, 440, 523], [294, 349, 440, 523],
        [196, 247, 294, 349], [196, 247, 294, 392],
      ],
      mel: [523, 0, 659, 587, 494, 0, 440, 523, 587, 0, 659, 523, 494, 0, 392, 440],
      bas: [131, 131, 131, 131, 110, 110, 110, 110, 147, 147, 147, 147, 98, 98, 98, 123],
    },
    arcade: {
      name: '🎮 별빛 아케이드', ms: 210,
      mel: [523, 659, 784, 1047, 988, 784, 659, 784, 880, 784, 659, 587, 523, 587, 659, 784],
      bas: [131, 262, 131, 262, 110, 220, 110, 220, 175, 349, 175, 349, 196, 392, 196, 392],
    },
  };
  const BGM = {
    on: get(K.bgm, false),
    track: get(K.bgmTrack, 'musicbox'),
    vol: Math.min(1, Math.max(0, Number.isFinite(+get(K.bgmVol, 0.7)) ? +get(K.bgmVol, 0.7) : 0.7)),
    timer: null, ctx: null, master: null, delay: null, step: 0,
    ensureBus() {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      if (!this.master) {
        const ac = this.ctx;
        this.master = ac.createGain();
        this.master.gain.value = this.vol * 0.85;
        const lp = ac.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 3200;
        const dl = ac.createDelay(0.6); dl.delayTime.value = 0.28;
        const fb = ac.createGain(); fb.gain.value = 0.24;
        const wet = ac.createGain(); wet.gain.value = 0.32;
        this.master.connect(lp);
        lp.connect(ac.destination);
        lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(ac.destination);
        this.delay = dl;
      }
      return this.ctx;
    },
    setVol(v) {
      this.vol = Math.min(1, Math.max(0, +v || 0));
      set(K.bgmVol, this.vol);
      if (this.master) this.master.gain.value = this.vol * 0.85;
    },
    setTrack(id) {
      if (!BGM_TRACKS[id]) return;
      this.track = id; set(K.bgmTrack, id);
      this.step = 0;
      if (this.on) { this.stop(); this.start(); }
      window.dispatchEvent(new CustomEvent('arcade:update'));
    },
    toggle() {
      this.on = !this.on; set(K.bgm, this.on);
      if (this.on) this.start(); else this.stop();
      return this.on;
    },
    note(freq, dur, { type = 'sine', gain = 0.04, atk = 0.015 } = {}) {
      if (!freq || !this.ctx || !this.master) return;
      const ac = this.ctx, t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.03);
    },
    tick() {
      if (!this.on || document.hidden) return;
      const ac = this.ensureBus(); if (!ac) return;
      const tr = BGM_TRACKS[this.track] || BGM_TRACKS.musicbox;
      const s = this.step++;
      if (this.track === 'musicbox') {
        const m = tr.mel[s % tr.mel.length], b = tr.bas[s % tr.bas.length];
        if (m) { this.note(m, 0.72, { type: 'sine', gain: 0.052, atk: 0.008 }); this.note(m * 2, 0.28, { type: 'sine', gain: 0.014, atk: 0.005 }); }
        if (b) this.note(b, 0.55, { type: 'triangle', gain: 0.024, atk: 0.02 });
      } else if (this.track === 'lofi') {
        if (s % 2 === 0) {
          const ch = tr.chords[Math.floor(s / 2) % tr.chords.length];
          ch.forEach(f => this.note(f, 0.85, { type: 'triangle', gain: 0.02, atk: 0.04 }));
        }
        const m = tr.mel[s % tr.mel.length], b = tr.bas[s % tr.bas.length];
        if (m) this.note(m, 0.55, { type: 'sine', gain: 0.038, atk: 0.02 });
        if (b && s % 2 === 0) this.note(b, 0.65, { type: 'sine', gain: 0.045, atk: 0.02 });
      } else {
        const m = tr.mel[s % tr.mel.length], b = tr.bas[s % tr.bas.length];
        if (m) this.note(m, 0.19, { type: 'triangle', gain: 0.045, atk: 0.006 });
        if (b) this.note(b, 0.16, { type: 'sine', gain: 0.036, atk: 0.008 });
      }
    },
    start() {
      if (!this.on || this.timer) return;
      const tr = BGM_TRACKS[this.track] || BGM_TRACKS.musicbox;
      this.ensureBus();
      this.tick();
      this.timer = setInterval(() => this.tick(), tr.ms);
    },
    stop() { if (this.timer) { clearInterval(this.timer); this.timer = null; } },
  };
  if (BGM.on) window.addEventListener('pointerdown', () => BGM.start(), { once: true });

  const Arcade = {
    ACHS,
    PROG_ACHS,
    MAX_PROG_LV,
    COIN_UPGRADES,
    COSMETIC_TITLES,
    CHECKIN_REWARDS,
    DAILY_MISSIONS,
    progGoal,
    progReward,
    getUpgrade: (id) => (get(K.upgrades, {})[id] || 0),
    getTitle: () => get(K.titleBadge, ''),
    getCheckin() {
      return get(K.checkin, { day: 0, lastDate: '' });
    },
    claimCheckin() {
      const t = todayStr(), c = this.getCheckin();
      if (c.lastDate === t) return 0;
      const idx = c.day % 7, rwd = CHECKIN_REWARDS[idx];
      set(K.checkin, { day: c.day + 1, lastDate: t });
      this.addCoins(rwd);
      toast('📅', `${idx + 1}일차 출석 완료!`, `별빛 코인 +${rwd.toLocaleString()}개 지급!`);
      return rwd;
    },
    getDailyMissions() {
      const t = todayStr(), d = get(K.dailyMission, { date: t, prog: {}, claimed: {} });
      if (d.date !== t) return { date: t, prog: {}, claimed: {} };
      return d;
    },
    stepMission(id, val = 1) {
      const t = todayStr(), d = this.getDailyMissions();
      const def = DAILY_MISSIONS.find(m => m.id === id); if (!def) return;
      d.prog[id] = (d.prog[id] || 0) + val;
      if (!d.claimed[id] && d.prog[id] >= def.goal) {
        d.claimed[id] = true;
        this.addCoins(def.rwd);
        toast('🎯', `일일 미션 완료: ${def.name}`, `별빛 코인 +${def.rwd}개 획득!`);
        if (DAILY_MISSIONS.every(m => d.claimed[m.id]) && !d.claimed._all) {
          d.claimed._all = true;
          this.addCoins(500);
          toast('🌟', '오늘의 미션 올클리어!', '보너스 코인 +500개 추가 지급!');
        }
      }
      set(K.dailyMission, d);
      window.dispatchEvent(new CustomEvent('arcade:update'));
    },
    getStats: () => get(K.stats, { plays: 0, coins: 0, rpsWins: 0, highMult: 0, totalSc: 0 }),
    getProgAch: () => get(K.progAch, {}),
    addStat(key, delta) {
      if (!delta) return;
      const st = this.getStats();
      st[key] = (st[key] || 0) + delta;
      set(K.stats, st);
      const prog = this.getProgAch();
      const def = PROG_ACHS.find(p => p.id === key);
      if (def) {
        let lv = prog[key] || 0;
        while (lv < MAX_PROG_LV && st[key] >= progGoal(def, lv)) {
          const g = progGoal(def, lv), rwd = progReward(def, lv);
          lv++;
          prog[key] = lv;
          set(K.progAch, prog);
          this.addCoins(rwd, true);
          toast(def.icon, `${def.name} Lv.${lv} 달성!`, `${g.toLocaleString()}${def.unit} 돌파 (+${rwd.toLocaleString()} 코인)`);
        }
      }
      window.dispatchEvent(new CustomEvent('arcade:update'));
    },
    getLang() {
      const saved = get(K.lang, null);
      if (saved) return saved;
      const nav = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
      if (nav.startsWith('ko')) return 'ko';
      if (nav.startsWith('ja')) return 'ja';
      if (nav.startsWith('zh')) return 'zh';
      if (nav.startsWith('es')) return 'es';
      return 'en';
    },
    setLang(l) { set(K.lang, l); window.dispatchEvent(new CustomEvent('arcade:update')); },
    isSupporter: () => !!get(K.supporter, false),
    getSupTier: () => get(K.supTier, 0),
    getMaxRpsDaily() { return 5 + (this.getSupTier() || 0); },
    hasCharm: () => !!get(K.charm, false),
    getRpsLeft() {
      const d = get(K.rpsDaily, { date: todayStr(), count: 0 });
      return d.date === todayStr() ? Math.max(0, this.getMaxRpsDaily() - (d.count || 0)) : this.getMaxRpsDaily();
    },
    useRpsDaily() {
      const t = todayStr(), d = get(K.rpsDaily, { date: t, count: 0 });
      const cur = d.date === t ? (d.count || 0) : 0;
      set(K.rpsDaily, { date: t, count: cur + 1 });
      window.dispatchEvent(new CustomEvent('arcade:update'));
    },
    getCoins: () => get(K.coins, 0),
    addCoins(n, fromStat = false) {
      const next = Math.max(0, get(K.coins, 0) + n);
      set(K.coins, next);
      if (n > 0 && !fromStat) this.addStat('coins', n);
      if (next >= 500) this.unlockAch('rich_500');
      window.dispatchEvent(new CustomEvent('arcade:update'));
      return next;
    },
    // 2~10배 완전 동등 확률 (각 1/9)
    rollMultiplier: () => 2 + Math.floor(Math.random() * 9),
    unlockAch(id) {
      const A = ACHS[id]; if (!A) return false;
      const owned = get(K.ach, {});
      if (owned[id]) return false;
      owned[id] = Date.now(); set(K.ach, owned);
      this.addCoins(A.reward);
      toast(A.icon, `도전과제 달성: ${A.name}`, `${A.desc} (+${A.reward} 코인)`);
      return true;
    },
    getAchievements: () => get(K.ach, {}),
    getRankings: (gameId) => {
      const all = get(K.rank, {});
      return gameId ? (all[gameId] || []) : all;
    },
    recordGame(gameId, gameName, score, meta = '', baseCoins = 10) {
      // 플레이한 게임 수 체크
      const played = get(K.played, {});
      played[gameId] = true; set(K.played, played);
      this.unlockAch('first_play');
      if (Object.keys(played).length >= 5) this.unlockAch('all_games');

      // 게임별 TOP 5 랭킹 저장
      if (score > 0) {
        const all = get(K.rank, {});
        const list = all[gameId] || [];
        list.push({ score, meta, at: new Date().toLocaleDateString('ko-KR') });
        list.sort((a, b) => b.score - a.score);
        all[gameId] = list.slice(0, 5);
        set(K.rank, all);
      }

      // 2~10배 동등 확률 보석 잭팟! (+ 코인 부스터 강화 반영)
      const mult = this.rollMultiplier();
      const boost = 1 + this.getUpgrade('coinBoost') * 0.1;
      const gained = Math.round(Math.max(2, baseCoins) * mult * boost);
      this.addCoins(gained);
      this.addStat('plays', 1);
      this.stepMission('play2', 1);
      if (score >= 300) this.stepMission('sc300', 1);
      if (score > 0) this.addStat('totalSc', score);
      if (mult >= 7) this.addStat('highMult', 1);
      if (mult === 10) this.unlockAch('jackpot_10');
      toast(mult === 10 ? '💎' : '✨', `${gameName} 보상 ×${mult}배!`, `별빛 코인 +${gained}개 획득 (보유 ${this.getCoins()})`);

      // 특정 게임 업적 체크
      if (gameId === 'starlight-knights' && score >= 500) this.unlockAch('sk_boss');
      if (gameId === 'star-hunt' && score >= 1000) this.unlockAch('sh_ace');
      if (gameId === 'planet-merge' && score >= 1500) this.unlockAch('pm_sun');
      if (gameId === 'stack-up' && score >= 20) this.unlockAch('su_tower');
      if (gameId === 'color-flood' && score > 0) this.unlockAch('cf_win');
      const stClear = this.checkStageClear(gameId, score);
      if (stClear) this.cheerPet(`🗺️ Stage ${stClear.st} 클리어!! ${'⭐'.repeat(stClear.stars)}`);
      else if (mult >= 7) this.cheerPet(`💎 ${mult}배 대박!! 완전 최고야! ✨`);
      else if (isNightHour()) this.cheerPet('🌙 잘했어! 오늘도 수고했어 💤');
      else this.cheerPet('💖 우와 멋져! 한 판 더 놀자~!');
      return { mult, gained, stClear };
    },
    // 가위바위보 버튼 슬롯 미니게임 (하루 5회 제한)
    openRpsSlot({ items = [], onWin, onLose, onClose } = {}) {
      if (document.getElementById('arc-rps-modal')) return;
      const left = this.getRpsLeft();
      if (left <= 0) {
        toast('✌️', `오늘의 럭키 슬롯 완료! (0/${this.getMaxRpsDaily()})`, '오늘 횟수를 모두 사용했어요. 내일 다시 도전해 보세요!');
        if (onClose) onClose();
        return;
      }
      const defaultItems = items.length ? items : [
        { id: 'jackpot', label: '💎 코인 ×10배 대박!' },
        { id: 'coins',   label: '🪙 별빛 코인 +50!' },
        { id: 'lucky',   label: '🍀 럭키 보너스 +80!' },
      ];
      const modal = document.createElement('div');
      modal.id = 'arc-rps-modal';
      modal.innerHTML = `
        <div id="arc-rps-box">
          <h3>✌️✊✋ 럭키 가위바위보 슬롯!</h3>
          <p>오늘 남은 횟수: <b style="color:#ffe08a">${left} / ${this.getMaxRpsDaily()}회</b><br>이기면 <b>2~10배 보석</b>! 지면 <b style="color:#ff8fab">코인 -500 차감!</b> (비기면 재도전)</p>
          <div class="arc-rps-btns">
            <button data-c="0">✌️<span>가위</span></button>
            <button data-c="1">✊<span>바위</span></button>
            <button data-c="2">✋<span>보</span></button>
          </div>
          <div id="arc-rps-res">무엇을 낼까요?</div>
          <button id="arc-rps-close" style="display:none">계속하기</button>
        </div>`;
      document.body.appendChild(modal);
      const icons = ['✌️ 가위', '✊ 바위', '✋ 보'];
      let done = false;
      modal.querySelectorAll('.arc-rps-btns button').forEach(btn => {
        btn.addEventListener('click', () => {
          if (done) return;
          const me = +btn.dataset.c, cpu = Math.floor(Math.random() * 3);
          const res = document.getElementById('arc-rps-res');
          const diff = (me - cpu + 3) % 3;
          if (diff === 0) {
            res.style.color = '#ffe08a';
            res.textContent = `상대: ${icons[cpu]} — 비겼어요! 한 번 더!`;
            return;
          }
          done = true;
          this.useRpsDaily();
          document.getElementById('arc-rps-close').style.display = '';
          if (diff === 1) {
            this.unlockAch('rps_win');
            this.addStat('rpsWins', 1);
            this.stepMission('rps1', 1);
            const mult = this.rollMultiplier();
            const coins = 8 * mult + (this.hasCharm() ? 50 : 0);
            this.addCoins(coins);
            if (mult >= 7) this.addStat('highMult', 1);
            if (mult === 10) this.unlockAch('jackpot_10');
            const item = defaultItems[Math.floor(Math.random() * defaultItems.length)];
            res.style.color = '#8df0d4';
            res.innerHTML = `상대: ${icons[cpu]} — <b>승리! 🎉</b><br>${item.label} & 코인 +${coins} (×${mult}배!)`;
            if (onWin) onWin(item, mult, coins);
          } else {
            this.addCoins(-500);
            res.style.color = "#ff8fab";
            res.innerHTML = `상대: ${icons[cpu]} — 앗, 졌어요! 😱<br>별빛 코인 <b>-500개 차감!</b>`;
            if (onLose) onLose();
          }
        });
      });
      document.getElementById('arc-rps-close').addEventListener('click', () => {
        modal.remove();
        if (onClose) onClose();
      });
    },
    openDailyModal(onClose) {
      if (document.getElementById('arc-rps-modal')) return;
      const t = todayStr(), ck = this.getCheckin(), dm = this.getDailyMissions();
      const canCk = ck.lastDate !== t, curDay = ck.day % 7;
      const ckHtml = CHECKIN_REWARDS.map((r, i) => `
        <div style="flex:1;min-width:42px;padding:6px 2px;border-radius:8px;text-align:center;font-size:10px;background:${i < curDay || (!canCk && i === (ck.day - 1) % 7) ? 'rgba(141,240,212,.18)' : (canCk && i === curDay ? 'rgba(255,224,138,.22)' : 'rgba(255,255,255,.05)')};border:1px solid ${canCk && i === curDay ? '#ffe08a' : '#3a3e70'}">
          <div style="font-weight:800">${i + 1}일</div>
          <div style="color:#ffe08a;margin-top:2px">+${r}</div>
        </div>`).join('');
      const msHtml = DAILY_MISSIONS.map(m => {
        const cur = Math.min(m.goal, dm.prog[m.id] || 0), ok = !!dm.claimed[m.id];
        return `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 9px;background:rgba(255,255,255,.04);border-radius:9px;font-size:12px">
          <span>${m.icon} ${m.name} (${cur}/${m.goal})</span>
          <span style="color:${ok ? '#8df0d4' : '#ffe08a'};font-weight:800">${ok ? '완료 ✓' : `+${m.rwd}`}</span>
        </div>`;
      }).join('');
      const modal = document.createElement('div');
      modal.id = 'arc-rps-modal';
      modal.innerHTML = `
        <div id="arc-rps-box" style="max-width:400px">
          <h3>📅 7일 출석 &amp; 오늘의 미션</h3>
          <div style="display:flex;gap:4px;margin-bottom:8px">${ckHtml}</div>
          <button id="ck-claim" style="width:100%;margin-bottom:12px;background:${canCk ? 'linear-gradient(90deg,#8df0d4,#ffe08a)' : '#262b5c'};color:${canCk ? '#14152c' : '#8a95ad'};border:0;border-radius:8px;padding:7px;font-weight:800;cursor:pointer">${canCk ? '🎁 오늘 출석 보상 받기!' : '✓ 오늘 출석 완료'}</button>
          <div style="text-align:left;font-size:12px;font-weight:700;color:#ffb3d1;margin-bottom:6px">🎯 오늘의 미션 (모두 완료 시 +500 보너스!)</div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px">${msHtml}</div>
          <button id="arc-rps-close">닫기</button>
        </div>`;
      document.body.appendChild(modal);
      document.getElementById('ck-claim').addEventListener('click', () => {
        if (this.claimCheckin() > 0) { modal.remove(); this.openDailyModal(onClose); }
      });
      document.getElementById('arc-rps-close').addEventListener('click', () => { modal.remove(); if (onClose) onClose(); });
    },
    openShop(onClose) {
      if (document.getElementById('arc-rps-modal')) return;
      const curLv = this.getSupTier(), chm = this.hasCharm(), coins = this.getCoins(), ups = get(K.upgrades, {}), curTitle = this.getTitle();
      const modal = document.createElement('div');
      modal.id = 'arc-rps-modal';
      const upHtml = COIN_UPGRADES.map(u => {
        const lv = ups[u.id] || 0, maxed = lv >= u.max, cost = u.baseCost * (lv + 1);
        return `<button class="shop-up" data-id="${u.id}" style="background:#232754;border:1px solid #484f91;border-radius:10px;padding:7px 10px;color:#fff;cursor:pointer;font-family:inherit;text-align:left">
          <div style="display:flex;justify-content:space-between;font-weight:800;font-size:12px"><span>${u.icon} ${u.name} (Lv.${lv}/${u.max})</span><span style="color:#8df0d4">${maxed ? 'MAX' : `💎 ${cost.toLocaleString()}`}</span></div>
          <div style="font-size:10.5px;color:#d6d3ee;margin-top:2px">${u.desc}</div>
        </button>`;
      }).join('');
      const titleHtml = COSMETIC_TITLES.map(t => {
        const owned = curTitle === t.icon + ' ' + t.name;
        return `<button class="shop-title" data-id="${t.id}" style="flex:1;background:${owned ? 'rgba(255,224,138,.2)' : '#232754'};border:1px solid ${owned ? '#ffe08a' : '#484f91'};border-radius:9px;padding:6px;color:#fff;cursor:pointer;font-family:inherit;font-size:11px">
          <div>${t.icon} <b>${t.name}</b></div><div style="color:#ffe08a;margin-top:2px">${owned ? '장착중' : `💎 ${t.cost.toLocaleString()}`}</div>
        </button>`;
      }).join('');
      const tierHtml = SUPPORTER_TIERS.map(t => `
        <button class="shop-tier" data-lv="${t.lv}" style="background:${curLv >= t.lv ? 'rgba(141,240,212,.12)' : 'linear-gradient(90deg,rgba(255,224,138,.16),rgba(255,179,209,.16))'};border:1px solid ${curLv >= t.lv ? '#8df0d4' : '#ffe08a'};border-radius:10px;padding:7px 10px;color:#fff;cursor:pointer;font-family:inherit;text-align:left">
          <div style="display:flex;justify-content:space-between;font-weight:800;font-size:12px;color:#ffe08a">
            <span>${t.icon} ${t.name}</span><span>${t.price}</span>
          </div>
          <div style="font-size:10.5px;color:#d6d3ee;margin-top:2px">${t.perk} · 코인 +${t.coins.toLocaleString()}</div>
          <div style="font-size:10px;color:#8df0d4;margin-top:2px">${curLv >= t.lv ? '✓ 보유 완료' : '▶ 무료 테스트 체험하기'}</div>
        </button>`).join('');
      modal.innerHTML = `
        <div id="arc-rps-box" style="max-width:420px;max-height:86vh;overflow-y:auto">
          <h3>🛍️ 별빛 상점 &amp; 개발자 후원</h3>
          <p>보유 코인: <b style="color:#ffe08a">${coins.toLocaleString()}개</b></p>
          <div style="text-align:left;font-size:11.5px;font-weight:700;color:#8df0d4;margin-bottom:5px">💎 코인 영구 강화</div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px">
            ${upHtml}
            <button id="shop-charm" style="background:#232754;border:1px solid #484f91;border-radius:10px;padding:7px 10px;color:#fff;cursor:pointer;font-family:inherit;text-align:left">
              <div style="display:flex;justify-content:space-between;font-weight:800;font-size:12px"><span>🍀 럭키 슬롯 부적</span><span style="color:#8df0d4">${chm ? '보유중 ✓' : '💎 300'}</span></div>
              <div style="font-size:10.5px;color:#d6d3ee;margin-top:2px">가위바위보 슬롯 승리 시 보너스 코인 +50 영구 추가</div>
            </button>
          </div>
          <div style="text-align:left;font-size:11.5px;font-weight:700;color:#ffb3d1;margin-bottom:5px">👑 프로필 칭호 꾸미기</div>
          <div style="display:flex;gap:6px;margin-bottom:10px">${titleHtml}</div>
          <div style="text-align:left;font-size:11.5px;font-weight:700;color:#ffe08a;margin-bottom:5px">☕ 개발자 개발비 후원 (₩5,000~₩100,000)</div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px">${tierHtml}</div>
          <button id="arc-rps-close">닫기</button>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelectorAll('.shop-up').forEach(btn => btn.addEventListener('click', () => {
        const u = COIN_UPGRADES.find(x => x.id === btn.dataset.id), lv = ups[u.id] || 0;
        if (!u || lv >= u.max) return;
        const cost = u.baseCost * (lv + 1);
        if (this.getCoins() < cost) { toast('💎', '코인이 부족해요', `${cost.toLocaleString()} 코인이 필요합니다!`); return; }
        this.addCoins(-cost); ups[u.id] = lv + 1; set(K.upgrades, ups);
        toast(u.icon, `${u.name} Lv.${lv + 1} 강화!`, u.desc);
        modal.remove(); this.openShop(onClose);
      }));
      modal.querySelectorAll('.shop-title').forEach(btn => btn.addEventListener('click', () => {
        const t = COSMETIC_TITLES.find(x => x.id === btn.dataset.id); if (!t) return;
        if (this.getCoins() < t.cost) { toast('💎', '코인이 부족해요', `${t.cost.toLocaleString()} 코인이 필요합니다!`); return; }
        this.addCoins(-t.cost); set(K.titleBadge, `${t.icon} ${t.name}`);
        toast(t.icon, `칭호 장착: ${t.name}`, '대시보드에 칭호가 표시됩니다!');
        modal.remove(); this.openShop(onClose);
      }));
      modal.querySelectorAll('.shop-tier').forEach(btn => btn.addEventListener('click', () => {
        const lv = +btn.dataset.lv, T = SUPPORTER_TIERS.find(t => t.lv === lv);
        if (!T || this.getSupTier() >= lv) return;
        set(K.supporter, true); set(K.supTier, lv);
        if (lv >= 2) set(K.charm, true);
        this.addCoins(T.coins); this.unlockAch('supporter');
        toast(T.icon, `${T.name} 감사해요!`, `별빛 코인 +${T.coins.toLocaleString()} & 혜택 즉시 적용!`);
        modal.remove(); if (onClose) onClose();
      }));
      document.getElementById('shop-charm').addEventListener('click', () => {
        if (this.hasCharm()) return;
        if (this.getCoins() < 300) { toast('💎', '코인이 부족해요', '300 코인이 필요합니다!'); return; }
        this.addCoins(-300); set(K.charm, true);
        toast('🍀', '럭키 부적 장착!', '가위바위보 승리 시 코인 +50 추가!');
        modal.remove(); this.openShop(onClose);
      });
      document.getElementById('arc-rps-close').addEventListener('click', () => { modal.remove(); if (onClose) onClose(); });
    },
    getTheme: () => get(K.theme, 'pastel'),
    setTheme(t) { set(K.theme, t); window.dispatchEvent(new CustomEvent('arcade:update')); },
    getCharStyle: () => get(K.charStyle, 'classic'),
    setCharStyle(s) { set(K.charStyle, s === 'mochi' ? 'mochi' : 'classic'); window.dispatchEvent(new CustomEvent('arcade:update')); },
    charImg(path) {
      if (this.getCharStyle() !== 'mochi') return path;
      for (const [k, v] of Object.entries(MOCHI_MAP)) {
        if (path.endsWith(k)) return path.slice(0, -k.length) + v;
      }
      return path;
    },
    isPetOn: () => get(K.petOn, true),
    togglePet() {
      const next = !this.isPetOn();
      set(K.petOn, next);
      syncPetVisibility();
      window.dispatchEvent(new CustomEvent('arcade:update'));
      return next;
    },
    cuteSfx(kind = 'boop') {
      try {
        const ac = BGM.ensureBus(); if (!ac) return;
        const t = ac.currentTime;
        const playTone = (f1, f2, dur, delay = 0, vol = 0.065, type = 'sine') => {
          const o = ac.createOscillator(), g = ac.createGain();
          o.type = type; o.frequency.setValueAtTime(f1, t + delay);
          o.frequency.exponentialRampToValueAtTime(f2, t + delay + dur);
          g.gain.setValueAtTime(0.0001, t + delay);
          g.gain.exponentialRampToValueAtTime(vol, t + delay + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur);
          o.connect(g); g.connect(BGM.master || ac.destination);
          o.start(t + delay); o.stop(t + delay + dur + 0.03);
        };
        if (kind === 'cheer') {
          playTone(587, 880, 0.14, 0, 0.06, 'triangle');
          playTone(784, 1175, 0.18, 0.07, 0.06, 'sine');
          playTone(1047, 1568, 0.26, 0.14, 0.055, 'sine');
        } else if (kind === 'sleepy') {
          playTone(523, 440, 0.28, 0, 0.05, 'sine');
          playTone(440, 392, 0.34, 0.14, 0.04, 'sine');
        } else {
          playTone(480, 820, 0.13, 0, 0.065, 'sine');
          playTone(760, 1080, 0.11, 0.05, 0.04, 'triangle');
        }
      } catch {}
    },
    spawnCuteParticles(x, y, emojis = ['💖', '✨', '🌸', '⭐', '🎵']) {
      for (let i = 0; i < 6; i++) {
        const el = document.createElement('span');
        el.className = 'arc-cute-pt';
        el.textContent = emojis[i % emojis.length];
        const ang = (-Math.PI / 2) + (Math.random() - 0.5) * 1.9;
        const dist = 28 + Math.random() * 34;
        el.style.left = (x - 8) + 'px';
        el.style.top = (y - 8) + 'px';
        el.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
        el.style.setProperty('--dy', Math.round(Math.sin(ang) * dist) + 'px');
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 920);
      }
    },
    cheerPet(msg) {
      const btn = document.getElementById('arc-pet-btn');
      const bub = document.getElementById('arc-pet-bub');
      if (!btn || !bub || !this.isPetOn()) return;
      btn.classList.remove('squish', 'jump');
      void btn.offsetWidth;
      btn.classList.add('jump');
      const r = btn.getBoundingClientRect();
      this.spawnCuteParticles(r.left + r.width / 2, r.top + 8, ['💖', '🌟', '✨', '🎉']);
      this.cuteSfx('cheer');
      showPetBubble(msg);
    },
    getStageState(gameId) {
      if (gameId === 'raccoon-mochi') {
        try {
          const r = JSON.parse(localStorage.getItem('raccoon-mochi-save-v1') || '{}');
          return { max: Math.min(100, Math.max(1, +r.maxUnlocked || 1)), cur: Math.min(100, Math.max(1, +r.maxUnlocked || 1)), stars: r.stars || {} };
        } catch { return { max: 1, cur: 1, stars: {} }; }
      }
      const all = get(K.stages, {});
      const s = all[gameId] || { max: 1, cur: 1, stars: {} };
      s.max = Math.min(100, Math.max(1, +s.max || 1));
      s.cur = Math.min(s.max, Math.max(1, +s.cur || 1));
      s.stars = s.stars || {};
      return s;
    },
    setCurStage(gameId, st) {
      if (!STAGE_GAMES[gameId]) return;
      const all = get(K.stages, {});
      const s = this.getStageState(gameId);
      s.cur = Math.min(s.max, Math.max(1, st));
      all[gameId] = s;
      set(K.stages, all);
      syncStagePill();
      window.dispatchEvent(new CustomEvent('arcade:update'));
    },
    checkStageClear(gameId, score) {
      const g = STAGE_GAMES[gameId];
      if (!g || !(score > 0)) return null;
      const all = get(K.stages, {});
      const s = this.getStageState(gameId);
      const target = stageTarget(gameId, s.cur);
      if (score < target) return null;
      const clearedSt = s.cur;
      const ratio = score / target;
      const stars = ratio >= 1.5 ? 3 : ratio >= 1.2 ? 2 : 1;
      s.stars[clearedSt] = Math.max(s.stars[clearedSt] || 0, stars);
      if (clearedSt < 100 && s.max <= clearedSt) s.max = clearedSt + 1;
      if (clearedSt < 100) s.cur = clearedSt + 1;
      all[gameId] = s;
      set(K.stages, all);
      const bonus = 30 + clearedSt * 5 + (clearedSt % 10 === 0 ? 150 : 0);
      this.addCoins(bonus);
      toast('🗺️', `${g.name} Stage ${clearedSt} 클리어! ${'⭐'.repeat(stars)}`, `목표 ${target.toLocaleString()}${g.unit} 돌파! 보너스 +${bonus} 코인 (다음: St.${s.cur})`);
      syncStagePill();
      return { st: clearedSt, stars, bonus };
    },
    openStageMap(gameId, ch = null) {
      const g = STAGE_GAMES[gameId];
      if (!g) return;
      const prev = document.getElementById('arc-rps-modal'); if (prev) prev.remove();
      const s = this.getStageState(gameId);
      const curCh = ch || (Math.floor((s.cur - 1) / 20) + 1);
      const start = (curCh - 1) * 20 + 1, end = curCh * 20;
      const chTabs = [1, 2, 3, 4, 5].map(i => `<button class="arc-ch-tab" data-ch="${i}" style="flex:1;background:${i === curCh ? 'rgba(255,224,138,.25)' : '#232754'};border:1px solid ${i === curCh ? '#ffe08a' : '#484f91'};border-radius:8px;padding:5px 2px;color:${i === curCh ? '#ffe08a' : '#d6d3ee'};font-size:11px;font-weight:800;cursor:pointer;font-family:inherit">Ch.${i}</button>`).join('');
      let grid = '';
      for (let st = start; st <= end; st++) {
        const locked = st > s.max, stars = s.stars[st] || 0, boss = st % 10 === 0, cur = st === s.cur;
        const sub = stars ? '⭐'.repeat(stars) : (boss ? '👑' : stageTarget(gameId, st).toLocaleString());
        grid += `<button class="arc-st-btn ${boss ? 'boss' : ''} ${cur ? 'cur' : ''} ${locked ? 'locked' : ''}" data-st="${st}"><span>${st}</span><span style="font-size:9px;color:${stars ? '#ffe08a' : '#b2badb'}">${sub}</span></button>`;
      }
      const modal = document.createElement('div');
      modal.id = 'arc-rps-modal';
      modal.innerHTML = `
        <div id="arc-rps-box" style="max-width:400px">
          <h3>🗺️ ${g.name} · 100 스테이지</h3>
          <p style="margin-bottom:8px">현재 도전: <b style="color:#ffe08a">Stage ${s.cur}</b> (목표 <b>${stageTarget(gameId, s.cur).toLocaleString()}${g.unit}</b>)<br>해금: ${s.max}/100 · 스테이지를 골라 바로 도전하세요!</p>
          <div style="display:flex;gap:5px;margin-bottom:6px">${chTabs}</div>
          <div class="arc-st-grid">${grid}</div>
          <button id="arc-rps-close">닫기</button>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelectorAll('.arc-ch-tab').forEach(b => b.addEventListener('click', () => this.openStageMap(gameId, +b.dataset.ch)));
      modal.querySelectorAll('.arc-st-btn').forEach(b => b.addEventListener('click', () => {
        this.setCurStage(gameId, +b.dataset.st);
        this.cuteSfx('boop');
        modal.remove();
        toast('🗺️', `Stage ${+b.dataset.st} 선택!`, `목표 ${stageTarget(gameId, +b.dataset.st).toLocaleString()}${g.unit} 달성 시 클리어!`);
      }));
      document.getElementById('arc-rps-close').addEventListener('click', () => modal.remove());
    },
    VILLAGE_BLDGS,
    getVillage() {
      const def = { bldgs: { tent: 1 }, lastAt: Date.now() };
      const v = get(K.village, def);
      if (!v || typeof v !== 'object') return def;
      v.bldgs = v.bldgs || { tent: 1 };
      if (!v.bldgs.tent) v.bldgs.tent = 1;
      if (!v.lastAt || !Number.isFinite(v.lastAt)) v.lastAt = Date.now();
      return v;
    },
    getVillageRate() {
      const v = this.getVillage();
      let perMin = 0;
      for (const b of VILLAGE_BLDGS) {
        const lv = v.bldgs[b.id] || 0;
        if (lv > 0) perMin += b.rate * lv;
      }
      return perMin;
    },
    getVillagePending() {
      const v = this.getVillage();
      const mins = Math.min(24 * 60, Math.max(0, (Date.now() - v.lastAt) / 60000));
      return Math.floor(mins * this.getVillageRate());
    },
    harvestVillage() {
      const amt = this.getVillagePending();
      if (amt <= 0) return 0;
      const v = this.getVillage();
      v.lastAt = Date.now();
      set(K.village, v);
      this.addCoins(amt);
      this.cuteSfx('cheer');
      toast('🏡', '별빛 마을 수확 완료!', `방치 수익 +${amt.toLocaleString()} 별빛 코인 획득!`);
      return amt;
    },
    upgradeVillage(id) {
      const b = VILLAGE_BLDGS.find(x => x.id === id);
      if (!b) return false;
      const v = this.getVillage();
      const lv = v.bldgs[id] || 0;
      if (lv >= b.max) return false;
      const cost = Math.round(b.baseCost * Math.pow(1.85, lv) / 10) * 10;
      if (this.getCoins() < cost) {
        toast('💎', '코인이 부족해요', `${cost.toLocaleString()} 코인이 필요합니다!`);
        return false;
      }
      // 업그레이드 전 누적분 먼저 지급
      const pend = this.getVillagePending();
      v.lastAt = Date.now();
      if (pend > 0) this.addCoins(pend);
      this.addCoins(-cost);
      v.bldgs[id] = lv + 1;
      set(K.village, v);
      this.cuteSfx('cheer');
      toast(b.icon, `${b.name} ${lv === 0 ? '건설 완료!' : 'Lv.' + (lv + 1) + ' 업그레이드!'}`, `마을 생산량: 분당 +${this.getVillageRate()} 코인`);
      window.dispatchEvent(new CustomEvent('arcade:update'));
      return true;
    },
    bgm: BGM,
  };
  window.Arcade = Arcade;

  function syncStagePill() {
    const gid = detectGameId();
    if (!gid) return;
    let pill = document.getElementById('arc-stage-pill');
    if (!pill) {
      pill = document.createElement('button');
      pill.id = 'arc-stage-pill';
      pill.type = 'button';
      pill.addEventListener('click', () => Arcade.openStageMap(gid));
      document.body.appendChild(pill);
    }
    const s = Arcade.getStageState(gid), g = STAGE_GAMES[gid], tgt = stageTarget(gid, s.cur);
    pill.innerHTML = `🗺️ <b>St.${s.cur}/100</b> · 목표 ${tgt.toLocaleString()}${g.unit}`;
  }

  function isNightHour() {
    const h = new Date().getHours();
    return h >= 21 || h < 5;
  }

  let petBubTimer = null;
  function showPetBubble(text) {
    const bub = document.getElementById('arc-pet-bub');
    if (!bub) return;
    bub.textContent = text;
    bub.classList.add('show');
    clearTimeout(petBubTimer);
    petBubTimer = setTimeout(() => bub.classList.remove('show'), 2800);
  }
  function syncPetVisibility() {
    const w = document.getElementById('arc-pet-wrap');
    if (w) w.style.display = Arcade.isPetOn() ? 'flex' : 'none';
  }
  function mountCheerPet() {
    if (!document.querySelector('a.home') || document.getElementById('arc-pet-wrap')) return;
    const pets = [
      { img: '../assets/star-kitty.png', lines: ['냐옹~ 응원하고 있어! 💖', '말랑말랑 기분 좋아~ ✨', '화이팅! 최고 기록 가자! 🌟'], night: ['졸려도 응원할게… 💤', '꿈에서도 같이 놀자 🌙'] },
      { img: '../assets/char-bunny.png', lines: ['깡총! 너무 잘한다! 🐰', '볼 콕 하지 마 헤헤 🌸', '반짝반짝 별빛 응원! ✨'], night: ['달빛이 포근해… 잘자 🌙', '조금만 더 하고 자자 💤'] },
      { img: '../assets/char-duck.png', lines: ['꽥꽥! 완전 고수야! 🐥', '둥실둥실 힘내라~ 💛', '최고야! 윙크 발사 😉'], night: ['꼬르륵… 꿈나라 갈 시간 💤', '따뜻한 이불 속 최고 🌙'] },
      { img: '../assets/char-puppy.png', lines: ['멍! 꼬리 살랑살랑~ 🐶', '쓰담쓰담 해줘서 고마워 💖', '우리 같이 이기자! ⭐'], night: ['밤하늘 예쁘다 멍… 🌙', '잘 자요 내일 또 놀자 💤'] },
      { img: '../assets/char-raccoon.png', lines: ['너굴! 동글동글 응원해! 🦝', '꼬리 살랑~ 완전 잘한다! ✨', '말랑 볼 톡톡! 화이팅 💖'], night: ['너굴… 졸려도 지켜볼게 💤', '포근한 밤 되세요 🌙'] },
    ];
    let petIdx = Math.floor(Math.random() * pets.length);
    const wrap = document.createElement('div');
    wrap.id = 'arc-pet-wrap';
    wrap.innerHTML = `<div id="arc-pet-bub"></div><button id="arc-pet-btn" type="button" title="응원 친구 쓰담쓰담"><img id="arc-pet-img" src="${Arcade.charImg(pets[petIdx].img)}" alt="응원 친구">${isNightHour() ? '<span id="arc-pet-zzz">💤</span>' : ''}</button>`;
    document.body.appendChild(wrap);
    wrap.dataset.baseImg = pets[petIdx].img;
    syncPetVisibility();
    const btn = document.getElementById('arc-pet-btn');
    btn.addEventListener('click', () => {
      const p = pets[petIdx];
      btn.classList.remove('squish', 'jump');
      void btn.offsetWidth;
      btn.classList.add('squish');
      const r = btn.getBoundingClientRect();
      const night = isNightHour();
      Arcade.spawnCuteParticles(r.left + r.width / 2, r.top + 8, night ? ['🌙', '✨', '💤', '💖'] : ['💖', '✨', '🌸', '🎵']);
      Arcade.cuteSfx(night ? 'sleepy' : 'boop');
      const pool = night ? [...p.night, ...p.lines] : p.lines;
      showPetBubble(pool[Math.floor(Math.random() * pool.length)]);
    });
  }

  // 전 13개 게임 공통 UI 5개국어 자동 동기화
  const UI_I18N = {
    en: { home: '← Games', soundOn: '🔊 Sound', soundOff: '🔇 Sound', newG: 'New Game' },
    ja: { home: '← ゲーム一覧', soundOn: '🔊 音あり', soundOff: '🔇 音なし', newG: '新しく遊ぶ' },
    zh: { home: '← 遊戲列表', soundOn: '🔊 音效', soundOff: '🔇 靜音', newG: '新遊戲' },
    es: { home: '← Juegos', soundOn: '🔊 Sonido', soundOff: '🔇 Silencio', newG: 'Nuevo' },
  };
  function syncCommonGameUI() {
    mountCheerPet();
    syncPetVisibility();
    syncStagePill();
    const pw = document.getElementById('arc-pet-wrap'), pi = document.getElementById('arc-pet-img');
    if (pw && pi && pw.dataset.baseImg) pi.src = Arcade.charImg(pw.dataset.baseImg);
    const lang = Arcade.getLang(), T = UI_I18N[lang];
    if (!T) return;
    const hm = document.querySelector('a.home'); if (hm) hm.textContent = T.home;
    const sb = document.getElementById('sound-btn');
    if (sb) sb.textContent = sb.textContent.includes('🔇') ? T.soundOff : T.soundOn;
    const nb = document.getElementById('new-btn'); if (nb && !nb.dataset.keep) nb.textContent = T.newG;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncCommonGameUI);
  else syncCommonGameUI();
  window.addEventListener('arcade:update', syncCommonGameUI);
})();
