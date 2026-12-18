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
  };
  const PROG_ACHS = [
    { id: 'plays',   icon: '🎮', name: '꾸준한 플레이어',   unit: '판',   tiers: [10, 100, 1000, 10000, 100000],          rewards: [50, 250, 1200, 6000, 30000] },
    { id: 'coins',   icon: '💰', name: '누적 별빛 코인',     unit: '코인', tiers: [5000, 50000, 500000, 5000000, 50000000], rewards: [200, 1000, 5000, 25000, 100000] },
    { id: 'rpsWins', icon: '✌️', name: '가위바위보 마스터',  unit: '승',   tiers: [10, 100, 1000, 10000, 100000],          rewards: [80, 400, 2000, 10000, 50000] },
    { id: 'highMult',icon: '💎', name: '행운의 잭팟(7배+)',  unit: '회',   tiers: [10, 100, 1000, 10000, 100000],          rewards: [120, 600, 3000, 15000, 75000] },
    { id: 'totalSc', icon: '🏆', name: '누적 아케이드 점수', unit: '점',   tiers: [10000, 100000, 1000000, 10000000, 100000000], rewards: [150, 750, 3500, 18000, 90000] },
  ];
  const todayStr = () => new Date().toISOString().slice(0, 10);
  const SUPPORTER_TIERS = [
    { lv: 1, price: "₩5,000",   icon: "☕", name: "광고 제거 & 커피 한 잔",   coins: 3000,   rpsBonus: 1, perk: "광고 영구 제거(예정) · 매 판 ✌️슬롯 +1 · 하루 슬롯 +1회" },
    { lv: 2, price: "₩10,000",  icon: "🍰", name: "개발자 야식 & 부적 팩",   coins: 8000,   rpsBonus: 2, perk: "🍀 럭키부적 자동장착 · 하루 슬롯 +2회(총 7회)" },
    { lv: 3, price: "₩30,000",  icon: "⌨️", name: "장비 업그레이드 팩",      coins: 28000,  rpsBonus: 4, perk: "하루 슬롯 +4회(총 9회) · 코인 +28,000" },
    { lv: 4, price: "₩50,000",  icon: "🚀", name: "서버비 든든 지원 팩",     coins: 55000,  rpsBonus: 6, perk: "하루 슬롯 +6회(총 11회) · 코인 +55,000" },
    { lv: 5, price: "₩100,000", icon: "👑", name: "명예의 전당 VIP 팩",      coins: 130000, rpsBonus: 10, perk: "하루 슬롯 15회 · VIP 👑배지 · 코인 +130,000" },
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

  // 가벼운 Web Audio 루프 BGM
  const BGM = {
    on: get(K.bgm, false),
    timer: null, ctx: null, step: 0,
    notes: [523, 659, 784, 659, 880, 784, 659, 587, 523, 587, 659, 784, 659, 587, 523, 392],
    toggle() {
      this.on = !this.on; set(K.bgm, this.on);
      if (this.on) this.start(); else this.stop();
      return this.on;
    },
    start() {
      if (!this.on || this.timer) return;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      if (!this.ctx) this.ctx = new AC();
      this.timer = setInterval(() => {
        if (!this.on || document.hidden) return;
        if (this.ctx.state === 'suspended') this.ctx.resume();
        const f = this.notes[this.step++ % this.notes.length];
        const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.022, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + 0.26);
      }, 280);
    },
    stop() { if (this.timer) { clearInterval(this.timer); this.timer = null; } },
  };
  if (BGM.on) window.addEventListener('pointerdown', () => BGM.start(), { once: true });

  const Arcade = {
    ACHS,
    PROG_ACHS,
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
        while (lv < def.tiers.length && st[key] >= def.tiers[lv]) {
          const rwd = def.rewards[lv];
          lv++;
          prog[key] = lv;
          set(K.progAch, prog);
          this.addCoins(rwd, true);
          toast(def.icon, `${def.name} Lv.${lv} 달성!`, `${def.tiers[lv - 1].toLocaleString()}${def.unit} 돌파 (+${rwd.toLocaleString()} 코인)`);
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
    getMaxRpsDaily() {
      const lv = this.getSupTier(), T = SUPPORTER_TIERS.find(t => t.lv === lv);
      return 5 + (T ? T.rpsBonus : 0);
    },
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

      // 2~10배 동등 확률 보석 잭팟!
      const mult = this.rollMultiplier();
      const gained = Math.max(2, baseCoins) * mult;
      this.addCoins(gained);
      this.addStat('plays', 1);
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
      return { mult, gained };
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
          <p>오늘 남은 횟수: <b style="color:#ffe08a">${left} / ${this.getMaxRpsDaily()}회</b><br>이기면 <b>2~10배 보석</b>과 <b>랜덤 아이템</b> 지급! (비기면 재도전)</p>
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
            this.addCoins(10);
            res.style.color = '#ffb3d1';
            res.innerHTML = `상대: ${icons[cpu]} — 앗, 졌어요! 😅<br>위로 보너스 코인 +10 지급!`;
            if (onLose) onLose();
          }
        });
      });
      document.getElementById('arc-rps-close').addEventListener('click', () => {
        modal.remove();
        if (onClose) onClose();
      });
    },
    openShop(onClose) {
      if (document.getElementById('arc-rps-modal')) return;
      const curLv = this.getSupTier(), chm = this.hasCharm(), coins = this.getCoins();
      const modal = document.createElement('div');
      modal.id = 'arc-rps-modal';
      const tierHtml = SUPPORTER_TIERS.map(t => `
        <button class="shop-tier" data-lv="${t.lv}" style="background:${curLv >= t.lv ? 'rgba(141,240,212,.12)' : 'linear-gradient(90deg,rgba(255,224,138,.16),rgba(255,179,209,.16))'};border:1px solid ${curLv >= t.lv ? '#8df0d4' : '#ffe08a'};border-radius:10px;padding:8px 10px;color:#fff;cursor:pointer;font-family:inherit;text-align:left">
          <div style="display:flex;justify-content:space-between;font-weight:800;font-size:12.5px;color:#ffe08a">
            <span>${t.icon} ${t.name}</span><span>${t.price}</span>
          </div>
          <div style="font-size:11px;color:#d6d3ee;margin-top:2px">${t.perk} · 코인 +${t.coins.toLocaleString()}</div>
          <div style="font-size:10.5px;color:#8df0d4;margin-top:2px">${curLv >= t.lv ? '✓ 보유 완료' : '▶ 무료 테스트 체험하기'}</div>
        </button>`).join('');
      modal.innerHTML = `
        <div id="arc-rps-box" style="max-width:400px;max-height:85vh;overflow-y:auto">
          <h3>☕ 개발자 개발비 응원 상점</h3>
          <p>₩5,000(광고 제거)부터 ₩100,000까지! 인디 개발자를 응원해 주세요.<br>보유 코인: <b style="color:#ffe08a">${coins.toLocaleString()}개</b></p>
          <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px">
            ${tierHtml}
            <button id="shop-charm" style="background:#262b5c;border:1px solid #484f91;border-radius:10px;padding:8px 10px;color:#fff;cursor:pointer;font-family:inherit;text-align:left">
              <div style="font-weight:800;font-size:12.5px">🍀 럭키 슬롯 부적 (💎 300 코인)</div>
              <div style="font-size:11px;color:#d6d3ee;margin-top:2px">가위바위보 슬롯 승리 시 보너스 코인 +50 영구 추가</div>
              <div style="font-size:10.5px;color:#8df0d4;margin-top:2px">${chm ? '✓ 보유 중' : '▶ 코인으로 구매하기'}</div>
            </button>
          </div>
          <button id="arc-rps-close">닫기</button>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelectorAll('.shop-tier').forEach(btn => {
        btn.addEventListener('click', () => {
          const lv = +btn.dataset.lv, T = SUPPORTER_TIERS.find(t => t.lv === lv);
          if (!T || this.getSupTier() >= lv) return;
          set(K.supporter, true); set(K.supTier, lv);
          if (lv >= 2) set(K.charm, true);
          this.addCoins(T.coins); this.unlockAch('supporter');
          toast(T.icon, `${T.name} 감사해요!`, `별빛 코인 +${T.coins.toLocaleString()} & 혜택 즉시 적용!`);
          modal.remove(); if (onClose) onClose();
        });
      });
      document.getElementById('shop-charm').addEventListener('click', () => {
        if (this.hasCharm()) return;
        if (this.getCoins() < 300) { toast('💎', '코인이 부족해요', '300 코인이 필요합니다! 게임을 플레이해 보세요.'); return; }
        this.addCoins(-300); set(K.charm, true);
        toast('🍀', '럭키 부적 장착!', '이제 가위바위보 승리 시 코인 +50 추가!');
        modal.remove(); if (onClose) onClose();
      });
      document.getElementById('arc-rps-close').addEventListener('click', () => { modal.remove(); if (onClose) onClose(); });
    },
    bgm: BGM,
  };
  window.Arcade = Arcade;
})();
