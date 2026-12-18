// Snowman Smash v2 — 60fps Verlet Ragdoll Sandbox (12 Weapons, 3 Skins, 8 Achievements, Poster Export, i18n)
(function () {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const I18N = Object.assign({
    goalLabel: 'Daily Workshop Goal: Land {goal} hits today',
    goalDone: 'Completed!',
    hintStart: 'Drag & fling the snowman, or pick a holiday weapon below!',
    soundOn: '🔊 Sound',
    soundOff: '🔇 Muted',
    freshBuilt: 'Fresh snowman built!',
    copied: 'Score copied! Paste it to challenge friends.',
    posterSaved: 'Score poster saved! Share it on Reddit or X.',
    unlockedWeapon: 'Unlocked {icon} {name}!',
    needMoreHits: 'Need {n} more hits to unlock {name}!',
    achUnlocked: 'Achievement Unlocked: {title}!'
  }, window.GAME_I18N || {});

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

  // 12 Holiday Weapons (perfect 6x2 desktop / 4x3 mobile grid)
  const WEAPONS = [
    { id: 'grab', icon: '🖐️', name: 'Grab & Fling', req: 0, desc: 'Drag and slam into walls!' },
    { id: 'snowball', icon: '❄️', name: 'Snowball', req: 0, desc: 'Rapid-fire icy snowballs.' },
    { id: 'bat', icon: '🍬', name: 'Candy Bat', req: 0, desc: 'Heavy swing with big knockback.' },
    { id: 'bomb', icon: '💣', name: 'Ginger Bomb', req: 0, desc: 'Explosive gingerbread charge.' },
    { id: 'icicle', icon: '🧊', name: 'Icicle Rain', req: 30, desc: 'Drops 5 sharp icicles.' },
    { id: 'hammer', icon: '🔔', name: 'Bell Hammer', req: 65, desc: 'Instant jingle shockwave.' },
    { id: 'blower', icon: '💨', name: 'Snowblower', req: 110, desc: 'Hold for turbo wind stream.' },
    { id: 'gift', icon: '🎁', name: 'Gift Cluster', req: 165, desc: 'Splits into 4 mini present bombs!' },
    { id: 'freeze', icon: '🥶', name: 'Freeze Ray', req: 225, desc: 'Freezes snowman for 2x shatter crits!' },
    { id: 'laser', icon: '⭐', name: 'Star Laser', req: 290, desc: 'Christmas tree-top orbital beam!' },
    { id: 'rocket', icon: '🎆', name: 'Firework', req: 360, desc: 'Homing New Year rocket.' },
    { id: 'blackhole', icon: '🌀', name: 'Black Hole', req: 450, desc: 'Vortex ornament that launches!' }
  ];

  const SKINS = [
    { id: 'classic', label: '☃️ Classic' },
    { id: 'santa', label: '🎅 Santa' },
    { id: 'cyber', label: '🤖 Cyber Ice' }
  ];

  const ACHIEVEMENTS = [
    { id: 'first_blood', icon: '❄️', title: 'First Melt', check: () => totalHits >= 1 },
    { id: 'combo_10', icon: '🔥', title: '10x Holiday Combo', check: () => bestCombo >= 10 },
    { id: 'combo_25', icon: '⚡', title: '25x Workshop Chaos', check: () => bestCombo >= 25 },
    { id: 'shatter', icon: '💎', title: 'Ice Shatterer', check: () => shatterCount >= 1 },
    { id: 'daily_done', icon: '🎯', title: 'Daily Goal Champ', check: () => dailyHits >= dailyGoal },
    { id: 'score_5k', icon: '🏆', title: '5,000+ Score', check: () => score >= 5000 },
    { id: 'all_weapons', icon: '🎄', title: 'Full Arsenal (12/12)', check: () => unlockedSet.size >= WEAPONS.length },
    { id: 'blackhole_fan', icon: '🌀', title: 'Vortex Master', check: () => vortexCount >= 1 }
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
    'Okay, that combo was clean.'
  ];


  const IS_ZH_SNOWMAN = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  if (IS_ZH_SNOWMAN) {
    const W_ZH = {
      grab: ['抓起猛甩', '拖拽雪人狠狠撞墙！'],
      snowball: ['雪球连发', '快速连射冰凉雪球。'],
      bat: ['糖果球棒', '重挥击飞，超高击退。'],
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
      combo_10: '10 倍节日连击',
      combo_25: '25 倍工坊大乱斗',
      shatter: '碎冰大师',
      daily_done: '每日目标达人',
      score_5k: '突破 5,000 分',
      all_weapons: '全武器收藏 (12/12)',
      blackhole_fan: '黑洞漩涡大师'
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
      '行吧，这波连击确实帅。'
    );
  }

  // Safe storage wrapper for cross-origin sandboxed iframes (itch.io / embed), Private Mode, and malformed data
  const SafeStore = {
    get(key, fallback = null) {
      try {
        const v = window.localStorage.getItem(key);
        return v === null ? fallback : v;
      } catch (_) {
        return fallback;
      }
    },
    set(key, val) {
      try {
        window.localStorage.setItem(key, String(val));
      } catch (_) {}
    },
    getInt(key, fallback = 0) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw === null) return fallback;
        const n = parseInt(raw, 10);
        return Number.isFinite(n) && n >= 0 ? n : fallback;
      } catch (_) {
        return fallback;
      }
    },
    getStringArray(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : fallback;
      } catch (_) {
        return fallback;
      }
    }
  };

  // Persistent state
  let totalHits = SafeStore.getInt('snowman_hits', 0);
  let score = SafeStore.getInt('snowman_score', 0);
  let bestCombo = SafeStore.getInt('snowman_best_combo', 0);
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

  // Viral Friend Challenge Loop (?from=Name&target=12500)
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
  let combo = 0;
  let comboTimer = 0;
  let shake = 0;
  let hitStop = 0;
  let freezeTimer = 0;
  let quipText = '';
  let quipTimer = 0;
  let toastTimer = 0;

  let pointer = { x: W / 2, y: H / 2, down: false, prevX: W / 2, prevY: H / 2 };
  let grabbedNode = null;
  let blowerTick = 0;

  let nodes = [];
  let sticks = [];
  let projectiles = [];
  let particles = [];
  let floaters = [];
  let shockwaves = [];
  let blackHoles = [];
  let lasers = [];
  let bgSnow = [];

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(320, Math.floor(rect.width));
    H = Math.max(280, Math.floor(rect.height));
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (bgSnow.length === 0) initBgSnow();
    if (nodes.length === 0) spawnSnowman();
  }

  function initBgSnow() {
    bgSnow = [];
    for (let i = 0; i < 65; i++) {
      bgSnow.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1 + Math.random() * 2.5,
        vy: 0.4 + Math.random() * 0.9,
        vx: -0.3 + Math.random() * 0.6
      });
    }
  }

  function spawnSnowman() {
    const cx = W * 0.5;
    const baseY = H * 0.65;
    nodes = [
      { id: 'base', x: cx, y: baseY, ox: cx, oy: baseY, r: 42, mass: 2.2 },
      { id: 'torso', x: cx, y: baseY - 62, ox: cx, oy: baseY - 62, r: 32, mass: 1.5 },
      { id: 'head', x: cx, y: baseY - 112, ox: cx, oy: baseY - 112, r: 23, mass: 1.0 },
      { id: 'lhand', x: cx - 54, y: baseY - 66, ox: cx - 54, oy: baseY - 66, r: 8, mass: 0.4 },
      { id: 'rhand', x: cx + 54, y: baseY - 66, ox: cx + 54, oy: baseY - 66, r: 8, mass: 0.4 },
      { id: 'hat', x: cx, y: baseY - 142, ox: cx, oy: baseY - 142, r: 12, mass: 0.35 }
    ];
    sticks = [
      { a: 0, b: 1, len: 62, stiff: 0.95 },
      { a: 1, b: 2, len: 50, stiff: 0.95 },
      { a: 0, b: 2, len: 112, stiff: 0.25 },
      { a: 1, b: 3, len: 54, stiff: 0.85 },
      { a: 1, b: 4, len: 54, stiff: 0.85 },
      { a: 2, b: 5, len: 30, stiff: 0.65 }
    ];
    freezeTimer = 0;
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
    SafeStore.set('snowman_score', score);
    SafeStore.set('snowman_best_combo', bestCombo);
    SafeStore.set('snowman_shatters', shatterCount);
    SafeStore.set('snowman_vortex', vortexCount);
    SafeStore.set('snowman_unlocked', JSON.stringify(Array.from(unlockedSet)));
    SafeStore.set('snowman_ach', JSON.stringify(Array.from(achSet)));
    SafeStore.set('snowman_skin', currentSkin);
    SafeStore.set('snowman_daily_' + todayKey, dailyHits);
  }

  function updateUI() {
    if (elHits) elHits.textContent = totalHits.toLocaleString();
    if (elScore) elScore.textContent = score.toLocaleString();
    if (elBestCombo) elBestCombo.textContent = bestCombo + 'x';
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

  function renderWeaponDock() {
    if (!elWeaponDock) return;
    elWeaponDock.innerHTML = '';
    WEAPONS.forEach((w, idx) => {
      const unlocked = unlockedSet.has(w.id) || totalHits >= w.req;
      if (unlocked) unlockedSet.add(w.id);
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
  }

  function addFloater(x, y, text, color = '#fbbf24') {
    floaters.push({ x, y, text, color, vy: -1.6, life: 1 });
  }

  function registerHit(x, y, baseDamage = 10, impulseX = 0, impulseY = 0, isCrit = false) {
    const frozenBonus = freezeTimer > 0 ? 2 : 1;
    if (frozenBonus > 1) shatterCount += 1;
    combo += 1;
    comboTimer = 115;
    if (combo > bestCombo) bestCombo = combo;

    const mult = 1 + Math.floor(combo / 5) * 0.5;
    const pts = Math.round(baseDamage * mult * frozenBonus * (isCrit ? 1.5 : 1));
    totalHits += 1;
    dailyHits += 1;
    score += pts;

    nodes.forEach(n => {
      const dx = n.x - x;
      const dy = n.y - y;
      const dist = Math.hypot(dx, dy) + 1;
      if (dist < 145) {
        const falloff = 1 - dist / 145;
        n.ox -= (impulseX * falloff) / n.mass;
        n.oy -= (impulseY * falloff) / n.mass;
      }
    });

    if (frozenBonus > 1) {
      addParticles(x, y, 14, '#7dd3fc', 8, 5);
      addFloater(x, y - 16, `SHATTER +${pts}!`, '#38bdf8');
    } else {
      addParticles(x, y, 10, '#f8fafc', 6, 4);
      addFloater(x, y - 12, `+${pts}`, isCrit ? '#f43f5e' : '#fbbf24');
    }

    if (Math.random() < 0.22 && quipTimer <= 0) {
      quipText = QUIPS[Math.floor(Math.random() * QUIPS.length)];
      quipTimer = 105;
    }

    if (elComboBanner && elComboNum) {
      elComboNum.textContent = `${combo}x`;
      elComboBanner.classList.add('show');
    }

    checkUnlocks();
    checkAchievements();
    updateUI();
    saveState();
  }

  function explodeAt(x, y, radius = 170, force = 26, color = '#fb923c') {
    window.SoundFX.boom();
    shake = Math.max(shake, 14);
    hitStop = 3;
    shockwaves.push({ x, y, r: 10, maxR: radius, color, life: 1 });
    addParticles(x, y, 28, color, 10, 5);
    addParticles(x, y, 18, '#fef08a', 7, 3.5);

    let hitAny = false;
    nodes.forEach(n => {
      const dx = n.x - x;
      const dy = n.y - y;
      const dist = Math.hypot(dx, dy) + 0.01;
      if (dist < radius) {
        const push = ((1 - dist / radius) * force) / n.mass;
        n.ox -= (dx / dist) * push;
        n.oy -= (dy / dist) * push - 5;
        hitAny = true;
      }
    });
    if (hitAny) registerHit(x, y, 35, 0, -6, true);
  }

  function useWeaponDown(x, y) {
    window.SoundFX.ensure();
    if (currentWeapon === 'grab') {
      let best = null;
      let bestD = 72;
      nodes.forEach(n => {
        const d = Math.hypot(n.x - x, n.y - y);
        if (d < bestD) { bestD = d; best = n; }
      });
      grabbedNode = best;
      if (grabbedNode) window.SoundFX.hit(0.6);
      return;
    }

    if (currentWeapon === 'snowball') {
      const head = nodes[1];
      const ang = Math.atan2(head.y - y, head.x - x);
      if (Math.hypot(head.x - x, head.y - y) < 90) {
        window.SoundFX.hit(1.0);
        shake = Math.max(shake, 4);
        registerHit(x, y, 12, (head.x - x) * 0.28, -9);
      } else {
        projectiles.push({ type: 'snowball', x, y, vx: Math.cos(ang) * 18, vy: Math.sin(ang) * 18, r: 12, life: 90 });
        window.SoundFX.hit(0.5);
      }
      return;
    }

    if (currentWeapon === 'bat') {
      const target = nodes[1];
      const dir = x < target.x ? 1 : -1;
      shockwaves.push({ x, y, r: 8, maxR: 95, color: '#f43f5e', life: 0.9 });
      addParticles(x, y, 16, '#fb7185', 8, 4);
      window.SoundFX.hit(1.6);
      shake = Math.max(shake, 9);
      hitStop = 2;
      registerHit(x, y, 25, dir * 24, -14, true);
      return;
    }

    if (currentWeapon === 'bomb') {
      projectiles.push({ type: 'bomb', x, y, vx: (nodes[1].x - x) * 0.04, vy: -6, r: 15, fuse: 45 });
      window.SoundFX.hit(0.7);
      return;
    }

    if (currentWeapon === 'gift') {
      projectiles.push({ type: 'gift', x, y, vx: (nodes[1].x - x) * 0.045, vy: -8, r: 16, fuse: 36 });
      window.SoundFX.bell();
      return;
    }

    if (currentWeapon === 'icicle') {
      for (let i = -2; i <= 2; i++) {
        projectiles.push({
          type: 'icicle',
          x: Math.max(30, Math.min(W - 30, x + i * 32 + (Math.random() - 0.5) * 12)),
          y: -20 - Math.abs(i) * 24,
          vx: 0, vy: 15 + Math.random() * 4,
          r: 10, life: 120
        });
      }
      window.SoundFX.freeze();
      return;
    }

    if (currentWeapon === 'hammer') {
      window.SoundFX.bell();
      explodeAt(x, y, 155, 22, '#fbbf24');
      return;
    }

    if (currentWeapon === 'freeze') {
      freezeTimer = 210;
      window.SoundFX.freeze();
      shockwaves.push({ x: nodes[1].x, y: nodes[1].y, r: 10, maxR: 130, color: '#38bdf8', life: 1 });
      addParticles(nodes[1].x, nodes[1].y, 26, '#bae6fd', 6, 4);
      addFloater(nodes[1].x, nodes[1].y - 50, 'FROZEN! 2X DMG', '#38bdf8');
      return;
    }

    if (currentWeapon === 'laser') {
      lasers.push({ x, life: 22 });
      window.SoundFX.boom();
      shake = Math.max(shake, 11);
      addParticles(x, H - 28, 22, '#fef08a', 9, 4);
      let struck = false;
      nodes.forEach(n => {
        if (Math.abs(n.x - x) < 62) {
          n.oy += 18 / n.mass;
          n.ox += (Math.random() - 0.5) * 14;
          struck = true;
        }
      });
      if (struck) registerHit(x, nodes[1].y, 40, 0, -18, true);
      return;
    }

    if (currentWeapon === 'rocket') {
      projectiles.push({ type: 'rocket', x, y, vx: 0, vy: -8, r: 11, life: 110 });
      window.SoundFX.hit(0.9);
      return;
    }

    if (currentWeapon === 'blackhole') {
      vortexCount += 1;
      blackHoles.push({ x, y, life: 140, r: 22 });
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
    pointer.down = true;
    useWeaponDown(p.x, p.y);
  });

  canvas.addEventListener('pointermove', (e) => {
    const p = getPos(e);
    pointer.prevX = pointer.x;
    pointer.prevY = pointer.y;
    pointer.x = p.x;
    pointer.y = p.y;
  });

  const endPointer = () => {
    if (grabbedNode) {
      const vx = Math.max(-35, Math.min(35, (pointer.x - pointer.prevX) * 1.6));
      const vy = Math.max(-35, Math.min(35, (pointer.y - pointer.prevY) * 1.6));
      grabbedNode.ox = grabbedNode.x - vx;
      grabbedNode.oy = grabbedNode.y - vy;
      if (Math.hypot(vx, vy) > 10) {
        window.SoundFX.hit(1.1);
        registerHit(grabbedNode.x, grabbedNode.y, 15, vx * 0.4, vy * 0.4);
      }
      grabbedNode = null;
    }
    pointer.down = false;
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.key >= '1' && e.key <= '9') {
      const idx = parseInt(e.key, 10) - 1;
      const w = WEAPONS[idx];
      if (w && (unlockedSet.has(w.id) || totalHits >= w.req)) {
        currentWeapon = w.id;
        grabbedNode = null;
        renderWeaponDock();
      }
    } else if (e.key === 'r' || e.key === 'R') {
      spawnSnowman();
      showToast(I18N.freshBuilt);
    } else if (e.key === 'm' || e.key === 'M') {
      if (btnMute) btnMute.click();
    }
  });

  function step() {
    if (hitStop > 0) { hitStop -= 1; return; }
    if (comboTimer > 0) {
      comboTimer -= 1;
      if (comboTimer === 0) {
        combo = 0;
        if (elComboBanner) elComboBanner.classList.remove('show');
      }
    }
    if (freezeTimer > 0) freezeTimer -= 1;
    if (quipTimer > 0) quipTimer -= 1;
    if (shake > 0.2) shake *= 0.85; else shake = 0;

    if (pointer.down && currentWeapon === 'blower') {
      blowerTick++;
      const target = nodes[1];
      const ang = Math.atan2(target.y - pointer.y, target.x - pointer.x);
      addParticles(pointer.x, pointer.y, 3, '#e0f2fe', 11, 3.5);
      nodes.forEach(n => {
        const dx = n.x - pointer.x;
        const dy = n.y - pointer.y;
        const d = Math.hypot(dx, dy) + 1;
        if (d < 280) {
          const f = (1 - d / 280) * 3.2;
          n.ox -= Math.cos(ang) * f;
          n.oy -= Math.sin(ang) * f - 0.5;
        }
      });
      if (blowerTick % 10 === 0) {
        window.SoundFX.hit(0.45);
        registerHit(target.x, target.y, 8, Math.cos(ang) * 4, -2);
      }
    }

    for (let i = blackHoles.length - 1; i >= 0; i--) {
      const bh = blackHoles[i];
      bh.life -= 1;
      nodes.forEach(n => {
        const dx = bh.x - n.x;
        const dy = bh.y - n.y;
        const d = Math.hypot(dx, dy) + 1;
        const pull = Math.min(3.4, 240 / (d + 30));
        n.ox -= (dx / d) * pull + (-dy / d) * 1.1;
        n.oy -= (dy / d) * pull + (dx / d) * 1.1;
      });
      if (bh.life % 14 === 0) registerHit(bh.x, bh.y, 12, 0, 0);
      if (bh.life <= 0) {
        explodeAt(bh.x, bh.y, 210, 30, '#a855f7');
        blackHoles.splice(i, 1);
      }
    }

    for (let i = lasers.length - 1; i >= 0; i--) {
      lasers[i].life -= 1;
      if (lasers[i].life <= 0) lasers.splice(i, 1);
    }

    const gravity = freezeTimer > 0 ? 0.25 : 0.52;
    const damping = freezeTimer > 0 ? 0.92 : 0.985;
    nodes.forEach(n => {
      if (n === grabbedNode) {
        n.ox = n.x; n.oy = n.y;
        n.x += (pointer.x - n.x) * 0.45;
        n.y += (pointer.y - n.y) * 0.45;
        return;
      }
      const vx = (n.x - n.ox) * damping;
      const vy = (n.y - n.oy) * damping;
      n.ox = n.x; n.oy = n.y;
      n.x += vx; n.y += vy + gravity;
    });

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

      const floorY = H - 22;
      nodes.forEach(n => {
        const vx = n.x - n.ox, vy = n.y - n.oy;
        const bounce = 0.62;
        let slammed = false;
        if (n.x < n.r + 10) { n.x = n.r + 10; n.ox = n.x + vx * bounce; if (Math.abs(vx) > 12) slammed = true; }
        if (n.x > W - n.r - 10) { n.x = W - n.r - 10; n.ox = n.x + vx * bounce; if (Math.abs(vx) > 12) slammed = true; }
        if (n.y < n.r + 10) { n.y = n.r + 10; n.oy = n.y + vy * bounce; if (Math.abs(vy) > 12) slammed = true; }
        if (n.y > floorY - n.r) {
          n.y = floorY - n.r;
          n.oy = n.y + vy * bounce;
          n.ox = n.x - vx * 0.88;
          if (Math.abs(vy) > 14) slammed = true;
        }
        if (slammed && (n.id === 'head' || n.id === 'torso')) {
          window.SoundFX.hit(1.1);
          shake = Math.max(shake, 6);
          registerHit(n.x, n.y, 18, 0, 0);
        }
      });
    }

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
            explodeAt(p.x, p.y, 130, 18, '#34d399');
            for (let k = 0; k < 4; k++) {
              projectiles.push({
                type: 'minigift', x: p.x, y: p.y - 6,
                vx: (k - 1.5) * 5.2, vy: -8 - Math.random() * 4,
                r: 9, fuse: 22 + k * 6
              });
            }
          } else {
            explodeAt(p.x, p.y, p.type === 'minigift' ? 125 : 185, p.type === 'minigift' ? 19 : 28, p.type === 'minigift' ? '#f43f5e' : '#f97316');
          }
          projectiles.splice(i, 1);
        }
        continue;
      }

      if (p.type === 'rocket') {
        const target = nodes[1];
        const ang = Math.atan2(target.y - p.y, target.x - p.x);
        p.vx += Math.cos(ang) * 1.1;
        p.vy += Math.sin(ang) * 1.1;
        const spd = Math.hypot(p.vx, p.vy);
        if (spd > 15) { p.vx = (p.vx / spd) * 15; p.vy = (p.vy / spd) * 15; }
        p.x += p.vx; p.y += p.vy; p.life -= 1;
        addParticles(p.x, p.y, 2, '#f43f5e', 2.5, 3);
        if (Math.hypot(target.x - p.x, target.y - p.y) < 42 || p.life <= 0) {
          explodeAt(p.x, p.y, 195, 27, '#ec4899');
          addParticles(p.x, p.y, 24, '#34d399', 11, 4);
          projectiles.splice(i, 1);
        }
        continue;
      }

      p.x += p.vx; p.y += p.vy; p.life -= 1;
      let hit = false;
      for (const n of nodes) {
        if (Math.hypot(n.x - p.x, n.y - p.y) < n.r + p.r) {
          window.SoundFX.hit(p.type === 'icicle' ? 1.3 : 0.95);
          shake = Math.max(shake, p.type === 'icicle' ? 6 : 4);
          registerHit(p.x, p.y, p.type === 'icicle' ? 20 : 12, p.vx * 0.7, p.vy * 0.7, p.type === 'icicle');
          hit = true;
          break;
        }
      }
      if (hit || p.life <= 0 || p.y > H) {
        if (!hit && p.type === 'icicle') addParticles(p.x, Math.min(p.y, H - 24), 6, '#bae6fd', 4, 3);
        projectiles.splice(i, 1);
      }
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
      fl.y += fl.vy; fl.life -= 0.025;
      if (fl.life <= 0) floaters.splice(i, 1);
    }

    bgSnow.forEach(s => {
      s.x += s.vx; s.y += s.vy;
      if (s.y > H) { s.y = -5; s.x = Math.random() * W; }
      if (s.x < 0) s.x = W;
      if (s.x > W) s.x = 0;
    });
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.75, '#1e293b');
    grad.addColorStop(1, '#1e3a5f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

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
      ctx.fillStyle = lightColors[i % lightColors.length];
      ctx.beginPath();
      ctx.arc(t * W, 24 + Math.sin(t * Math.PI) * 14, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Falling snow
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    bgSnow.forEach(s => {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Snowy floor
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, H - 22, W, 22);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, H - 22, W, 6);

    // Orbital Star Lasers
    lasers.forEach(l => {
      const alpha = l.life / 22;
      ctx.fillStyle = `rgba(251, 191, 36, ${alpha * 0.32})`;
      ctx.fillRect(l.x - 36, 0, 72, H - 22);
      ctx.fillStyle = `rgba(254, 249, 195, ${alpha * 0.9})`;
      ctx.fillRect(l.x - 10, 0, 20, H - 22);
    });

    // Black holes
    blackHoles.forEach(bh => {
      const g = ctx.createRadialGradient(bh.x, bh.y, 4, bh.x, bh.y, 48);
      g.addColorStop(0, '#020617');
      g.addColorStop(0.55, 'rgba(168,85,247,0.85)');
      g.addColorStop(1, 'rgba(168,85,247,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bh.x, bh.y, 48, 0, Math.PI * 2);
      ctx.fill();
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

    const [base, torso, head, lhand, rhand, hat] = nodes;
    ctx.strokeStyle = currentSkin === 'cyber' ? '#38bdf8' : '#78350f';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(torso.x, torso.y); ctx.lineTo(lhand.x, lhand.y);
    ctx.moveTo(torso.x, torso.y); ctx.lineTo(rhand.x, rhand.y);
    ctx.stroke();

    const snowColor = freezeTimer > 0 ? '#bae6fd' : (currentSkin === 'cyber' ? '#dbeafe' : '#f8fafc');
    const snowStroke = freezeTimer > 0 ? '#38bdf8' : (currentSkin === 'cyber' ? '#0284c7' : '#cbd5e1');
    [base, torso, head].forEach(part => {
      ctx.fillStyle = snowColor;
      ctx.strokeStyle = snowStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(part.x, part.y, part.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Scarf / Belt
    ctx.strokeStyle = currentSkin === 'cyber' ? '#a855f7' : '#e11d48';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(torso.x - 20, torso.y - 22);
    ctx.quadraticCurveTo(torso.x, torso.y - 12, torso.x + 20, torso.y - 22);
    ctx.stroke();

    ctx.fillStyle = currentSkin === 'cyber' ? '#38bdf8' : '#0f172a';
    [-8, 6, 18].forEach(dy => {
      ctx.beginPath();
      ctx.arc(torso.x, torso.y + dy, 3.6, 0, Math.PI * 2);
      ctx.fill();
    });

    const headAng = Math.atan2(hat.y - head.y, hat.x - head.x) + Math.PI / 2;
    ctx.save();
    ctx.translate(head.x, head.y);
    ctx.rotate(headAng);
    if (currentSkin === 'cyber') {
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(-14, -8, 28, 8);
    } else if (combo >= 5) {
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

    // Hat by skin
    ctx.save();
    ctx.translate(hat.x, hat.y);
    ctx.rotate(headAng);
    if (currentSkin === 'santa') {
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
      ctx.fillStyle = 'rgba(56, 189, 248, 0.26)';
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.lineWidth = 3;
      ctx.fillRect(torso.x - 54, head.y - 34, 108, 170);
      ctx.strokeRect(torso.x - 54, head.y - 34, 108, 170);
    }

    if (quipTimer > 0 && quipText) {
      ctx.font = 'bold 13px sans-serif';
      const tw = ctx.measureText(quipText).width + 20;
      const bx = Math.max(12, Math.min(W - tw - 12, head.x - tw / 2));
      const by = Math.max(36, head.y - 68);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 28, 10);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillText(quipText, bx + 10, by + 18);
    }

    projectiles.forEach(p => {
      if (p.type === 'snowball') {
        ctx.fillStyle = '#f8fafc';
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

    particles.forEach(pt => {
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.font = '900 18px sans-serif';
    floaters.forEach(fl => {
      ctx.globalAlpha = Math.max(0, fl.life);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x - 16, fl.y);
    });
    ctx.globalAlpha = 1;

    if (totalHits === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = '700 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(I18N.hintStart, W / 2, 74);
      ctx.textAlign = 'left';
    }

    ctx.restore();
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
      { label: 'TOTAL HITS', val: totalHits.toLocaleString(), color: '#38bdf8', x: 540 }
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
    g.fillText(`Weapons Unlocked: ${unlockedSet.size}/12   •   Achievements: ${achSet.size}/8`, 54, 342);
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
    btnReset.addEventListener('click', () => { spawnSnowman(); showToast(I18N.freshBuilt); });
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
      const viralUrl = `${baseUrl}?from=${encodeURIComponent(nick)}&target=${Math.max(100, score)}`;
      const text = `☃️ I scored ${score.toLocaleString()} pts (${bestCombo}x combo) in Snowman Smash! Think you can beat me? Play my challenge link: ${viralUrl}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast('Challenge link copied! Send it to friends to beat your score.')).catch(() => showToast(text));
      } else showToast(text);
    });
  }
  if (btnPoster) {
    btnPoster.addEventListener('click', exportScorePoster);
  }

  window.addEventListener('resize', resize);
  resize();
  renderSkins();
  renderWeaponDock();
  renderAchievements();
  updateUI();
  loop();
})();
