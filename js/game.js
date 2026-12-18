// Snowman Smash v3 — Destructible Ragdoll Sandbox + 60s Arcade Boss Rush + Pinball Props + Fever Mode
(function () {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const IS_ZH = (document.documentElement.lang || '').toLowerCase().startsWith('zh');

  const I18N = Object.assign({
    goalLabel: 'Daily Workshop Goal: Land {goal} hits today',
    goalDone: 'Completed!',
    hintStart: 'Drag & fling into bumpers, or hold Snowball / pick a weapon below!',
    soundOn: '🔊 Sound',
    soundOff: '🔇 Muted',
    freshBuilt: 'Fresh snowman dropped in!',
    copied: 'Score copied! Paste it to challenge friends.',
    posterSaved: 'Score poster saved! Share it on Reddit or X.',
    unlockedWeapon: 'Unlocked {icon} {name}!',
    needMoreHits: 'Need {n} more hits to unlock {name}!',
    achUnlocked: 'Achievement Unlocked: {title}!'
  }, window.GAME_I18N || {});

  const UI_TXT = IS_ZH ? {
    modeLabel: '模式',
    sandbox: '☃️ 自由沙盒',
    arcade: '⏱️ 60秒街机',
    propsLabel: '场景机关',
    trampoline: '🦘 蹦床',
    bumper: '🔔 弹珠柱',
    tnt: '🧨 炸药盒',
    pinata: '🎈 彩蛋气球',
    chaosAll: '🎪 全开狂欢',
    arcadeStart: '⏱️ 60秒街机开始！全 12 种武器已临时解锁，打碎雪人可续时 +3秒！',
    sandboxStart: '☃️ 已切换回自由沙盒模式！',
    feverOn: '🔥 FEVER 暴走！8秒双倍分数 + 武器强化！',
    smashed: '💥 粉碎！',
    bossSmashed: '👑 BOSS 粉碎！',
    armorBreak: '🛡️ 破甲！',
    pinataPop: '🎈 彩蛋爆奖！',
    timeUp: '⏱️ 时间到！街机挑战结束',
    arcadeSub: '本局战绩结算（历史最高：{best} 分）',
    statScore: '街机总分',
    statSmashed: '击碎雪人',
    statWave: '最高波次',
    statCombo: '最高连击',
    btnReplay: '🔥 再来一局',
    btnBackSandbox: '☃️ 回沙盒',
    btnCopyRun: '📋 复制战绩',
    varClassic: '经典雪人',
    varArmored: '❄️ 冰甲重装雪人',
    varGolden: '✨ 黄金土豪雪人 (3x分)',
    varBoss: '👑 巨型圣诞 BOSS',
    wavePrefix: '第 {w} 波',
    feverBar: 'FEVER 狂暴',
    feverActive: '🔥 FEVER 2X 暴走中'
  } : {
    modeLabel: 'Mode',
    sandbox: '☃️ Sandbox',
    arcade: '⏱️ 60s Arcade',
    propsLabel: 'Props',
    trampoline: '🦘 Trampolines',
    bumper: '🔔 Bumpers',
    tnt: '🧨 TNT Crates',
    pinata: '🎈 Piñata',
    chaosAll: '🎪 Full Chaos',
    arcadeStart: '⏱️ 60s Arcade Started! All 12 weapons unlocked — smash snowmen for +3s!',
    sandboxStart: '☃️ Switched to Free Sandbox Mode!',
    feverOn: '🔥 FEVER MODE! 2X Score + Supercharged Weapons for 8s!',
    smashed: '💥 SMASHED!',
    bossSmashed: '👑 BOSS SMASHED!',
    armorBreak: '🛡️ ARMOR BREAK!',
    pinataPop: '🎈 PIÑATA BONUS!',
    timeUp: '⏱️ Time Up! Arcade Run Complete',
    arcadeSub: 'Workshop Rush Summary (Best: {best} pts)',
    statScore: 'Arcade Score',
    statSmashed: 'Smashed',
    statWave: 'Wave Reached',
    statCombo: 'Max Combo',
    btnReplay: '🔥 Play Again',
    btnBackSandbox: '☃️ Sandbox',
    btnCopyRun: '📋 Copy Score',
    varClassic: 'Snowman',
    varArmored: '❄️ Armored Ice Snowman',
    varGolden: '✨ Golden Piñata (3x Pts)',
    varBoss: '👑 MEGA SANTA BOSS',
    wavePrefix: 'WAVE {w}',
    feverBar: 'FEVER',
    feverActive: '🔥 FEVER 2X ACTIVE'
  };

  // UI Elements
  const elHits = document.getElementById('statHits');
  const elScore = document.getElementById('statScore');
  const elBestCombo = document.getElementById('statBestCombo');
  const elComboBanner = document.getElementById('comboBanner');
  const elComboNum = document.getElementById('comboNum');
  const elToast = document.getElementById('toast');
  const elWeaponDock = document.getElementById('weaponDock');
  const elChallengeText = document.getElementById('challengeText');
  const elChallengeProg = document.getElementById('challengeProgress');
  const elAchStrip = document.getElementById('achievementsStrip');
  const elSkinGroup = document.getElementById('skinGroup');
  const btnMute = document.getElementById('btnMute');
  const btnReset = document.getElementById('btnReset');
  const btnFullscreen = document.getElementById('btnFullscreen');
  const btnShare = document.getElementById('btnShare');
  const btnPoster = document.getElementById('btnPoster');
  const stageWrap = canvas.parentElement;

  // 12 Holiday Weapons — snappier unlock curve in Sandbox, all unlocked in 60s Arcade!
  const WEAPONS = [
    { id: 'grab', icon: '🖐️', name: 'Grab & Fling', req: 0, desc: 'Drag and slam into walls & bumpers!' },
    { id: 'snowball', icon: '❄️', name: 'Snowball', req: 0, desc: 'Hold for rapid-fire icy snowballs.' },
    { id: 'bat', icon: '🍬', name: 'Candy Bat', req: 0, desc: 'Heavy swing with big knockback & armor break.' },
    { id: 'bomb', icon: '💣', name: 'Ginger Bomb', req: 0, desc: 'Explosive gingerbread charge.' },
    { id: 'icicle', icon: '🧊', name: 'Icicle Rain', req: 15, desc: 'Drops 5 sharp icicles from above.' },
    { id: 'hammer', icon: '🔔', name: 'Bell Hammer', req: 30, desc: 'Instant jingle shockwave.' },
    { id: 'blower', icon: '💨', name: 'Snowblower', req: 50, desc: 'Hold for turbo wind stream.' },
    { id: 'gift', icon: '🎁', name: 'Gift Cluster', req: 75, desc: 'Splits into 4 mini present bombs!' },
    { id: 'freeze', icon: '🥶', name: 'Freeze Ray', req: 100, desc: 'Freezes snowman for 2x shatter crits!' },
    { id: 'laser', icon: '⭐', name: 'Star Laser', req: 130, desc: 'Christmas tree-top orbital beam!' },
    { id: 'rocket', icon: '🎆', name: 'Firework', req: 165, desc: 'Homing New Year rocket.' },
    { id: 'blackhole', icon: '🌀', name: 'Black Hole', req: 200, desc: 'Vortex ornament that launches!' }
  ];

  const SKINS = [
    { id: 'classic', label: '☃️ Classic' },
    { id: 'santa', label: '🎅 Santa' },
    { id: 'cyber', label: '🤖 Cyber Ice' }
  ];

  const ACHIEVEMENTS = [
    { id: 'first_blood', icon: '❄️', title: 'First Melt', check: () => totalHits >= 1 },
    { id: 'first_smash', icon: '💥', title: 'Snowman Smasher', check: () => totalSmashed >= 1 },
    { id: 'combo_10', icon: '🔥', title: '10x Holiday Combo', check: () => bestCombo >= 10 },
    { id: 'combo_25', icon: '⚡', title: '25x Workshop Chaos', check: () => bestCombo >= 25 },
    { id: 'shatter', icon: '💎', title: 'Ice Shatterer', check: () => shatterCount >= 1 },
    { id: 'daily_done', icon: '🎯', title: 'Daily Goal Champ', check: () => dailyHits >= dailyGoal },
    { id: 'score_5k', icon: '🏆', title: '5,000+ Score', check: () => score >= 5000 },
    { id: 'all_weapons', icon: '🎄', title: 'Full Arsenal (12/12)', check: () => unlockedSet.size >= WEAPONS.length }
  ];

  const QUIPS = [
    'Not the carrot nose!',
    'Santa is watching you!',
    'I literally just got built!',
    'Coal in your stocking!',
    'My top hat!!',
    'Too cold for this!',
    'Is it January yet?!',
    'Ouch! Right in the buttons!',
    'Freeze? I AM snow!',
    'Okay, that combo was clean.',
    'Wait—is that a trampoline?!',
    'Stop bouncing me!!'
  ];

  if (IS_ZH) {
    const W_ZH = {
      grab: ['抓起猛甩', '拖拽雪人狠狠砸墙和弹珠柱！'],
      snowball: ['雪球连发', '按住即可高速连射冰凉雪球。'],
      bat: ['糖果球棒', '重挥击飞，超高击退+破甲。'],
      bomb: ['姜饼炸弹', '高爆姜饼定时炸药。'],
      icicle: ['冰锥暴雨', '召唤 5 根尖锐冰锥落下。'],
      hammer: ['铃铛大锤', '瞬间释放叮当冲击波。'],
      blower: ['涡轮吹雪机', '按住持续喷射强力狂风。'],
      gift: ['礼物集束弹', '分裂成 4 颗迷你礼盒炸弹！'],
      freeze: ['冰冻射线', '冻结雪人触发 2 倍碎冰暴击！'],
      laser: ['星辰激光', '圣诞树顶轨道光束轰击！'],
      rocket: ['新年烟花弹', '自动追踪雪人的新年火箭。'],
      blackhole: ['黑洞挂饰', '强力引力漩涡卷飞全场！']
    };
    WEAPONS.forEach((w) => { if (W_ZH[w.id]) { w.name = W_ZH[w.id][0]; w.desc = W_ZH[w.id][1]; } });
    const S_ZH = { classic: '☃️ 经典雪人', santa: '🎅 圣诞老人', cyber: '🤖 赛博冰甲' };
    SKINS.forEach((s) => { if (S_ZH[s.id]) s.label = S_ZH[s.id]; });
    const A_ZH = {
      first_blood: '初次融化',
      first_smash: '彻底打碎！',
      combo_10: '10 倍节日连击',
      combo_25: '25 倍工坊大乱斗',
      shatter: '碎冰大师',
      daily_done: '每日目标达人',
      score_5k: '突破 5,000 分',
      all_weapons: '全武器收藏 (12/12)'
    };
    ACHIEVEMENTS.forEach((a) => { if (A_ZH[a.id]) a.title = A_ZH[a.id]; });
    QUIPS.splice(0, QUIPS.length,
      '别砸我胡萝卜鼻子！',
      '圣诞老人在看着你呢！',
      '我才刚堆好啊喂！',
      '袜子里塞满煤炭警告！',
      '我的高礼帽飞啦！！',
      '这也太冷了吧！',
      '一月份还没到吗？！',
      '哎哟！正中纽扣！',
      '想冻住我？我本来就是雪！',
      '行吧，这波连击确实帅。',
      '救命！这蹦床太弹了！',
      '别把我往炸药盒里甩啊！'
    );
  }

  // Safe storage wrapper
  const SafeStore = {
    get(key, fallback = null) {
      try { const v = window.localStorage.getItem(key); return v === null ? fallback : v; } catch (_) { return fallback; }
    },
    set(key, val) {
      try { window.localStorage.setItem(key, String(val)); } catch (_) {}
    },
    getInt(key, fallback = 0) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw === null) return fallback;
        const n = parseInt(raw, 10);
        return Number.isFinite(n) && n >= 0 ? n : fallback;
      } catch (_) { return fallback; }
    },
    getStringArray(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : fallback;
      } catch (_) { return fallback; }
    }
  };

  // Persistent state
  let totalHits = SafeStore.getInt('snowman_hits', 0);
  let totalSmashed = SafeStore.getInt('snowman_smashed', 0);
  let score = SafeStore.getInt('snowman_score', 0);
  let bestCombo = SafeStore.getInt('snowman_best_combo', 0);
  let arcadeBest = SafeStore.getInt('snowman_arcade_best', 0);
  let shatterCount = SafeStore.getInt('snowman_shatters', 0);
  let vortexCount = SafeStore.getInt('snowman_vortex', 0);
  let unlockedSet = new Set(SafeStore.getStringArray('snowman_unlocked', ['grab', 'snowball', 'bat', 'bomb']));
  ['grab', 'snowball', 'bat', 'bomb'].forEach((id) => unlockedSet.add(id));
  let achSet = new Set(SafeStore.getStringArray('snowman_ach', []));
  const rawSavedSkin = SafeStore.get('snowman_skin', 'classic');
  let currentSkin = SKINS.some((s) => s.id === rawSavedSkin) ? rawSavedSkin : 'classic';
  let currentWeapon = 'grab';

  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyGoal = 100;
  let dailyHits = SafeStore.getInt('snowman_daily_' + todayKey, 0);

  // Viral Friend Challenge Loop
  const urlParams = new URLSearchParams(window.location.search);
  const challengerName = (urlParams.get('from') || '').replace(/[<>]/g, '').slice(0, 20);
  const challengeTarget = parseInt(urlParams.get('target') || '0', 10);
  let challengeBeaten = false;
  if (challengerName && challengeTarget > 0) {
    setTimeout(() => {
      showToast(`🎯 ${challengerName} challenged you to beat ${challengeTarget.toLocaleString()} pts!`);
    }, 600);
  }

  // Runtime state
  let W = 960;
  let H = 540;
  let frameTick = 0;
  let combo = 0;
  let comboTimer = 0;
  let trauma = 0;
  let hitStop = 0;
  let flashAlpha = 0;
  let flashColor = '#ffffff';
  let freezeTimer = 0;
  let quipText = '';
  let quipTimer = 0;
  let toastTimer = 0;

  // Fever system
  let fever = 0; // 0..100
  let feverTimer = 0; // frames (>0 means active)

  // Mode & Arcade state
  let gameMode = 'sandbox'; // 'sandbox' | 'arcade'
  let arcadeTime = 60;
  let arcadeLastSec = 60;
  let arcadeScore = 0;
  let arcadeSmashed = 0;
  let arcadeWave = 1;
  let arcadeBestCombo = 0;
  let arcadeEnded = false;

  // Snowman state
  let waveCount = 1;
  let snowmanVariant = 'classic'; // 'classic' | 'armored' | 'golden' | 'boss'
  let snowmanHP = 120;
  let snowmanMaxHP = 120;
  let snowmanSmashed = false;
  let respawnTimer = 0;
  let hatDetached = false;
  let armsDetached = false;

  // Arena Interactive Props (enabled by default: trampolines, bumpers, pinata so first 5s are lively!)
  const propsEnabled = {
    trampoline: true,
    bumper: true,
    tnt: false,
    pinata: true
  };
  let bumpers = [];
  let tntCrates = [];
  let pinata = null;
  let pinataRespawn = 0;

  let pointer = { x: W / 2, y: H / 2, down: false, prevX: W / 2, prevY: H / 2, vx: 0, vy: 0 };
  let grabbedNode = null;
  let holdTick = 0;

  let nodes = [];
  let sticks = [];
  let debris = [];
  let projectiles = [];
  let particles = [];
  let floaters = [];
  let shockwaves = [];
  let slashes = [];
  let splats = [];
  let blackHoles = [];
  let lasers = [];
  let bgSnow = [];

  // Inject v3 Mode & Props Bar + Arcade Summary Overlay (works across all 6 localized HTML pages!)
  let elModePropBar = null;
  let elArcadeOverlay = null;
  function mountDynamicUI() {
    if (elWeaponDock && !document.getElementById('modePropBar')) {
      elModePropBar = document.createElement('div');
      elModePropBar.id = 'modePropBar';
      elModePropBar.className = 'mode-prop-bar';
      elWeaponDock.parentElement.insertBefore(elModePropBar, elWeaponDock);
    }
    if (stageWrap && !document.getElementById('arcadeOverlay')) {
      elArcadeOverlay = document.createElement('div');
      elArcadeOverlay.id = 'arcadeOverlay';
      elArcadeOverlay.className = 'arcade-overlay';
      stageWrap.appendChild(elArcadeOverlay);
    }
    renderModePropBar();
  }

  function renderModePropBar() {
    if (!elModePropBar) return;
    const allPropsOn = propsEnabled.trampoline && propsEnabled.bumper && propsEnabled.tnt && propsEnabled.pinata;
    elModePropBar.innerHTML = `
      <div class="mode-group">
        <span class="bar-label">${UI_TXT.modeLabel}:</span>
        <button type="button" class="mode-btn ${gameMode === 'sandbox' ? 'active' : ''}" data-mode="sandbox">${UI_TXT.sandbox}</button>
        <button type="button" class="mode-btn arcade ${gameMode === 'arcade' ? 'active' : ''}" data-mode="arcade">${UI_TXT.arcade}</button>
      </div>
      <div class="prop-group">
        <span class="bar-label">${UI_TXT.propsLabel}:</span>
        <button type="button" class="prop-btn ${propsEnabled.trampoline ? 'active' : ''}" data-prop="trampoline">${UI_TXT.trampoline}</button>
        <button type="button" class="prop-btn ${propsEnabled.bumper ? 'active' : ''}" data-prop="bumper">${UI_TXT.bumper}</button>
        <button type="button" class="prop-btn ${propsEnabled.tnt ? 'active' : ''}" data-prop="tnt">${UI_TXT.tnt}</button>
        <button type="button" class="prop-btn ${propsEnabled.pinata ? 'active' : ''}" data-prop="pinata">${UI_TXT.pinata}</button>
        <button type="button" class="prop-btn chaos ${allPropsOn ? 'active' : ''}" data-prop="chaos">${UI_TXT.chaosAll}</button>
      </div>
    `;
    elModePropBar.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.getAttribute('data-mode');
        if (m === 'arcade') startArcadeMode();
        else switchToSandbox();
      });
    });
    elModePropBar.querySelectorAll('[data-prop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-prop');
        if (p === 'chaos') {
          const next = !(propsEnabled.trampoline && propsEnabled.bumper && propsEnabled.tnt && propsEnabled.pinata);
          propsEnabled.trampoline = next;
          propsEnabled.bumper = next;
          propsEnabled.tnt = next;
          propsEnabled.pinata = next;
        } else {
          propsEnabled[p] = !propsEnabled[p];
        }
        rebuildProps();
        renderModePropBar();
        window.SoundFX.hit(0.6);
      });
    });
  }

  function rebuildProps() {
    trampolines = getTrampolines();
    bumpers = propsEnabled.bumper ? [
      { x: W * 0.19, y: H * 0.42, r: 23, pulse: 0, cd: 0, color: '#f43f5e' },
      { x: W * 0.81, y: H * 0.42, r: 23, pulse: 0, cd: 0, color: '#38bdf8' }
    ] : [];

    tntCrates = propsEnabled.tnt ? [
      { x: W * 0.14, y: H - 44, r: 20, alive: true, respawn: 0 },
      { x: W * 0.86, y: H - 44, r: 20, alive: true, respawn: 0 }
    ] : [];

    if (propsEnabled.pinata) {
      if (!pinata) spawnPinata();
    } else {
      pinata = null;
    }
  }

  function spawnPinata() {
    pinata = {
      x: Math.random() < 0.5 ? 60 : W - 60,
      y: Math.max(78, H * 0.19),
      vx: Math.random() < 0.5 ? 2.1 : -2.1,
      r: 22,
      bob: Math.random() * Math.PI * 2
    };
  }

  function getTrampolines() {
    if (!propsEnabled.trampoline) return [];
    const tw = Math.min(130, W * 0.16);
    return [
      { x: W * 0.24 - tw / 2, y: H - 30, w: tw, h: 12, bounceAnim: 0 },
      { x: W * 0.76 - tw / 2, y: H - 30, w: tw, h: 12, bounceAnim: 0 }
    ];
  }
  let trampolines = [];

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(320, Math.floor(rect.width));
    H = Math.max(280, Math.floor(rect.height));
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (bgSnow.length === 0) initBgSnow();
    trampolines = getTrampolines();
    rebuildProps();
    if (nodes.length === 0) spawnSnowman(false);
  }

  function initBgSnow() {
    bgSnow = [];
    for (let i = 0; i < 70; i++) {
      bgSnow.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1 + Math.random() * 2.5,
        vy: 0.4 + Math.random() * 0.9,
        vx: -0.3 + Math.random() * 0.6
      });
    }
  }

  function pickVariant(wave) {
    if (wave % 4 === 0) return 'boss';
    if (wave % 4 === 3) return 'golden';
    if (wave % 4 === 2) return 'armored';
    return 'classic';
  }

  function getVariantLabel(v) {
    if (v === 'boss') return UI_TXT.varBoss;
    if (v === 'golden') return UI_TXT.varGolden;
    if (v === 'armored') return UI_TXT.varArmored;
    return UI_TXT.varClassic;
  }

  function spawnSnowman(dropFromTop = true) {
    const wv = gameMode === 'arcade' ? arcadeWave : waveCount;
    snowmanVariant = pickVariant(wv);
    const scale = snowmanVariant === 'boss' ? 1.28 : 1.0;
    const baseHpMap = { classic: 110, armored: 175, golden: 105, boss: 290 };
    snowmanMaxHP = Math.round(baseHpMap[snowmanVariant] * (1 + (wv - 1) * 0.08));
    snowmanHP = snowmanMaxHP;
    snowmanSmashed = false;
    respawnTimer = 0;
    hatDetached = false;
    armsDetached = false;
    grabbedNode = null;

    const cx = W * 0.5;
    const baseY = dropFromTop ? Math.max(130, H * 0.3) : H * 0.65;
    const rBase = Math.round(42 * scale);
    const rTorso = Math.round(32 * scale);
    const rHead = Math.round(23 * scale);
    const d1 = Math.round(62 * scale);
    const d2 = Math.round(50 * scale);
    const dArm = Math.round(54 * scale);
    const dHat = Math.round(30 * scale);

    const makeNode = (id, x, y, r, mass) => ({
      id, x, y, ox: x, oy: dropFromTop ? y - 6 : y, r, mass: mass * scale, flash: 0, sq: 0
    });

    nodes = [
      makeNode('base', cx, baseY, rBase, 2.2),
      makeNode('torso', cx, baseY - d1, rTorso, 1.5),
      makeNode('head', cx, baseY - d1 - d2, rHead, 1.0),
      makeNode('lhand', cx - dArm, baseY - d1 - 4, 8, 0.4),
      makeNode('rhand', cx + dArm, baseY - d1 - 4, 8, 0.4),
      makeNode('hat', cx, baseY - d1 - d2 - dHat, Math.round(12 * scale), 0.35)
    ];
    sticks = [
      { a: 0, b: 1, len: d1, stiff: 0.95, group: 'body' },
      { a: 1, b: 2, len: d2, stiff: 0.95, group: 'body' },
      { a: 0, b: 2, len: d1 + d2, stiff: 0.25, group: 'body' },
      { a: 1, b: 3, len: dArm, stiff: 0.85, group: 'arm' },
      { a: 1, b: 4, len: dArm, stiff: 0.85, group: 'arm' },
      { a: 2, b: 5, len: dHat, stiff: 0.65, group: 'hat' }
    ];
    freezeTimer = 0;
    if (dropFromTop) {
      addParticles(cx, baseY - 30, 14, snowmanVariant === 'golden' ? '#fde047' : '#f8fafc', 6, 4);
    }
  }

  function startArcadeMode() {
    gameMode = 'arcade';
    arcadeTime = 60.0;
    arcadeLastSec = 60;
    arcadeScore = 0;
    arcadeSmashed = 0;
    arcadeWave = 1;
    arcadeBestCombo = 0;
    arcadeEnded = false;
    combo = 0;
    comboTimer = 0;
    fever = 0;
    feverTimer = 0;
    projectiles = [];
    blackHoles = [];
    debris = [];
    splats = [];
    if (elArcadeOverlay) elArcadeOverlay.classList.remove('show');
    if (elComboBanner) elComboBanner.classList.remove('show', 'fever');
    trampolines = getTrampolines();
    rebuildProps();
    spawnSnowman(true);
    renderModePropBar();
    renderWeaponDock();
    updateUI();
    window.SoundFX.unlock();
    showToast(UI_TXT.arcadeStart);
  }

  function switchToSandbox() {
    gameMode = 'sandbox';
    arcadeEnded = false;
    if (elArcadeOverlay) elArcadeOverlay.classList.remove('show');
    if (currentWeapon && !unlockedSet.has(currentWeapon)) currentWeapon = 'grab';
    spawnSnowman(true);
    renderModePropBar();
    renderWeaponDock();
    updateUI();
    showToast(UI_TXT.sandboxStart);
  }

  function finishArcadeRun() {
    arcadeEnded = true;
    grabbedNode = null;
    pointer.down = false;
    if (arcadeScore > arcadeBest) {
      arcadeBest = arcadeScore;
      SafeStore.set('snowman_arcade_best', arcadeBest);
    }
    window.SoundFX.knockout(true);
    const grade = arcadeScore >= 25000 ? 'S' : arcadeScore >= 12000 ? 'A' : arcadeScore >= 5000 ? 'B' : 'C';
    if (elArcadeOverlay) {
      elArcadeOverlay.innerHTML = `
        <div class="arcade-card">
          <div class="arcade-grade">${grade}</div>
          <div class="arcade-title">${UI_TXT.timeUp}</div>
          <div class="arcade-sub">${UI_TXT.arcadeSub.replace('{best}', arcadeBest.toLocaleString())}</div>
          <div class="arcade-grid">
            <div class="arcade-stat"><div class="arcade-stat-label">${UI_TXT.statScore}</div><div class="arcade-stat-val gold">${arcadeScore.toLocaleString()}</div></div>
            <div class="arcade-stat"><div class="arcade-stat-label">${UI_TXT.statSmashed}</div><div class="arcade-stat-val mint">${arcadeSmashed}</div></div>
            <div class="arcade-stat"><div class="arcade-stat-label">${UI_TXT.statWave}</div><div class="arcade-stat-val ice">${arcadeWave}</div></div>
            <div class="arcade-stat"><div class="arcade-stat-label">${UI_TXT.statCombo}</div><div class="arcade-stat-val red">${arcadeBestCombo}x</div></div>
          </div>
          <div class="arcade-actions">
            <button type="button" class="btn btn-primary" id="btnArcadeReplay">${UI_TXT.btnReplay}</button>
            <button type="button" class="btn" id="btnArcadeCopy">${UI_TXT.btnCopyRun}</button>
            <button type="button" class="btn" id="btnArcadeSandbox">${UI_TXT.btnBackSandbox}</button>
          </div>
        </div>
      `;
      elArcadeOverlay.classList.add('show');
      const rBtn = document.getElementById('btnArcadeReplay');
      const cBtn = document.getElementById('btnArcadeCopy');
      const sBtn = document.getElementById('btnArcadeSandbox');
      if (rBtn) rBtn.addEventListener('click', startArcadeMode);
      if (sBtn) sBtn.addEventListener('click', switchToSandbox);
      if (cBtn) cBtn.addEventListener('click', () => {
        const url = window.location.origin + window.location.pathname;
        const msg = IS_ZH
          ? `☃️ 我在 Snowman Smash 60秒街机模式打出了 ${arcadeScore.toLocaleString()} 分（评级 ${grade} · 击碎 ${arcadeSmashed} 只雪人 · ${arcadeBestCombo}x 连击）！敢来挑战吗？ ${url}`
          : `☃️ I scored ${arcadeScore.toLocaleString()} pts (Grade ${grade} • ${arcadeSmashed} Smashed • ${arcadeBestCombo}x Combo) in Snowman Smash 60s Arcade! Beat me: ${url}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(msg).then(() => showToast(I18N.copied)).catch(() => showToast(msg));
        } else showToast(msg);
      });
    }
  }

  function showToast(msg) {
    if (!elToast) return;
    elToast.textContent = msg;
    elToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elToast.classList.remove('show'), 2600);
  }

  function saveState() {
    SafeStore.set('snowman_hits', totalHits);
    SafeStore.set('snowman_smashed', totalSmashed);
    SafeStore.set('snowman_score', score);
    SafeStore.set('snowman_best_combo', bestCombo);
    SafeStore.set('snowman_arcade_best', arcadeBest);
    SafeStore.set('snowman_shatters', shatterCount);
    SafeStore.set('snowman_vortex', vortexCount);
    SafeStore.set('snowman_unlocked', JSON.stringify(Array.from(unlockedSet)));
    SafeStore.set('snowman_ach', JSON.stringify(Array.from(achSet)));
    SafeStore.set('snowman_skin', currentSkin);
    SafeStore.set('snowman_daily_' + todayKey, dailyHits);
  }

  function updateUI() {
    if (elHits) elHits.textContent = totalHits.toLocaleString();
    if (elScore) elScore.textContent = (gameMode === 'arcade' ? arcadeScore : score).toLocaleString();
    if (elBestCombo) elBestCombo.textContent = (gameMode === 'arcade' ? arcadeBestCombo : bestCombo) + 'x';
    if (elChallengeText && elChallengeProg) {
      if (challengerName && challengeTarget > 0) {
        elChallengeText.textContent = `🏆 Friend Challenge from ${challengerName}: Beat ${challengeTarget.toLocaleString()} pts!`;
        if (score > challengeTarget) {
          elChallengeProg.textContent = `BEATEN! (${score.toLocaleString()} pts) — Click Share to send back!`;
          if (!challengeBeaten) {
            challengeBeaten = true;
            window.SoundFX.unlock();
            showToast(`🎉 You beat ${challengerName}'s score! Click Share to send your revenge link!`);
          }
        } else {
          elChallengeProg.textContent = `${score.toLocaleString()} / ${challengeTarget.toLocaleString()} pts`;
        }
      } else {
        elChallengeText.textContent = I18N.goalLabel.replace('{goal}', dailyGoal);
        const pct = Math.min(100, Math.round((dailyHits / dailyGoal) * 100));
        elChallengeProg.textContent = dailyHits >= dailyGoal ? `${I18N.goalDone} (${dailyHits}/${dailyGoal})` : `${dailyHits}/${dailyGoal} (${pct}%)`;
      }
    }
  }

  function renderSkins() {
    if (!elSkinGroup) return;
    elSkinGroup.innerHTML = '';
    SKINS.forEach(s => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'skin-pill' + (currentSkin === s.id ? ' active' : '');
      b.textContent = s.label;
      b.addEventListener('click', () => {
        currentSkin = s.id;
        saveState();
        renderSkins();
      });
      elSkinGroup.appendChild(b);
    });
  }

  function renderAchievements() {
    if (!elAchStrip) return;
    elAchStrip.innerHTML = '';
    ACHIEVEMENTS.forEach(a => {
      const done = achSet.has(a.id);
      const d = document.createElement('div');
      d.className = 'ach-badge' + (done ? ' unlocked' : '');
      d.innerHTML = `<span class="ach-icon">${a.icon}</span><span>${a.title}</span>`;
      elAchStrip.appendChild(d);
    });
  }

  function checkAchievements() {
    let changed = false;
    ACHIEVEMENTS.forEach(a => {
      if (!achSet.has(a.id) && a.check()) {
        achSet.add(a.id);
        changed = true;
        window.SoundFX.unlock();
        showToast(I18N.achUnlocked.replace('{title}', a.title));
      }
    });
    if (changed) renderAchievements();
  }

  function checkUnlocks() {
    let changed = false;
    WEAPONS.forEach(w => {
      if (!unlockedSet.has(w.id) && totalHits >= w.req) {
        unlockedSet.add(w.id);
        changed = true;
        window.SoundFX.unlock();
        showToast(I18N.unlockedWeapon.replace('{icon}', w.icon).replace('{name}', w.name));
      }
    });
    if (changed) renderWeaponDock();
  }

  function isWeaponUsable(w) {
    return gameMode === 'arcade' || unlockedSet.has(w.id) || totalHits >= w.req;
  }

  function renderWeaponDock() {
    if (!elWeaponDock) return;
    elWeaponDock.innerHTML = '';
    WEAPONS.forEach((w, idx) => {
      const unlocked = isWeaponUsable(w);
      if (totalHits >= w.req) unlockedSet.add(w.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'weapon-btn' + (currentWeapon === w.id ? ' active' : '') + (unlocked ? '' : ' locked');
      btn.title = unlocked ? `${w.desc} (Key ${idx < 9 ? idx + 1 : ''})` : `Unlock at ${w.req} hits`;
      btn.innerHTML = `
        <span class="weapon-icon">${w.icon}</span>
        <span class="weapon-name">${w.name}</span>
        ${unlocked ? '' : `<span class="weapon-req">🔒 ${w.req}</span>`}
      `;
      btn.addEventListener('click', () => {
        if (!unlocked) {
          showToast(I18N.needMoreHits.replace('{n}', w.req - totalHits).replace('{name}', w.name));
          return;
        }
        currentWeapon = w.id;
        grabbedNode = null;
        renderWeaponDock();
      });
      elWeaponDock.appendChild(btn);
    });
  }

  function addTrauma(amount) {
    trauma = Math.min(1, trauma + amount);
  }

  function addParticles(x, y, count, color, speed = 6, size = 4) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.9) * speed;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        r: size * (0.5 + Math.random() * 0.8),
        color,
        life: 1,
        decay: 0.02 + Math.random() * 0.025
      });
    }
    if (particles.length > 320) particles.splice(0, particles.length - 320);
  }

  function addFloater(x, y, text, color = '#fbbf24', big = false) {
    floaters.push({ x, y, text, color, vy: big ? -1.3 : -1.8, life: 1, big });
  }

  function addSplat(x, y, color = 'rgba(241,245,249,0.75)') {
    splats.push({ x, y, r: 10 + Math.random() * 12, color, life: 1 });
    if (splats.length > 32) splats.shift();
  }

  function addFever(amount) {
    if (feverTimer > 0) return;
    fever = Math.min(100, fever + amount);
    if (fever >= 100) {
      fever = 100;
      feverTimer = 480; // 8 seconds at 60fps
      flashColor = '#fde047';
      flashAlpha = 0.28;
      addTrauma(0.5);
      window.SoundFX.fever();
      showToast(UI_TXT.feverOn);
      if (elComboBanner) elComboBanner.classList.add('fever');
    }
  }

  function smashSnowman() {
    if (snowmanSmashed) return;
    snowmanSmashed = true;
    respawnTimer = 66;
    grabbedNode = null;
    totalSmashed += 1;

    const isBoss = snowmanVariant === 'boss';
    const isGolden = snowmanVariant === 'golden';
    const bonus = isBoss ? 1500 : isGolden ? 900 : snowmanVariant === 'armored' ? 600 : 400;
    const finalBonus = bonus * (feverTimer > 0 ? 2 : 1);

    score += finalBonus;
    if (gameMode === 'arcade') {
      arcadeScore += finalBonus;
      arcadeSmashed += 1;
      arcadeWave += 1;
      const timeGain = isBoss ? 5 : 3;
      arcadeTime = Math.min(75, arcadeTime + timeGain);
      addFloater(W * 0.5, H * 0.34, `+${timeGain}s!`, '#34d399', true);
    } else {
      waveCount += 1;
    }

    const cx = nodes[1] ? nodes[1].x : W * 0.5;
    const cy = nodes[1] ? nodes[1].y : H * 0.5;

    // Explode snowman into tumbling debris chunks
    const snowCol = isGolden ? '#fde047' : (freezeTimer > 0 ? '#7dd3fc' : '#f8fafc');
    nodes.forEach((n, idx) => {
      if (idx <= 2) {
        for (let k = 0; k < 4; k++) {
          debris.push({
            x: n.x + (Math.random() - 0.5) * n.r,
            y: n.y + (Math.random() - 0.5) * n.r,
            vx: (Math.random() - 0.5) * 18,
            vy: -6 - Math.random() * 12,
            r: n.r * (0.35 + Math.random() * 0.32),
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.35,
            color: snowCol,
            shape: 'snow',
            life: 1
          });
        }
      }
    });
    // Flying carrot nose & scarf
    debris.push({ x: nodes[2].x, y: nodes[2].y, vx: (Math.random() - 0.5) * 16, vy: -12, r: 10, rot: 0, vrot: 0.4, color: '#f97316', shape: 'carrot', life: 1 });
    for (let c = 0; c < 3; c++) {
      debris.push({ x: nodes[1].x, y: nodes[1].y, vx: (Math.random() - 0.5) * 14, vy: -8 - Math.random() * 8, r: 5, rot: 0, vrot: 0.2, color: '#0f172a', shape: 'snow', life: 1 });
    }
    if (isGolden || isBoss) {
      addParticles(cx, cy, 40, '#fde047', 13, 5.5);
      addParticles(cx, cy, 24, '#f43f5e', 11, 4.5);
    } else {
      addParticles(cx, cy, 38, snowCol, 12, 5);
      addParticles(cx, cy, 20, '#38bdf8', 9, 4);
    }

    shockwaves.push({ x: cx, y: cy, r: 15, maxR: isBoss ? 280 : 210, color: isBoss ? '#fbbf24' : '#38bdf8', life: 1 });
    flashColor = isBoss ? '#fef08a' : '#ffffff';
    flashAlpha = isBoss ? 0.48 : 0.36;
    hitStop = isBoss ? 7 : 5;
    addTrauma(isBoss ? 0.95 : 0.72);
    window.SoundFX.knockout(isBoss);
    addFloater(cx, cy - 28, `${isBoss ? UI_TXT.bossSmashed : UI_TXT.smashed} +${finalBonus}`, isBoss ? '#fde047' : '#38bdf8', true);

    addFever(22);
    checkAchievements();
    updateUI();
    saveState();
  }

  function registerHit(x, y, baseDamage = 10, impulseX = 0, impulseY = 0, isCrit = false, heavy = false) {
    if (snowmanSmashed || arcadeEnded) return;

    const frozenBonus = freezeTimer > 0 ? 2 : 1;
    const feverBonus = feverTimer > 0 ? 2 : 1;
    const goldBonus = snowmanVariant === 'golden' ? 3 : 1;
    const armorBonus = (snowmanVariant === 'armored' && heavy) ? 1.45 : (snowmanVariant === 'armored' ? 0.85 : 1);

    if (frozenBonus > 1) {
      shatterCount += 1;
      window.SoundFX.shatter();
    }
    if (snowmanVariant === 'golden') {
      window.SoundFX.coin();
    }

    combo += 1;
    comboTimer = feverTimer > 0 ? 150 : 120;
    if (combo > bestCombo) bestCombo = combo;
    if (gameMode === 'arcade' && combo > arcadeBestCombo) arcadeBestCombo = combo;

    const mult = 1 + Math.floor(combo / 5) * 0.5;
    const dmg = Math.round(baseDamage * frozenBonus * (feverTimer > 0 ? 1.35 : 1) * (isCrit ? 1.4 : 1) * armorBonus);
    const pts = Math.round(baseDamage * mult * frozenBonus * feverBonus * goldBonus * (isCrit ? 1.5 : 1));

    totalHits += 1;
    dailyHits += 1;
    score += pts;
    if (gameMode === 'arcade') arcadeScore += pts;

    snowmanHP = Math.max(0, snowmanHP - dmg);
    addFever(isCrit ? 6.5 : 3.5);

    // Apply impulse, hit-flash & squash-stretch
    const impulseBoost = feverTimer > 0 ? 1.25 : 1;
    nodes.forEach(n => {
      const dx = n.x - x;
      const dy = n.y - y;
      const dist = Math.hypot(dx, dy) + 1;
      if (dist < 165) {
        const falloff = 1 - dist / 165;
        n.ox -= (impulseX * impulseBoost * falloff) / n.mass;
        n.oy -= (impulseY * impulseBoost * falloff) / n.mass;
        n.flash = 4;
        n.sq = Math.min(0.38, n.sq + 0.22 * falloff);
      }
    });

    // Progressive ragdoll part detachment!
    if (!hatDetached && (snowmanHP < snowmanMaxHP * 0.62 || Math.hypot(impulseX, impulseY) > 20)) {
      hatDetached = true;
      sticks = sticks.filter(s => s.group !== 'hat');
      nodes[5].oy += 10;
      nodes[5].ox -= (Math.random() - 0.5) * 14;
    }
    if (!armsDetached && snowmanHP < snowmanMaxHP * 0.28) {
      armsDetached = true;
      sticks = sticks.filter(s => s.group !== 'arm');
      nodes[3].ox += 9; nodes[3].oy += 6;
      nodes[4].ox -= 9; nodes[4].oy += 6;
    }

    if (frozenBonus > 1 && feverBonus > 1) {
      addParticles(x, y, 18, '#fde047', 10, 5);
      addParticles(x, y, 14, '#7dd3fc', 9, 4.5);
      addFloater(x, y - 18, `4X SHATTER +${pts}!`, '#fde047', true);
    } else if (frozenBonus > 1) {
      addParticles(x, y, 15, '#7dd3fc', 8.5, 5);
      addFloater(x, y - 16, `SHATTER +${pts}!`, '#38bdf8');
    } else if (snowmanVariant === 'armored' && heavy) {
      addParticles(x, y, 14, '#93c5fd', 8, 4.5);
      addFloater(x, y - 16, `${UI_TXT.armorBreak} +${pts}`, '#60a5fa');
    } else if (snowmanVariant === 'golden') {
      addParticles(x, y, 14, '#fde047', 7.5, 4);
      addFloater(x, y - 14, `✨ +${pts}`, '#fde047');
    } else {
      addParticles(x, y, 10, '#f8fafc', 6.5, 4);
      addFloater(x, y - 12, `+${pts}`, isCrit ? '#f43f5e' : '#fbbf24');
    }

    if (Math.random() < 0.22 && quipTimer <= 0) {
      quipText = QUIPS[Math.floor(Math.random() * QUIPS.length)];
      quipTimer = 100;
    }

    if (elComboBanner && elComboNum) {
      elComboNum.textContent = `${combo}x`;
      elComboBanner.classList.add('show');
    }

    if (snowmanHP <= 0) {
      smashSnowman();
    } else {
      checkUnlocks();
      checkAchievements();
      updateUI();
      saveState();
    }
  }

  function explodeAt(x, y, radius = 175, force = 26, color = '#fb923c', fromTnt = false) {
    const rad = feverTimer > 0 ? radius * 1.18 : radius;
    window.SoundFX.boom();
    addTrauma(0.45);
    hitStop = Math.max(hitStop, 3);
    shockwaves.push({ x, y, r: 10, maxR: rad, color, life: 1 });
    addParticles(x, y, 28, color, 10.5, 5);
    addParticles(x, y, 18, '#fef08a', 7.5, 3.5);

    // Chain-detonate nearby TNT crates!
    tntCrates.forEach(crate => {
      if (crate.alive && Math.hypot(crate.x - x, crate.y - y) < rad) {
        crate.alive = false;
        crate.respawn = 240;
        setTimeout(() => explodeAt(crate.x, crate.y, 195, 30, '#ef4444', true), 70);
      }
    });

    // Pop sky pinata if caught in blast
    if (pinata && Math.hypot(pinata.x - x, pinata.y - y) < rad + pinata.r) {
      popPinata();
    }

    let hitAny = false;
    nodes.forEach(n => {
      const dx = n.x - x;
      const dy = n.y - y;
      const dist = Math.hypot(dx, dy) + 0.01;
      if (dist < rad) {
        const push = ((1 - dist / rad) * force) / n.mass;
        n.ox -= (dx / dist) * push;
        n.oy -= (dy / dist) * push - 5.5;
        hitAny = true;
      }
    });
    if (hitAny && !snowmanSmashed) {
      registerHit(x, y, fromTnt ? 42 : 34, 0, -6, true, true);
    }
  }

  function popPinata() {
    if (!pinata) return;
    const px = pinata.x, py = pinata.y;
    pinata = null;
    pinataRespawn = 260;
    const pts = (feverTimer > 0 ? 600 : 300);
    score += pts;
    if (gameMode === 'arcade') arcadeScore += pts;
    addFever(32);
    window.SoundFX.coin();
    window.SoundFX.bell(1.25);
    addTrauma(0.28);
    shockwaves.push({ x: px, y: py, r: 8, maxR: 120, color: '#fde047', life: 1 });
    addParticles(px, py, 28, '#fde047', 10, 4.5);
    addParticles(px, py, 16, '#f43f5e', 9, 4);
    addFloater(px, py - 10, `${UI_TXT.pinataPop} +${pts}`, '#fde047', true);
    updateUI();
  }

  function fireSnowball(x, y) {
    const target = nodes[1] || { x: W / 2, y: H / 2 };
    const ang = Math.atan2(target.y - y, target.x - x);
    if (!snowmanSmashed && Math.hypot(target.x - x, target.y - y) < 88) {
      window.SoundFX.hit(1.0, combo);
      addTrauma(0.14);
      registerHit(x, y, 12, (target.x - x) * 0.28, -9);
    } else {
      const spd = feverTimer > 0 ? 22 : 18.5;
      projectiles.push({ type: 'snowball', x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: feverTimer > 0 ? 14 : 11, life: 90 });
      window.SoundFX.hit(0.45, combo);
    }
  }

  function useWeaponDown(x, y) {
    if (arcadeEnded) return;
    window.SoundFX.ensure();

    // Clicking directly on sky pinata pops it!
    if (pinata && currentWeapon !== 'grab' && Math.hypot(pinata.x - x, pinata.y - y) < pinata.r + 22) {
      popPinata();
    }

    if (currentWeapon === 'grab') {
      if (snowmanSmashed) return;
      let best = null;
      let bestD = 82;
      nodes.forEach(n => {
        const d = Math.hypot(n.x - x, n.y - y);
        if (d < bestD) { bestD = d; best = n; }
      });
      grabbedNode = best;
      if (grabbedNode) window.SoundFX.hit(0.65, combo);
      return;
    }

    if (currentWeapon === 'snowball') {
      fireSnowball(x, y);
      return;
    }

    if (currentWeapon === 'bat') {
      const target = nodes[1] || { x: W / 2, y: H / 2 };
      const dir = x < target.x ? 1 : -1;
      slashes.push({ x, y, dir, life: 12 });
      shockwaves.push({ x, y, r: 8, maxR: 105, color: '#f43f5e', life: 0.9 });
      addParticles(x, y, 18, '#fb7185', 8.5, 4);
      window.SoundFX.hit(1.7, combo);
      addTrauma(0.32);
      hitStop = 2;
      if (!snowmanSmashed && Math.hypot(target.x - x, target.y - y) < 175) {
        registerHit(x, y, 28, dir * 28, -16, true, true);
      }
      // Bat can also whack TNT crates!
      tntCrates.forEach(crate => {
        if (crate.alive && Math.hypot(crate.x - x, crate.y - y) < 90) {
          crate.alive = false;
          crate.respawn = 240;
          explodeAt(crate.x, crate.y, 195, 30, '#ef4444', true);
        }
      });
      return;
    }

    if (currentWeapon === 'bomb') {
      const target = nodes[1] || { x: W / 2, y: H / 2 };
      projectiles.push({ type: 'bomb', x, y, vx: (target.x - x) * 0.045, vy: -6.5, r: 15, fuse: 42 });
      window.SoundFX.hit(0.7, combo);
      return;
    }

    if (currentWeapon === 'gift') {
      const target = nodes[1] || { x: W / 2, y: H / 2 };
      projectiles.push({ type: 'gift', x, y, vx: (target.x - x) * 0.048, vy: -8, r: 16, fuse: 34 });
      window.SoundFX.bell();
      return;
    }

    if (currentWeapon === 'icicle') {
      const count = feverTimer > 0 ? 7 : 5;
      const half = Math.floor(count / 2);
      for (let i = -half; i <= half; i++) {
        projectiles.push({
          type: 'icicle',
          x: Math.max(30, Math.min(W - 30, x + i * 30 + (Math.random() - 0.5) * 10)),
          y: -20 - Math.abs(i) * 22,
          vx: 0, vy: 16 + Math.random() * 4,
          r: 10, life: 120
        });
      }
      window.SoundFX.freeze();
      return;
    }

    if (currentWeapon === 'hammer') {
      window.SoundFX.bell(0.85);
      explodeAt(x, y, 165, 24, '#fbbf24');
      return;
    }

    if (currentWeapon === 'freeze') {
      if (snowmanSmashed) return;
      freezeTimer = 220;
      window.SoundFX.freeze();
      shockwaves.push({ x: nodes[1].x, y: nodes[1].y, r: 10, maxR: 140, color: '#38bdf8', life: 1 });
      addParticles(nodes[1].x, nodes[1].y, 28, '#bae6fd', 6.5, 4);
      addFloater(nodes[1].x, nodes[1].y - 52, 'FROZEN! 2X DMG', '#38bdf8', true);
      return;
    }

    if (currentWeapon === 'laser') {
      lasers.push({ x, life: 24 });
      window.SoundFX.laser();
      addTrauma(0.42);
      flashColor = '#fef08a';
      flashAlpha = 0.2;
      addParticles(x, H - 28, 24, '#fef08a', 9.5, 4);
      if (pinata && Math.abs(pinata.x - x) < 55) popPinata();
      tntCrates.forEach(crate => {
        if (crate.alive && Math.abs(crate.x - x) < 58) {
          crate.alive = false;
          crate.respawn = 240;
          explodeAt(crate.x, crate.y, 195, 30, '#ef4444', true);
        }
      });
      let struck = false;
      nodes.forEach(n => {
        if (Math.abs(n.x - x) < 68) {
          n.oy += 19 / n.mass;
          n.ox += (Math.random() - 0.5) * 16;
          struck = true;
        }
      });
      if (struck && !snowmanSmashed) registerHit(x, nodes[1].y, 44, 0, -20, true, true);
      return;
    }

    if (currentWeapon === 'rocket') {
      projectiles.push({ type: 'rocket', x, y, vx: (Math.random() - 0.5) * 4, vy: -9, r: 11, life: 110 });
      window.SoundFX.hit(0.95, combo);
      return;
    }

    if (currentWeapon === 'blackhole') {
      vortexCount += 1;
      blackHoles.push({ x, y, life: 135, r: 22, angle: 0 });
      window.SoundFX.freeze();
      checkAchievements();
      saveState();
      return;
    }
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    const p = getPos(e);
    pointer.x = pointer.prevX = p.x;
    pointer.y = pointer.prevY = p.y;
    pointer.vx = 0;
    pointer.vy = 0;
    pointer.down = true;
    holdTick = 0;
    useWeaponDown(p.x, p.y);
  });

  canvas.addEventListener('pointermove', (e) => {
    const p = getPos(e);
    const dx = p.x - pointer.x;
    const dy = p.y - pointer.y;
    pointer.vx = pointer.vx * 0.45 + dx * 0.55;
    pointer.vy = pointer.vy * 0.45 + dy * 0.55;
    pointer.prevX = pointer.x;
    pointer.prevY = pointer.y;
    pointer.x = p.x;
    pointer.y = p.y;
  });

  const endPointer = () => {
    if (grabbedNode && !snowmanSmashed) {
      const vx = Math.max(-34, Math.min(34, pointer.vx * 1.9));
      const vy = Math.max(-34, Math.min(34, pointer.vy * 1.9));
      nodes.forEach(n => {
        const share = n === grabbedNode ? 1.0 : 0.55;
        n.ox = n.x - vx * share;
        n.oy = n.y - vy * share;
      });
      if (Math.hypot(vx, vy) > 8) {
        window.SoundFX.hit(1.15, combo);
        registerHit(grabbedNode.x, grabbedNode.y, 16, vx * 0.35, vy * 0.35);
      }
      grabbedNode = null;
    }
    pointer.down = false;
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('blur', endPointer);

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6, '8': 7, '9': 8, '0': 9, '-': 10, '=': 11 };
    if (keyMap[e.key] !== undefined) {
      const w = WEAPONS[keyMap[e.key]];
      if (w && isWeaponUsable(w)) {
        currentWeapon = w.id;
        grabbedNode = null;
        renderWeaponDock();
      }
    } else if (e.key === 'r' || e.key === 'R') {
      if (gameMode === 'arcade') startArcadeMode();
      else { spawnSnowman(true); showToast(I18N.freshBuilt); }
    } else if (e.key === 'm' || e.key === 'M') {
      if (btnMute) btnMute.click();
    }
  });

  function step() {
    frameTick += 1;
    if (arcadeEnded) return;

    if (hitStop > 0) { hitStop -= 1; return; }
    if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - 0.045);
    if (trauma > 0) trauma = Math.max(0, trauma - 0.032);

    // Arcade countdown
    if (gameMode === 'arcade') {
      arcadeTime = Math.max(0, arcadeTime - 1 / 60);
      const sec = Math.ceil(arcadeTime);
      if (sec !== arcadeLastSec) {
        arcadeLastSec = sec;
        if (sec <= 5 && sec > 0) window.SoundFX.tick(sec <= 3);
      }
      if (arcadeTime <= 0) {
        finishArcadeRun();
        return;
      }
    }

    // Fever timer
    if (feverTimer > 0) {
      feverTimer -= 1;
      fever = (feverTimer / 480) * 100;
      if (feverTimer === 0 && elComboBanner) {
        elComboBanner.classList.remove('fever');
      }
    } else if (fever > 0 && combo === 0) {
      fever = Math.max(0, fever - 0.04);
    }

    // Respawn smashed snowman
    if (snowmanSmashed) {
      respawnTimer -= 1;
      if (respawnTimer <= 0) spawnSnowman(true);
    }

    if (comboTimer > 0) {
      comboTimer -= 1;
      if (comboTimer === 0) {
        combo = 0;
        if (elComboBanner) elComboBanner.classList.remove('show');
      }
    }
    if (freezeTimer > 0) freezeTimer -= 1;
    if (quipTimer > 0) quipTimer -= 1;

    // Hold-to-fire weapons (Snowball rapid fire & Snowblower turbo wind)
    if (pointer.down) {
      holdTick += 1;
      if (currentWeapon === 'snowball' && holdTick % (feverTimer > 0 ? 4 : 7) === 0) {
        fireSnowball(pointer.x, pointer.y);
      } else if (currentWeapon === 'blower' && !snowmanSmashed) {
        const target = nodes[1];
        const ang = Math.atan2(target.y - pointer.y, target.x - pointer.x);
        addParticles(pointer.x, pointer.y, 3, '#e0f2fe', 12, 3.5);
        nodes.forEach(n => {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          const d = Math.hypot(dx, dy) + 1;
          if (d < 300) {
            const f = (1 - d / 300) * (feverTimer > 0 ? 4.2 : 3.3);
            n.ox -= Math.cos(ang) * f;
            n.oy -= Math.sin(ang) * f - 0.55;
          }
        });
        if (holdTick % 8 === 0) {
          window.SoundFX.hit(0.45, combo);
          registerHit(target.x, target.y, 9, Math.cos(ang) * 4.5, -2.5);
        }
      }
    }

    // Sky Piñata update
    if (propsEnabled.pinata) {
      if (pinata) {
        pinata.bob += 0.06;
        pinata.x += pinata.vx;
        pinata.y = Math.max(76, H * 0.19) + Math.sin(pinata.bob) * 12;
        if (pinata.x < 46) { pinata.x = 46; pinata.vx = Math.abs(pinata.vx); }
        if (pinata.x > W - 46) { pinata.x = W - 46; pinata.vx = -Math.abs(pinata.vx); }
      } else {
        pinataRespawn -= 1;
        if (pinataRespawn <= 0) spawnPinata();
      }
    }

    // TNT Crates respawn
    tntCrates.forEach(c => {
      if (!c.alive) {
        c.respawn -= 1;
        if (c.respawn <= 0) {
          c.alive = true;
          addParticles(c.x, c.y, 10, '#f43f5e', 5, 3.5);
        }
      }
    });

    // Black holes
    for (let i = blackHoles.length - 1; i >= 0; i--) {
      const bh = blackHoles[i];
      bh.life -= 1;
      bh.angle += 0.18;
      if (!snowmanSmashed) {
        nodes.forEach(n => {
          const dx = bh.x - n.x;
          const dy = bh.y - n.y;
          const d = Math.hypot(dx, dy) + 1;
          const pull = Math.min(3.8, 260 / (d + 28));
          n.ox -= (dx / d) * pull + (-dy / d) * 1.25;
          n.oy -= (dy / d) * pull + (dx / d) * 1.25;
        });
        if (bh.life % 12 === 0) registerHit(bh.x, bh.y, 13, 0, 0);
      }
      if (bh.life <= 0) {
        explodeAt(bh.x, bh.y, 225, 32, '#a855f7');
        blackHoles.splice(i, 1);
      }
    }

    for (let i = lasers.length - 1; i >= 0; i--) {
      lasers[i].life -= 1;
      if (lasers[i].life <= 0) lasers.splice(i, 1);
    }
    for (let i = slashes.length - 1; i >= 0; i--) {
      slashes[i].life -= 1;
      if (slashes[i].life <= 0) slashes.splice(i, 1);
    }

    // Gently decay pointer fling velocity when mouse stops moving
    pointer.vx *= 0.82;
    pointer.vy *= 0.82;

    // Snowman Verlet integration
    if (!snowmanSmashed) {
      const gravity = freezeTimer > 0 ? 0.24 : 0.54;
      const damping = freezeTimer > 0 ? 0.92 : 0.985;
      const floorY = H - 22;
      const maxSpd = 34;

      nodes.forEach(n => {
        if (n.flash > 0) n.flash -= 1;
        n.sq *= 0.82;
        if (n === grabbedNode) {
          const tx = Math.max(n.r + 14, Math.min(W - n.r - 14, pointer.x));
          const ty = Math.max(n.r + 14, Math.min(floorY - n.r, pointer.y));
          n.ox = n.x; n.oy = n.y;
          n.x += (tx - n.x) * 0.55;
          n.y += (ty - n.y) * 0.55;
          return;
        }
        let vx = (n.x - n.ox) * damping;
        let vy = (n.y - n.oy) * damping;
        const spd = Math.hypot(vx, vy);
        if (spd > maxSpd) {
          vx = (vx / spd) * maxSpd;
          vy = (vy / spd) * maxSpd;
        }
        n.ox = n.x; n.oy = n.y;
        n.x += vx; n.y += vy + gravity;
      });

      // Solve stick constraints + position-only bounds clamping (NEVER flip velocity inside iter loop!)
      for (let iter = 0; iter < 5; iter++) {
        sticks.forEach(s => {
          const a = nodes[s.a], b = nodes[s.b];
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const diff = ((s.len - dist) / dist) * 0.5 * s.stiff;
          const ox = dx * diff, oy = dy * diff;
          if (a !== grabbedNode) { a.x -= ox; a.y -= oy; }
          if (b !== grabbedNode) { b.x += ox; b.y += oy; }
        });

        nodes.forEach(n => {
          if (n.x < n.r + 10) n.x = n.r + 10;
          if (n.x > W - n.r - 10) n.x = W - n.r - 10;
          if (n.y < n.r + 10) n.y = n.r + 10;
          if (n.y > floorY - n.r) n.y = floorY - n.r;
        });
      }

      // Single clean bounce + prop collision pass AFTER stick solving
      const bounce = 0.62;
      nodes.forEach(n => {
        if (n === grabbedNode) return;
        const vx = n.x - n.ox;
        const vy = n.y - n.oy;
        let slammed = false;
        let slamX = n.x, slamY = n.y;

        if (n.x <= n.r + 10.5 && vx < 0) {
          n.ox = n.x - Math.abs(vx) * bounce;
          if (Math.abs(vx) > 11) { slammed = true; slamX = 12; }
        } else if (n.x >= W - n.r - 10.5 && vx > 0) {
          n.ox = n.x + Math.abs(vx) * bounce;
          if (Math.abs(vx) > 11) { slammed = true; slamX = W - 12; }
        }

        if (n.y <= n.r + 10.5 && vy < 0) {
          // Ensure post-bounce velocity points strictly DOWNWARD so it can never glue to ceiling
          n.oy = n.y - Math.max(1.5, Math.abs(vy) * bounce);
          if (Math.abs(vy) > 11) { slammed = true; slamY = 14; }
        } else if (n.y >= floorY - n.r - 0.5 && vy > 0) {
          n.oy = n.y + (Math.abs(vy) < 1.8 ? 0 : Math.abs(vy) * bounce);
          n.ox = n.x - vx * 0.86;
          if (Math.abs(vy) > 13) { slammed = true; slamY = floorY; }
        }

        if (slammed && (n.id === 'head' || n.id === 'torso' || n.id === 'base')) {
          window.SoundFX.hit(1.15, combo);
          addTrauma(0.24);
          addSplat(slamX, slamY, freezeTimer > 0 ? 'rgba(125,211,252,0.75)' : 'rgba(241,245,249,0.72)');
          registerHit(n.x, n.y, 19, 0, 0);
        }

        // Trampoline bounce check
        if (n.id === 'base' || n.id === 'torso') {
          trampolines.forEach(tr => {
            if (n.x > tr.x && n.x < tr.x + tr.w && n.y + n.r >= tr.y - 4 && vy > 2) {
              n.y = tr.y - n.r - 3;
              n.oy = n.y + 21; // Launch upward cleanly
              n.ox = n.x - vx * 1.05;
              tr.bounceAnim = 1;
              window.SoundFX.bounce();
              addParticles(n.x, tr.y, 10, '#fde047', 6, 3.5);
              if (vy > 6) registerHit(n.x, tr.y, 14, 0, -10);
            }
          });
        }

        // Pinball Bumpers collision (with cooldown so snowman never vibrates/sticks!)
        if (n.id === 'head' || n.id === 'torso' || n.id === 'base') {
          bumpers.forEach(bp => {
            const dx = n.x - bp.x;
            const dy = n.y - bp.y;
            const d = Math.hypot(dx, dy);
            const minD = n.r + bp.r;
            if (d < minD && d > 0.01) {
              const nx = dx / d, ny = dy / d;
              n.x = bp.x + nx * (minD + 2);
              n.y = bp.y + ny * (minD + 2);
              if (bp.cd <= 0 && !grabbedNode) {
                bp.cd = 12;
                n.ox = n.x - nx * 16;
                n.oy = n.y - ny * 16;
                bp.pulse = 1;
                window.SoundFX.bumper(combo);
                addTrauma(0.18);
                shockwaves.push({ x: bp.x, y: bp.y, r: bp.r, maxR: bp.r + 48, color: bp.color, life: 0.85 });
                registerHit(bp.x, bp.y, 16, nx * 6, ny * 6);
              }
            }
          });

          // TNT Crate collision
          tntCrates.forEach(crate => {
            if (crate.alive && Math.hypot(n.x - crate.x, n.y - crate.y) < n.r + crate.r + 4) {
              const spd = Math.hypot(vx, vy);
              if (spd > 5 || grabbedNode) {
                crate.alive = false;
                crate.respawn = 240;
                explodeAt(crate.x, crate.y, 195, 30, '#ef4444', true);
              }
            }
          });

          // Sky Piñata collision with flung snowman!
          if (pinata && Math.hypot(n.x - pinata.x, n.y - pinata.y) < n.r + pinata.r + 6) {
            popPinata();
          }
        }
      });
    }

    // Animate props
    trampolines.forEach(tr => { tr.bounceAnim *= 0.84; });
    bumpers.forEach(bp => { bp.pulse *= 0.85; if (bp.cd > 0) bp.cd -= 1; });

    // Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      if (p.type === 'bomb' || p.type === 'gift' || p.type === 'minigift') {
        p.vy += 0.4;
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > H - 22 - p.r) { p.y = H - 22 - p.r; p.vy *= -0.5; p.vx *= 0.85; }
        p.fuse -= 1;
        if (p.fuse <= 0) {
          if (p.type === 'gift') {
            explodeAt(p.x, p.y, 135, 19, '#34d399');
            for (let k = 0; k < 4; k++) {
              projectiles.push({
                type: 'minigift', x: p.x, y: p.y - 6,
                vx: (k - 1.5) * 5.2, vy: -8 - Math.random() * 4,
                r: 9, fuse: 22 + k * 6
              });
            }
          } else {
            explodeAt(p.x, p.y, p.type === 'minigift' ? 130 : 190, p.type === 'minigift' ? 20 : 29, p.type === 'minigift' ? '#f43f5e' : '#f97316');
          }
          projectiles.splice(i, 1);
        }
        continue;
      }

      if (p.type === 'rocket') {
        const target = nodes[1] || { x: W / 2, y: H / 2 };
        const ang = Math.atan2(target.y - p.y, target.x - p.x);
        p.vx += Math.cos(ang) * 1.25;
        p.vy += Math.sin(ang) * 1.25;
        const spd = Math.hypot(p.vx, p.vy);
        if (spd > 16) { p.vx = (p.vx / spd) * 16; p.vy = (p.vy / spd) * 16; }
        p.x += p.vx; p.y += p.vy; p.life -= 1;
        addParticles(p.x, p.y, 2, '#f43f5e', 2.5, 3);
        if (Math.hypot(target.x - p.x, target.y - p.y) < 46 || p.life <= 0) {
          explodeAt(p.x, p.y, 200, 28, '#ec4899');
          addParticles(p.x, p.y, 24, '#34d399', 11, 4);
          projectiles.splice(i, 1);
        }
        continue;
      }

      p.x += p.vx; p.y += p.vy; p.life -= 1;
      let hit = false;

      if (pinata && Math.hypot(pinata.x - p.x, pinata.y - p.y) < pinata.r + p.r + 4) {
        popPinata();
        hit = true;
      }
      if (!hit) {
        tntCrates.forEach(crate => {
          if (crate.alive && Math.hypot(crate.x - p.x, crate.y - p.y) < crate.r + p.r) {
            crate.alive = false;
            crate.respawn = 240;
            explodeAt(crate.x, crate.y, 195, 30, '#ef4444', true);
            hit = true;
          }
        });
      }
      if (!hit && !snowmanSmashed) {
        for (const n of nodes) {
          if (Math.hypot(n.x - p.x, n.y - p.y) < n.r + p.r) {
            window.SoundFX.hit(p.type === 'icicle' ? 1.3 : 0.95, combo);
            addTrauma(p.type === 'icicle' ? 0.22 : 0.13);
            registerHit(p.x, p.y, p.type === 'icicle' ? 22 : 12, p.vx * 0.72, p.vy * 0.72, p.type === 'icicle', p.type === 'icicle');
            hit = true;
            break;
          }
        }
      }
      if (hit || p.life <= 0 || p.y > H) {
        if (!hit && p.type === 'icicle') addParticles(p.x, Math.min(p.y, H - 24), 6, '#bae6fd', 4, 3);
        projectiles.splice(i, 1);
      }
    }

    // Debris physics
    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i];
      d.vy += 0.45;
      d.x += d.vx; d.y += d.vy;
      d.rot += d.vrot;
      if (d.y > H - 22 - d.r) {
        d.y = H - 22 - d.r;
        d.vy *= -0.45;
        d.vx *= 0.8;
      }
      d.life -= 0.014;
      if (d.life <= 0) debris.splice(i, 1);
    }

    // Splats fade
    for (let i = splats.length - 1; i >= 0; i--) {
      splats[i].life -= 0.004;
      if (splats[i].life <= 0) splats.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.22; pt.life -= pt.decay;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.22; sw.life -= 0.06;
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const fl = floaters[i];
      fl.y += fl.vy; fl.life -= fl.big ? 0.017 : 0.025;
      if (fl.life <= 0) floaters.splice(i, 1);
    }

    bgSnow.forEach(s => {
      s.x += s.vx; s.y += s.vy * (feverTimer > 0 ? 2.2 : 1);
      if (s.y > H) { s.y = -5; s.x = Math.random() * W; }
      if (s.x < 0) s.x = W;
      if (s.x > W) s.x = 0;
    });
  }

  function draw() {
    ctx.save();

    // Smooth trauma-based camera shake (offset + micro roll)
    if (trauma > 0.005) {
      const s = trauma * trauma;
      const t = frameTick * 0.65;
      ctx.translate(Math.sin(t * 1.7) * 14 * s, Math.sin(t * 2.3) * 10 * s);
      ctx.translate(W / 2, H / 2);
      ctx.rotate(Math.sin(t * 1.3) * 0.018 * s);
      ctx.translate(-W / 2, -H / 2);
    }

    // Background sky (shifts to golden-crimson aurora in FEVER!)
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    if (feverTimer > 0) {
      grad.addColorStop(0, '#2a0a1f');
      grad.addColorStop(0.55, '#3b102f');
      grad.addColorStop(1, '#1e293b');
    } else {
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.75, '#1e293b');
      grad.addColorStop(1, '#1e3a5f');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    // String lights
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.quadraticCurveTo(W * 0.5, 48, W, 20);
    ctx.stroke();
    const lightColors = ['#f43f5e', '#fbbf24', '#34d399', '#38bdf8'];
    for (let i = 1; i <= 11; i++) {
      const t = i / 12;
      const blinkIdx = feverTimer > 0 ? (i + Math.floor(frameTick / 5)) % lightColors.length : i % lightColors.length;
      ctx.fillStyle = lightColors[blinkIdx];
      ctx.beginPath();
      ctx.arc(t * W, 24 + Math.sin(t * Math.PI) * 14, feverTimer > 0 ? 5.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Falling snow
    ctx.fillStyle = feverTimer > 0 ? 'rgba(254,240,138,0.55)' : 'rgba(255,255,255,0.45)';
    bgSnow.forEach(s => {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Wall / Floor snow splats
    splats.forEach(sp => {
      ctx.globalAlpha = Math.max(0, sp.life * 0.65);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Snowy floor
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, H - 22, W, 22);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, H - 22, W, 6);

    // Trampolines
    trampolines.forEach(tr => {
      const lift = tr.bounceAnim * 6;
      ctx.fillStyle = '#475569';
      ctx.fillRect(tr.x + 8, tr.y + 4, 8, 12);
      ctx.fillRect(tr.x + tr.w - 16, tr.y + 4, 8, 12);
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.roundRect(tr.x, tr.y - lift, tr.w, tr.h, 6);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(tr.x + 12, tr.y - lift + 3, tr.w - 24, 4);
    });

    // Pinball Bumpers
    bumpers.forEach(bp => {
      const r = bp.r * (1 + bp.pulse * 0.28);
      ctx.save();
      ctx.fillStyle = bp.color;
      ctx.shadowColor = bp.color;
      ctx.shadowBlur = 12 + bp.pulse * 16;
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔔', bp.x, bp.y + 1);
      ctx.restore();
    });

    // TNT Gift Crates
    tntCrates.forEach(c => {
      if (!c.alive) return;
      const s = c.r * 2;
      ctx.save();
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(c.x - c.r, c.y - c.r, s, s, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.font = '900 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('TNT', c.x, c.y + 1);
      ctx.restore();
    });

    // Sky Piñata Balloon
    if (pinata) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pinata.x, pinata.y + pinata.r);
      ctx.lineTo(pinata.x, pinata.y + pinata.r + 18);
      ctx.stroke();
      const g = ctx.createRadialGradient(pinata.x - 5, pinata.y - 5, 3, pinata.x, pinata.y, pinata.r);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.65, '#f59e0b');
      g.addColorStop(1, '#ea580c');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pinata.x, pinata.y, pinata.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎁', pinata.x, pinata.y + 1);
      ctx.restore();
    }

    // Orbital Star Lasers
    lasers.forEach(l => {
      const alpha = l.life / 24;
      ctx.fillStyle = `rgba(251, 191, 36, ${alpha * 0.35})`;
      ctx.fillRect(l.x - 40, 0, 80, H - 22);
      ctx.fillStyle = `rgba(254, 249, 195, ${alpha * 0.92})`;
      ctx.fillRect(l.x - 12, 0, 24, H - 22);
    });

    // Black holes
    blackHoles.forEach(bh => {
      ctx.save();
      ctx.translate(bh.x, bh.y);
      ctx.rotate(bh.angle);
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 52);
      g.addColorStop(0, '#020617');
      g.addColorStop(0.55, 'rgba(168,85,247,0.88)');
      g.addColorStop(1, 'rgba(168,85,247,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(233,213,255,0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 1.2);
      ctx.stroke();
      ctx.restore();
    });

    // Shockwaves
    shockwaves.forEach(sw => {
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = Math.max(0, sw.life);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    // Candy Bat swing arcs
    slashes.forEach(sl => {
      const a = sl.life / 12;
      ctx.save();
      ctx.strokeStyle = `rgba(244, 63, 94, ${a})`;
      ctx.lineWidth = 10 * a;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (sl.dir > 0) ctx.arc(sl.x - 20, sl.y, 68, -0.9, 0.9);
      else ctx.arc(sl.x + 20, sl.y, 68, Math.PI - 0.9, Math.PI + 0.9);
      ctx.stroke();
      ctx.restore();
    });

    // Grab tether visual
    if (grabbedNode && !snowmanSmashed) {
      ctx.strokeStyle = 'rgba(56,189,248,0.75)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(grabbedNode.x, grabbedNode.y);
      ctx.lineTo(pointer.x, pointer.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw Snowman (if not smashed)
    if (!snowmanSmashed && nodes.length >= 6) {
      const [base, torso, head, lhand, rhand, hat] = nodes;
      const isGolden = snowmanVariant === 'golden';
      const isArmored = snowmanVariant === 'armored';
      const isBoss = snowmanVariant === 'boss';

      // Arms (if still attached)
      if (!armsDetached) {
        ctx.strokeStyle = isGolden ? '#b45309' : (currentSkin === 'cyber' ? '#38bdf8' : '#78350f');
        ctx.lineWidth = isBoss ? 8 : 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(torso.x, torso.y); ctx.lineTo(lhand.x, lhand.y);
        ctx.moveTo(torso.x, torso.y); ctx.lineTo(rhand.x, rhand.y);
        ctx.stroke();
      }

      const snowColor = freezeTimer > 0 ? '#bae6fd'
        : isGolden ? '#fef08a'
        : isArmored ? '#e0f2fe'
        : (currentSkin === 'cyber' ? '#dbeafe' : '#f8fafc');
      const snowStroke = freezeTimer > 0 ? '#38bdf8'
        : isGolden ? '#eab308'
        : isArmored ? '#0284c7'
        : (currentSkin === 'cyber' ? '#0284c7' : '#cbd5e1');

      [base, torso, head].forEach(part => {
        ctx.save();
        ctx.translate(part.x, part.y);
        const sx = 1 + part.sq;
        const sy = 1 / sx;
        ctx.scale(sx, sy);
        ctx.fillStyle = part.flash > 0 ? '#ffffff' : snowColor;
        ctx.strokeStyle = snowStroke;
        ctx.lineWidth = isArmored ? 4.5 : 3;
        ctx.beginPath();
        ctx.arc(0, 0, part.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Damage cracks when HP < 60%
        if (snowmanHP < snowmanMaxHP * 0.6) {
          ctx.strokeStyle = 'rgba(15,23,42,0.35)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-part.r * 0.35, -part.r * 0.2);
          ctx.lineTo(0, 0);
          ctx.lineTo(part.r * 0.25, part.r * 0.35);
          ctx.stroke();
        }
        ctx.restore();
      });

      // Scarf
      ctx.strokeStyle = isBoss ? '#fbbf24' : (currentSkin === 'cyber' ? '#a855f7' : '#e11d48');
      ctx.lineWidth = isBoss ? 11 : 9;
      ctx.beginPath();
      ctx.moveTo(torso.x - 20, torso.y - 22);
      ctx.quadraticCurveTo(torso.x, torso.y - 12, torso.x + 20, torso.y - 22);
      ctx.stroke();

      // Buttons
      ctx.fillStyle = currentSkin === 'cyber' ? '#38bdf8' : '#0f172a';
      [-8, 6, 18].forEach(dy => {
        ctx.beginPath();
        ctx.arc(torso.x, torso.y + dy, 3.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Head face
      const headAng = hatDetached ? 0 : (Math.atan2(hat.y - head.y, hat.x - head.x) + Math.PI / 2);
      ctx.save();
      ctx.translate(head.x, head.y);
      ctx.rotate(headAng);
      if (currentSkin === 'cyber') {
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(-14, -8, 28, 8);
      } else if (combo >= 5 || snowmanHP < snowmanMaxHP * 0.4) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.4;
        [-7, 7].forEach(ex => {
          ctx.beginPath();
          ctx.moveTo(ex - 3, -7); ctx.lineTo(ex + 3, -1);
          ctx.moveTo(ex + 3, -7); ctx.lineTo(ex - 3, -1);
          ctx.stroke();
        });
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-7, -4, 3, 0, Math.PI * 2);
        ctx.arc(7, -4, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // Carrot nose
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(0, -1); ctx.lineTo(16, 2); ctx.lineTo(0, 5); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (combo > 0) ctx.arc(0, 10, 4.5, 0, Math.PI * 2);
      else ctx.arc(0, 7, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.restore();

      // Hat / Crown / Helmet
      ctx.save();
      ctx.translate(hat.x, hat.y);
      ctx.rotate(hatDetached ? frameTick * 0.18 : headAng);
      if (isBoss) {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(-22, 8); ctx.lineTo(-18, -14); ctx.lineTo(-7, -3); ctx.lineTo(0, -18); ctx.lineTo(7, -3); ctx.lineTo(18, -14); ctx.lineTo(22, 8); ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2; ctx.stroke();
      } else if (isArmored) {
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.arc(0, 4, 20, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(-22, 2, 44, 5);
      } else if (currentSkin === 'santa') {
        ctx.fillStyle = '#e11d48';
        ctx.beginPath();
        ctx.moveTo(-18, 5); ctx.lineTo(0, -22); ctx.lineTo(18, 5); ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-20, 3, 40, 6);
        ctx.beginPath(); ctx.arc(0, -22, 5, 0, Math.PI * 2); ctx.fill();
      } else if (currentSkin === 'cyber') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-16, -10, 32, 14);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-12, -5, 24, 4);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-14, -14, 28, 18);
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-14, -1, 28, 5);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-20, 3, 40, 5);
      }
      ctx.restore();

      if (freezeTimer > 0) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
        ctx.lineWidth = 3;
        ctx.fillRect(torso.x - 56, head.y - 36, 112, 175);
        ctx.strokeRect(torso.x - 56, head.y - 36, 112, 175);
      }

      if (quipTimer > 0 && quipText) {
        ctx.font = 'bold 13px sans-serif';
        const tw = ctx.measureText(quipText).width + 20;
        const bx = Math.max(12, Math.min(W - tw - 12, head.x - tw / 2));
        const by = Math.max(54, head.y - 68);
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 28, 10);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillText(quipText, bx + 10, by + 18);
      }
    }

    // Debris chunks
    debris.forEach(d => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, d.life);
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.fillStyle = d.color;
      if (d.shape === 'carrot') {
        ctx.beginPath();
        ctx.moveTo(-8, -3); ctx.lineTo(10, 0); ctx.lineTo(-8, 3); ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
    ctx.globalAlpha = 1;

    // Projectiles
    projectiles.forEach(p => {
      if (p.type === 'snowball') {
        ctx.fillStyle = feverTimer > 0 ? '#fef08a' : '#f8fafc';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === 'bomb') {
        ctx.fillStyle = '#b45309';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = p.fuse % 8 < 4 ? '#f43f5e' : '#fbbf24';
        ctx.beginPath(); ctx.arc(p.x, p.y - p.r - 3, 4, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === 'gift' || p.type === 'minigift') {
        const s = p.r * 1.6;
        ctx.fillStyle = p.type === 'gift' ? '#10b981' : '#f43f5e';
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(p.x - 2.5, p.y - s / 2, 5, s);
        ctx.fillRect(p.x - s / 2, p.y - 2.5, s, 5);
      } else if (p.type === 'icicle') {
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.moveTo(p.x - 6, p.y - 16); ctx.lineTo(p.x + 6, p.y - 16); ctx.lineTo(p.x, p.y + 14);
        ctx.closePath(); ctx.fill();
      } else if (p.type === 'rocket') {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Particles
    particles.forEach(pt => {
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Floaters
    floaters.forEach(fl => {
      ctx.globalAlpha = Math.max(0, fl.life);
      ctx.font = fl.big ? '900 22px sans-serif' : '900 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(2,6,23,0.75)';
      ctx.lineWidth = 4;
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
    });
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;

    // Impact Flash overlay
    if (flashAlpha > 0) {
      ctx.fillStyle = flashColor;
      ctx.globalAlpha = flashAlpha;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    // --- In-Canvas HUD (not affected by camera shake) ---
    // 1. Snowman HP bar & Wave badge (top center)
    const hpW = Math.min(260, W * 0.42);
    const hpX = (W - hpW) / 2;
    const hpY = 14;
    const curWave = gameMode === 'arcade' ? arcadeWave : waveCount;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(hpX - 8, hpY - 4, hpW + 16, 36, 10);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${UI_TXT.wavePrefix.replace('{w}', curWave)} · ${getVariantLabel(snowmanVariant)}`, W / 2, hpY + 9);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(hpX, hpY + 15, hpW, 10, 5);
    ctx.fill();
    const hpPct = Math.max(0, snowmanHP / Math.max(1, snowmanMaxHP));
    ctx.fillStyle = snowmanVariant === 'boss' ? '#fbbf24' : snowmanVariant === 'golden' ? '#fde047' : hpPct < 0.3 ? '#f43f5e' : '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(hpX, hpY + 15, hpW * hpPct, 10, 5);
    ctx.fill();

    // 2. Fever Gauge (top left, or below arcade timer)
    const fvW = 136;
    const fvX = 14;
    const fvY = gameMode === 'arcade' ? 54 : 16;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(fvX, fvY, fvW, 24, 8);
    ctx.fill();
    ctx.fillStyle = feverTimer > 0 ? '#f43f5e' : '#fbbf24';
    ctx.beginPath();
    ctx.roundRect(fvX + 3, fvY + 3, (fvW - 6) * (fever / 100), 18, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(feverTimer > 0 ? UI_TXT.feverActive : `${UI_TXT.feverBar} ${Math.round(fever)}%`, fvX + fvW / 2, fvY + 15);

    // 3. Arcade Countdown Timer (top left)
    if (gameMode === 'arcade') {
      const urgent = arcadeTime <= 10;
      ctx.fillStyle = urgent ? 'rgba(225, 29, 72, 0.9)' : 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(14, 14, 136, 32, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`⏱️ ${arcadeTime.toFixed(1)}s`, 14 + 68, 36);
    }

    // Fever glowing frame
    if (feverTimer > 0) {
      ctx.strokeStyle = frameTick % 10 < 5 ? 'rgba(251, 191, 36, 0.85)' : 'rgba(244, 63, 94, 0.85)';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, W - 6, H - 6);
    }

    ctx.textAlign = 'left';

    if (totalHits === 0 && gameMode === 'sandbox') {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = '700 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(I18N.hintStart, W / 2, 74);
      ctx.textAlign = 'left';
    }
  }

  function exportScorePoster() {
    const c = document.createElement('canvas');
    c.width = 800; c.height = 420;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 800, 420);
    bg.addColorStop(0, '#0b1120');
    bg.addColorStop(1, '#1e3a5f');
    g.fillStyle = bg;
    g.fillRect(0, 0, 800, 420);

    g.strokeStyle = '#38bdf8';
    g.lineWidth = 4;
    g.strokeRect(20, 20, 760, 380);

    g.fillStyle = '#fbbf24';
    g.font = '900 42px sans-serif';
    g.fillText('SNOWMAN SMASH', 54, 96);
    g.fillStyle = '#94a3b8';
    g.font = '600 20px sans-serif';
    g.fillText('Official Holiday Workshop Score Card', 54, 130);

    const stats = [
      { label: 'TOTAL SCORE', val: score.toLocaleString(), color: '#fbbf24', x: 54 },
      { label: 'MAX COMBO', val: `${bestCombo}x`, color: '#f43f5e', x: 310 },
      { label: 'SMASHED', val: totalSmashed.toLocaleString(), color: '#38bdf8', x: 540 }
    ];
    stats.forEach(st => {
      g.fillStyle = 'rgba(255,255,255,0.06)';
      g.fillRect(st.x, 170, 210, 120);
      g.fillStyle = '#94a3b8';
      g.font = '700 16px sans-serif';
      g.fillText(st.label, st.x + 18, 205);
      g.fillStyle = st.color;
      g.font = '900 38px sans-serif';
      g.fillText(st.val, st.x + 18, 260);
    });

    g.fillStyle = '#cbd5e1';
    g.font = '600 18px sans-serif';
    g.fillText(`60s Arcade Best: ${arcadeBest.toLocaleString()}   •   Weapons: ${unlockedSet.size}/12   •   Achievements: ${achSet.size}/8`, 54, 342);
    g.fillStyle = '#38bdf8';
    g.font = '700 16px sans-serif';
    g.fillText(window.location.href, 54, 375);

    const a = document.createElement('a');
    a.download = `snowman-smash-score-${score}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
    showToast(I18N.posterSaved);
  }

  function loop() {
    step();
    draw();
    requestAnimationFrame(loop);
  }

  if (btnMute) {
    const syncMute = () => { btnMute.textContent = window.SoundFX.muted ? I18N.soundOff : I18N.soundOn; };
    syncMute();
    btnMute.addEventListener('click', () => { window.SoundFX.toggleMute(); syncMute(); });
  }
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (gameMode === 'arcade') startArcadeMode();
      else { spawnSnowman(true); showToast(I18N.freshBuilt); }
    });
  }
  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', () => {
      const shell = document.getElementById('gameShell');
      if (!document.fullscreenElement) shell && shell.requestFullscreen && shell.requestFullscreen().catch(() => {});
      else document.exitFullscreen && document.exitFullscreen().catch(() => {});
    });
  }
  if (btnShare) {
    btnShare.addEventListener('click', () => {
      const nick = (SafeStore.get('snowman_nick', 'Santa') || 'Santa').trim();
      const baseUrl = window.location.origin + window.location.pathname;
      const shareScore = gameMode === 'arcade' ? arcadeScore : score;
      const viralUrl = `${baseUrl}?from=${encodeURIComponent(nick)}&target=${Math.max(100, shareScore)}`;
      const text = `☃️ I scored ${shareScore.toLocaleString()} pts (${bestCombo}x combo, ${totalSmashed} smashed) in Snowman Smash! Think you can beat me? ${viralUrl}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(I18N.copied)).catch(() => showToast(text));
      } else showToast(text);
    });
  }
  if (btnPoster) {
    btnPoster.addEventListener('click', exportScorePoster);
  }

  window.addEventListener('resize', resize);
  mountDynamicUI();
  resize();
  renderSkins();
  renderWeaponDock();
  renderAchievements();
  updateUI();
  loop();
})();
