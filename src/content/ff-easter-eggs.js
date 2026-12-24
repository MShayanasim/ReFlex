// ff-easter-eggs.js — Lightweight, edge-case-hardened Easter Eggs for ReFlex
// Includes:
//   1. Late-Night Greeting (12:00 AM - 3:59 AM, once per local calendar night)
//   2. Native UI Toggle Guilt-Trip (Wiggle + light-mode-safe Toast; keeps "ReFlex" label intact)
//   3. Flex Runner — Skin A: 1-Bit FASTian Sprint (zero-blur HTML DOM text + exact-DPR pixel art)
//      with incoming animated Point Bus, tall Strict Teacher, aerial Pop Quiz (duck with Down),
//      on Empty Marks & HTTP 5xx server-down HTML pages.

(function () {
    'use strict';

    // ── EE_PURE_HELPERS_START ──
    const LATE_NIGHT_START_HOUR = 0; // 12:00 AM inclusive
    const LATE_NIGHT_END_HOUR = 4;   // 4:00 AM exclusive (00:00 - 03:59)

    const TOGGLE_OFF_MESSAGES = [
        'Heading back to 2014 Flex? Brave choice, soldier.',
        'Leaving ReFlex? Good luck navigating those endless stacked tables.',
        "Back to classic Bootstrap Flex? Don't say we didn't warn you."
    ];

    const TOGGLE_ON_MESSAGES = [
        'Thought so. Welcome back to ReFlex.',
        'Missed the clean tabs already? Welcome back.',
        'Back to civilization. Welcome back to ReFlex.'
    ];

    const DINO_JUMP_VY = 11.8;
    const DINO_GRAVITY = 0.64;
    const DINO_FAST_FALL_GRAVITY = 1.36;
    const DINO_STAND_W = 26;
    const DINO_STAND_H = 36;
    const DINO_DUCK_W = 34;
    const DINO_DUCK_H = 21;
    const DINO_PLAYER_X = 56;
    const DINO_BUS_SPEED_MULT = 1.32;

    const CRASH_ROASTS = {
        fgrade:  { stamp: 'REPEAT NEXT SEM',       roast: 'Sessionals showed zero mercy.' },
        server:  { stamp: 'HTTP 503 \u00B7 FLEX DOWN', roast: 'Crashed right during course registration.' },
        gate:    { stamp: 'DEBARRED \u00B7 79.4%', roast: 'Attendance dropped below 80%. See Academic Office.' },
        lab:     { stamp: 'SEGFAULT \u00B7 CORE DUMPED', roast: 'Code broke 2 mins before lab submission.' },
        teacher: { stamp: 'ZERO GRACE MARKS',      roast: 'Strict instructor caught you lacking.' },
        bus:     { stamp: 'HIT BY POINT BUS',      roast: 'Chased the point bus and the bus won.' },
        aerial:  { stamp: 'SURPRISE POP QUIZ',     roast: 'Worth 5% absolute. Should\u2019ve ducked (\u2193).' }
    };

    const OBSTACLE_SPECS = {
        fgrade:  { kind: 'fgrade',  w: 27, h: 36, aboveGround: 0,  speedMult: 1 },
        server:  { kind: 'server',  w: 26, h: 40, aboveGround: 0,  speedMult: 1 },
        gate:    { kind: 'gate',    w: 34, h: 32, aboveGround: 0,  speedMult: 1 },
        lab:     { kind: 'lab',     w: 34, h: 28, aboveGround: 0,  speedMult: 1 },
        teacher: { kind: 'teacher', w: 39, h: 54, aboveGround: 0,  speedMult: 1 },
        bus:     { kind: 'bus',     w: 78, h: 38, aboveGround: 0,  speedMult: DINO_BUS_SPEED_MULT },
        aerial:  { kind: 'aerial',  w: 42, h: 27, aboveGround: 26, speedMult: 1 }
    };

    function isLateNightHour(hour) {
        return typeof hour === 'number' && Number.isFinite(hour) && hour >= LATE_NIGHT_START_HOUR && hour < LATE_NIGHT_END_HOUR;
    }

    function getLocalDateKey(date) {
        const d = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function formatLateNightClock(date) {
        const d = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
        const rawH = d.getHours();
        const h12 = rawH % 12 || 12;
        const mins = String(d.getMinutes()).padStart(2, '0');
        const suffix = rawH < 12 ? 'AM' : 'PM';
        return `${h12}:${mins} ${suffix}`;
    }

    function pickLateNightMessage(date, seed) {
        const d = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
        const clock = formatLateNightClock(d);
        const pool = [
            `\u{1F319} ${clock} Flex check? Go sleep \u2014 your marks will still be there at 8 AM.`,
            `\u2615 Still up at ${clock}? So is that 11:59 PM deadline you're thinking about.`,
            `\u{1F989} Late-night Flex check detected. Your 8:30 AM lecture is silently judging you.`,
            `\u2728 Refreshing Flex at ${clock} won't make the marks upload faster.`,
            `\u{1F319} Checking Flex at ${clock} is peak FAST energy. Drink some water.`
        ];
        const idx = (typeof seed === 'number' && Number.isFinite(seed)
            ? Math.abs(Math.floor(seed))
            : (d.getDate() + d.getMinutes())) % pool.length;
        return pool[idx];
    }

    function getToggleGuiltAction(isEnabled, state) {
        const st = state && typeof state === 'object' ? state : { turnedOffInSession: false, offIndex: 0, onIndex: 0 };
        if (!isEnabled) {
            st.turnedOffInSession = true;
            const idx = Math.abs(Number(st.offIndex) || 0) % TOGGLE_OFF_MESSAGES.length;
            st.offIndex = (idx + 1) % TOGGLE_OFF_MESSAGES.length;
            return {
                shouldToast: true,
                message: TOGGLE_OFF_MESSAGES[idx],
                labelText: 'ReFlex',
                revertLabelMs: 0,
                wiggle: true
            };
        }
        if (st.turnedOffInSession) {
            st.turnedOffInSession = false;
            const idx = Math.abs(Number(st.onIndex) || 0) % TOGGLE_ON_MESSAGES.length;
            st.onIndex = (idx + 1) % TOGGLE_ON_MESSAGES.length;
            return {
                shouldToast: true,
                message: TOGGLE_ON_MESSAGES[idx],
                labelText: 'ReFlex',
                revertLabelMs: 0,
                wiggle: true
            };
        }
        return {
            shouldToast: false,
            message: '',
            labelText: 'ReFlex',
            revertLabelMs: 0,
            wiggle: false
        };
    }

    function detectServerDownPage(docInfo) {
        if (!docInfo || typeof docInfo !== 'object') {
            return { isServerDown: false, badge: '' };
        }
        const pathname = String(docInfo.pathname || '').toLowerCase();
        if (docInfo.isCloudflareChallenge === true) return { isServerDown: false, badge: '' };
        if (pathname.startsWith('/cdn-cgi/')) return { isServerDown: false, badge: '' };
        if (docInfo.hasPortalShell === true) return { isServerDown: false, badge: '' };
        if (docInfo.hasLoginForm === true) return { isServerDown: false, badge: '' };
        if (docInfo.hasPdfEmbed === true) return { isServerDown: false, badge: '' };

        const title = String(docInfo.title || '');
        const bodyText = String(docInfo.bodyText || '');
        const combined = `${title}\n${bodyText}`.trim();
        if (combined.length < 15) return { isServerDown: false, badge: '' };

        if (/just a moment|attention required!?\s*\|\s*cloudflare|checking your browser|enable javascript and cookies to continue/i.test(combined)) {
            return { isServerDown: false, badge: '' };
        }

        const sample = combined.slice(0, 2500);
        const codeMatch = sample.match(/\b(500|502|503|504|520|521|522|523|524|525|526)\b/);
        const hasKeyword = /internal server error|bad gateway|service unavailable|gateway time-?out|web server is down|connection timed out|origin is unreachable|ssl handshake failed|a timeout occurred|http error|error\s+5[02]\d|web server received an invalid response|server error/i.test(sample);
        if (codeMatch && hasKeyword) {
            return { isServerDown: true, badge: `HTTP ${codeMatch[1]}` };
        }

        if (/server error in ['"]\/['"] application|the service is unavailable\.|runtime error[\s\S]{0,120}(application error|customerrors)/i.test(sample)) {
            return { isServerDown: true, badge: 'Server Error' };
        }

        return { isServerDown: false, badge: '' };
    }

    function getCrashRoast(kind) {
        return CRASH_ROASTS[kind] || CRASH_ROASTS.fgrade;
    }

    function getObstacleSpec(kind) {
        const base = OBSTACLE_SPECS[kind] || OBSTACLE_SPECS.fgrade;
        return { kind: base.kind, w: base.w, h: base.h, aboveGround: base.aboveGround, speedMult: base.speedMult };
    }

    function canSpawnFastBus(obstacles, viewWidth) {
        if (!Array.isArray(obstacles) || obstacles.length === 0) return true;
        const vw = typeof viewWidth === 'number' && Number.isFinite(viewWidth) && viewWidth > 0 ? viewWidth : 640;
        let rightmost = -Infinity;
        for (let i = 0; i < obstacles.length; i++) {
            const x = obstacles[i] && typeof obstacles[i].x === 'number' ? obstacles[i].x : -Infinity;
            if (x > rightmost) rightmost = x;
        }
        return rightmost < vw * 0.44;
    }

    function computeDinoSpeed(score) {
        const s = typeof score === 'number' && Number.isFinite(score) && score > 0 ? score : 0;
        return Math.min(8.6, 4.8 + s * 0.012);
    }

    function computeObstacleMinGap(speed) {
        const spd = typeof speed === 'number' && Number.isFinite(speed) && speed > 0 ? speed : 4.8;
        return Math.max(185, Math.round(spd * 37));
    }

    function getPlayerHitbox(state) {
        if (state && state.ducking && state.onGround) {
            return {
                x: DINO_PLAYER_X + 3,
                w: DINO_DUCK_W - 6,
                bottom: 0,
                top: DINO_DUCK_H - 3
            };
        }
        const yOff = state && typeof state.yOffset === 'number' ? state.yOffset : 0;
        return {
            x: DINO_PLAYER_X + 4,
            w: DINO_STAND_W - 8,
            bottom: yOff,
            top: yOff + DINO_STAND_H - 4
        };
    }

    function checkDinoCollision(playerBox, obstacle, inset) {
        const pad = typeof inset === 'number' && Number.isFinite(inset) ? inset : 4;
        const above = obstacle && typeof obstacle.aboveGround === 'number' ? obstacle.aboveGround : 0;
        const ox1 = obstacle.x + pad;
        const ox2 = obstacle.x + obstacle.w - pad;
        const oyBottom = above + 2;
        const oyTop = above + obstacle.h - pad;
        return (
            playerBox.x < ox2 &&
            playerBox.x + playerBox.w > ox1 &&
            playerBox.bottom < oyTop &&
            playerBox.top > oyBottom
        );
    }

    const MILESTONE_MESSAGES = {
        100: 'QUIZ PASSED!',
        200: 'LAB SUBMITTED',
        300: 'ATTENDANCE SAFE',
        400: 'SESSIONALS SURVIVED',
        500: 'POINT BUS CAUGHT',
        600: 'FLEX STAYED UP',
        700: "DEAN'S LIST!",
        800: 'SEMESTER CONQUERED',
        900: 'FINAL BOSS AHEAD',
        1000: "RECTOR'S LIST!",
        2000: 'HOW ARE U STILL ALIVE?!',
        3000: 'OKAY, SERIOUSLY... SLEEP!',
        4000: 'FLEX ADMIN CALLED. STOP.',
        5000: 'LEGEND. GO GET CHAI.'
    };
    const ENDGAME_MILESTONES = ['GRADUATION READY', 'FAST SURVIVOR', '4.00 ENERGY', 'TOUCH GRASS'];

    function getMilestoneMessage(score) {
        if (MILESTONE_MESSAGES[score]) return MILESTONE_MESSAGES[score];
        if (score > 1000 && score % 100 === 0) {
            const idx = Math.floor((score - 1100) / 100) % ENDGAME_MILESTONES.length;
            return ENDGAME_MILESTONES[(idx + ENDGAME_MILESTONES.length) % ENDGAME_MILESTONES.length];
        }
        return `+${score}`;
    }

    function createDinoState(bestScore) {
        const safeBest = typeof bestScore === 'number' && Number.isFinite(bestScore) && bestScore > 0
            ? Math.floor(bestScore)
            : 0;
        return {
            status: 'idle', // 'idle' | 'playing' | 'paused' | 'over'
            yOffset: 0,
            vy: 0,
            onGround: true,
            ducking: false,
            obstacles: [],
            particles: [],
            distance: 0,
            score: 0,
            best: safeBest,
            initialBest: safeBest,
            newBestAnnounced: false,
            speed: computeDinoSpeed(0),
            jumpBufferMs: 0,
            nextSpawnDist: 220,
            time: 0,
            flashTimer: 0,
            isNewBestFlash: false,
            milestoneText: '',
            pendingMilestone: '',
            gameOverAt: 0,
            lastHitKind: 'fgrade'
        };
    }

    function addDustParticles(state, x, yOff, count) {
        if (!state || !Array.isArray(state.particles)) return;
        for (let i = 0; i < count; i++) {
            state.particles.push({
                x: x + (Math.random() - 0.5) * 14,
                yOff: yOff + Math.random() * 5,
                vx: -1.4 - Math.random() * 2.2,
                vy: 0.4 + Math.random() * 1.4,
                life: 1
            });
        }
    }

    function stepDinoRunner(state, rawDt, spawnFactory) {
        if (!state || state.status !== 'playing') return state;
        const dt = typeof rawDt === 'number' && Number.isFinite(rawDt)
            ? Math.min(Math.max(rawDt, 0), 2.5)
            : 1;
        if (dt === 0) return state;

        state.time += dt;
        const dtMs = dt * (1000 / 60);
        if (state.jumpBufferMs > 0) {
            state.jumpBufferMs = Math.max(0, state.jumpBufferMs - dtMs);
        }
        if (state.flashTimer > 0) {
            state.flashTimer = Math.max(0, state.flashTimer - dt);
            if (state.flashTimer === 0 && state.pendingMilestone) {
                state.milestoneText = state.pendingMilestone;
                state.pendingMilestone = '';
                state.isNewBestFlash = false;
                state.flashTimer = 60;
            }
        }

        // Execute buffered jump as soon as grounded
        if (state.jumpBufferMs > 0 && state.onGround) {
            state.vy = DINO_JUMP_VY;
            state.onGround = false;
            state.jumpBufferMs = 0;
            addDustParticles(state, DINO_PLAYER_X + 12, 0, 5);
        }

        // Vertical physics (yOffset >= 0 above ground)
        if (!state.onGround || state.vy > 0) {
            const gravity = state.ducking && !state.onGround ? DINO_FAST_FALL_GRAVITY : DINO_GRAVITY;
            state.yOffset += state.vy * dt;
            state.vy -= gravity * dt;
            if (state.yOffset <= 0) {
                state.yOffset = 0;
                state.vy = 0;
                if (!state.onGround) addDustParticles(state, DINO_PLAYER_X + 12, 0, 5);
                state.onGround = true;
            }
        }

        // Distance, speed, score & milestone flash
        const prevScore = state.score;
        state.speed = computeDinoSpeed(state.score);
        const movePx = state.speed * dt;
        state.distance += movePx;
        state.score = Math.floor(state.distance / 32);
        if (state.score > state.best) {
            state.best = state.score;
        }
        const prevBucket = Math.floor(prevScore / 100);
        const currBucket = Math.floor(state.score / 100);
        const crossedMilestone = currBucket > prevBucket && currBucket > 0;
        const milestoneMsg = crossedMilestone ? getMilestoneMessage(currBucket * 100) : '';

        if (state.score > state.initialBest && state.initialBest >= 50 && !state.newBestAnnounced) {
            state.newBestAnnounced = true;
            state.flashTimer = 72;
            state.isNewBestFlash = true;
            state.milestoneText = 'NEW HIGH SCORE!';
            if (milestoneMsg) {
                state.pendingMilestone = milestoneMsg;
            }
        } else if (milestoneMsg) {
            if (state.isNewBestFlash && state.flashTimer > 0) {
                state.pendingMilestone = milestoneMsg;
            } else {
                state.flashTimer = 60;
                state.isNewBestFlash = false;
                state.milestoneText = milestoneMsg;
            }
        }

        // Dust particles
        if (Array.isArray(state.particles)) {
            for (let i = state.particles.length - 1; i >= 0; i--) {
                const p = state.particles[i];
                p.x += p.vx * dt;
                p.yOff += p.vy * dt;
                p.life -= 0.055 * dt;
                if (p.life <= 0) state.particles.splice(i, 1);
            }
        }

        // Move obstacles (bus travels faster toward the player!) & check collisions
        const playerBox = getPlayerHitbox(state);
        for (let i = state.obstacles.length - 1; i >= 0; i--) {
            const obs = state.obstacles[i];
            const mult = typeof obs.speedMult === 'number' && obs.speedMult > 0 ? obs.speedMult : 1;
            obs.x -= movePx * mult;
            if (obs.x + obs.w < -24) {
                state.obstacles.splice(i, 1);
                continue;
            }
            if (checkDinoCollision(playerBox, obs, 4)) {
                state.status = 'over';
                state.lastHitKind = obs.kind || 'fgrade';
                addDustParticles(state, DINO_PLAYER_X + 14, state.yOffset + 14, 10);
                return state;
            }
        }

        // Distance-based spawning (independent of frame rate)
        state.nextSpawnDist -= movePx;
        if (state.nextSpawnDist <= 0 && typeof spawnFactory === 'function') {
            const spawned = spawnFactory(state);
            if (spawned && typeof spawned.obs === 'object' && spawned.obs) {
                state.obstacles.push(spawned.obs);
            }
            const minGap = computeObstacleMinGap(state.speed);
            const extra = spawned && typeof spawned.extraGap === 'number' && Number.isFinite(spawned.extraGap)
                ? Math.max(0, spawned.extraGap)
                : 0;
            state.nextSpawnDist = minGap + extra;
        }

        return state;
    }
    // ── EE_PURE_HELPERS_END ──

    // ── Runtime State ────────────────────────────────────────────────────────
    const NIGHT_STORAGE_KEY = 'ff_ee_night_seen_date';
    const DINO_BEST_KEY = 'ff_ee_dino_best';
    const GAME_OVER_COOLDOWN_MS = 280;

    let _inited = false;
    let _storageSyncBound = false;
    let _nightTimer = null;
    let _nightVisHandler = null;
    let _wiggleTimer = null;
    let _domReadyBound = false;
    let _serverDownUrl = null;
    let _toggleState = { turnedOffInSession: false, offIndex: 0, onIndex: 0 };

    let _game = null;
    let _bestScore = 0;
    let _bestLoaded = false;

    function isUiEnabled() {
        try { return localStorage.getItem('ff_ui_enabled') !== 'false'; }
        catch (e) { return true; }
    }

    function isCloudflare() {
        try { return Boolean(window.ffIsCloudflareChallenge && window.ffIsCloudflareChallenge()); }
        catch (e) { return false; }
    }

    function isReducedMotion() {
        try {
            return typeof window.matchMedia === 'function'
                && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch (e) { return false; }
    }

    function isDarkMode() {
        try { return document.documentElement.classList.contains('ff-dark'); }
        catch (e) { return false; }
    }

    function safeStorageGet(store, key) {
        try { return store ? store.getItem(key) : null; }
        catch (e) { return null; }
    }

    function safeStorageSet(store, key, val) {
        try { if (store) store.setItem(key, val); }
        catch (e) {}
    }

    function isLoginPage() {
        try {
            const path = ((location.pathname || '') + (location.hash || '')).toLowerCase();
            if (path.includes('/login')) return true;
            return Boolean(document.querySelector('.m-login, input[type="password"]'));
        } catch (e) { return false; }
    }

    function syncHigherBestScore(raw) {
        const n = Number(raw);
        if (!Number.isFinite(n) || n <= 0) return;
        const clean = Math.floor(n);
        if (clean > _bestScore) {
            _bestScore = clean;
            safeStorageSet(window.localStorage, DINO_BEST_KEY, String(clean));
        }
        if (_game && _game.state) {
            const st = _game.state;
            if (_bestScore > st.best) st.best = _bestScore;
            if (_bestScore > st.initialBest && st.score < _bestScore) {
                st.initialBest = _bestScore;
                st.newBestAnnounced = false;
                if (st.isNewBestFlash) {
                    st.isNewBestFlash = false;
                    if (st.pendingMilestone) {
                        st.milestoneText = st.pendingMilestone;
                        st.pendingMilestone = '';
                        st.flashTimer = 60;
                    } else {
                        st.flashTimer = 0;
                        st.milestoneText = '';
                    }
                }
            }
            updateHud(_game);
        }
    }

    function bindBestScoreSyncListeners() {
        if (_storageSyncBound) return;
        _storageSyncBound = true;
        try {
            window.addEventListener('storage', (e) => {
                if (e && e.key === DINO_BEST_KEY) {
                    syncHigherBestScore(e.newValue);
                }
            });
        } catch (e) {}
        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged && typeof chrome.storage.onChanged.addListener === 'function') {
                chrome.storage.onChanged.addListener((changes, area) => {
                    if (area === 'local' && changes && changes[DINO_BEST_KEY]) {
                        syncHigherBestScore(changes[DINO_BEST_KEY].newValue);
                    }
                });
            }
        } catch (e) {}
    }

    function loadBestScore(cb) {
        if (_bestLoaded) {
            if (typeof cb === 'function') cb(_bestScore);
            return;
        }
        const applyBest = (raw) => {
            _bestLoaded = true;
            syncHigherBestScore(raw);
            if (typeof cb === 'function') cb(_bestScore);
        };

        const localFallback = safeStorageGet(window.localStorage, DINO_BEST_KEY);
        const localNum = Number(localFallback);
        if (Number.isFinite(localNum) && localNum > 0) _bestScore = Math.floor(localNum);

        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && typeof chrome.storage.local.get === 'function') {
                chrome.storage.local.get([DINO_BEST_KEY], (data) => {
                    if (chrome.runtime && chrome.runtime.lastError) {
                        applyBest(_bestScore);
                        return;
                    }
                    const val = data ? data[DINO_BEST_KEY] : null;
                    applyBest(val !== undefined && val !== null ? val : _bestScore);
                });
                return;
            }
        } catch (e) {}
        applyBest(_bestScore);
    }

    function saveBestScore(score) {
        const clean = Number.isFinite(score) && score > 0 ? Math.floor(score) : 0;
        if (clean <= 0) return;

        const localNum = Number(safeStorageGet(window.localStorage, DINO_BEST_KEY));
        const safeLocal = Number.isFinite(localNum) && localNum > 0 ? Math.floor(localNum) : 0;
        const target = Math.max(_bestScore, safeLocal, clean);

        if (target > _bestScore) {
            _bestScore = target;
        }
        if (target > safeLocal) {
            safeStorageSet(window.localStorage, DINO_BEST_KEY, String(target));
        }

        // Async read-max-write prevents an older tab from downgrading a newer tab's record
        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && typeof chrome.storage.local.get === 'function') {
                chrome.storage.local.get([DINO_BEST_KEY], (data) => {
                    if (chrome.runtime && chrome.runtime.lastError) return;
                    const storedNum = data ? Number(data[DINO_BEST_KEY]) : 0;
                    const safeStored = Number.isFinite(storedNum) && storedNum > 0 ? Math.floor(storedNum) : 0;
                    const finalBest = Math.max(target, safeStored);
                    if (finalBest > safeStored && typeof chrome.storage.local.set === 'function') {
                        chrome.storage.local.set({ [DINO_BEST_KEY]: finalBest }, () => {
                            if (chrome.runtime && chrome.runtime.lastError) { /* ignore */ }
                        });
                    }
                    if (finalBest > _bestScore) {
                        syncHigherBestScore(finalBest);
                    }
                });
            }
        } catch (e) {}
    }

    // ── 1. Late-Night Greeting (12:00 AM - 3:59 AM, Option A Whisper Toast) ──
    function clearNightTimer() {
        if (_nightTimer !== null) {
            clearTimeout(_nightTimer);
            _nightTimer = null;
        }
        if (_nightVisHandler) {
            document.removeEventListener('visibilitychange', _nightVisHandler);
            _nightVisHandler = null;
        }
    }

    function hasSeenNightGreetingToday(dateKey) {
        return (
            safeStorageGet(window.sessionStorage, NIGHT_STORAGE_KEY) === dateKey ||
            safeStorageGet(window.localStorage, NIGHT_STORAGE_KEY) === dateKey
        );
    }

    function markNightGreetingSeen(dateKey) {
        safeStorageSet(window.sessionStorage, NIGHT_STORAGE_KEY, dateKey);
        safeStorageSet(window.localStorage, NIGHT_STORAGE_KEY, dateKey);
    }

    function deferNightGreetingUntilVisible() {
        if (_nightVisHandler) return;
        _nightVisHandler = () => {
            if (document.visibilityState !== 'visible') return;
            document.removeEventListener('visibilitychange', _nightVisHandler);
            _nightVisHandler = null;
            maybeShowLateNightToast();
        };
        document.addEventListener('visibilitychange', _nightVisHandler);
    }

    function maybeShowLateNightToast() {
        clearNightTimer();
        if (!isUiEnabled() || isCloudflare() || isLoginPage()) return;
        if (document.getElementById('ff-ee-server-down')) return;

        const now = new Date();
        if (!isLateNightHour(now.getHours())) return;
        const dateKey = getLocalDateKey(now);
        if (hasSeenNightGreetingToday(dateKey)) return;

        if (document.visibilityState && document.visibilityState !== 'visible') {
            deferNightGreetingUntilVisible();
            return;
        }

        _nightTimer = setTimeout(() => {
            _nightTimer = null;
            if (!isUiEnabled() || isCloudflare() || isLoginPage()) return;
            if (document.getElementById('ff-ee-server-down')) return;
            if (typeof window.ffShowToast !== 'function') return;

            if (document.visibilityState && document.visibilityState !== 'visible') {
                deferNightGreetingUntilVisible();
                return;
            }

            const freshNow = new Date();
            if (!isLateNightHour(freshNow.getHours())) return;
            const freshKey = getLocalDateKey(freshNow);
            if (hasSeenNightGreetingToday(freshKey)) return;
            if (document.querySelector('.ff-toast')) return;

            window.ffShowToast(pickLateNightMessage(freshNow), 'info');
            markNightGreetingSeen(freshKey);
        }, 900);
    }

    // ── 2. Native UI Toggle Guilt-Trip (Wiggle + Toast, preserves "ReFlex" label) ──
    function onUiToggle(isEnabled, swEl) {
        if (isCloudflare()) return;

        if (_wiggleTimer !== null) {
            clearTimeout(_wiggleTimer);
            _wiggleTimer = null;
        }

        const action = getToggleGuiltAction(Boolean(isEnabled), _toggleState);

        if (action.wiggle && swEl && swEl.isConnected && !isReducedMotion()) {
            swEl.classList.remove('ff-ee-wiggle');
            void swEl.offsetWidth;
            swEl.classList.add('ff-ee-wiggle');
            _wiggleTimer = setTimeout(() => {
                _wiggleTimer = null;
                if (swEl.isConnected) swEl.classList.remove('ff-ee-wiggle');
            }, 420);
        }

        if (action.shouldToast && typeof window.ffShowToast === 'function') {
            window.ffShowToast(action.message, 'info');
        }
    }

    // ── 3. Flex Runner — Skin A: 1-Bit FASTian Sprint (Zero-Blur) ───────────
    // Palette key: 1 = ink, 2 = FAST blue accent/lanyard, 3 = danger red, 4 = bg cutout
    const FASTIAN_RUN_A = [
        '...11111...',
        '..1111111..',
        '..1141411..',
        '..1111111..',
        '.111212111.',
        '1111121111.',
        '1111121111.',
        '.11111111..',
        '..111111...',
        '..11..11...',
        '.11....11..',
        '.111...111.'
    ];
    const FASTIAN_RUN_B = [
        '...11111...',
        '..1111111..',
        '..1141411..',
        '..1111111..',
        '.111212111.',
        '1111121111.',
        '1111121111.',
        '.11111111..',
        '..111111...',
        '...1111....',
        '...11.11...',
        '..111..11..'
    ];
    const FASTIAN_DUCK = [
        '.......11111..',
        '......1141411.',
        '.111111121211.',
        '1111111112111.',
        '.1111111111...',
        '..11...11.....',
        '.111....111...'
    ];
    const PIX_RED_F = [
        '333333333',
        '333333333',
        '333......',
        '333......',
        '3333333..',
        '3333333..',
        '333......',
        '333......',
        '333......',
        '333......',
        '333......',
        '333......'
    ];
    // Flying dog-eared Pop-Quiz sheet (14x9 @ 3px = 42x27px) with bold red '?' + lines + wind streaks
    const PIX_POP_QUIZ_A = [
        '111111111.....',
        '1443334411....',
        '1444434541.55.',
        '1444334441....',
        '1444344551.555',
        '1444444441....',
        '1444344541....',
        '1444444441....',
        '1111111111....'
    ];
    const PIX_POP_QUIZ_B = [
        '.11111111.....',
        '1443334411.55.',
        '1444434541....',
        '1444334441.555',
        '1444344551....',
        '1444444441....',
        '1444344541.55.',
        '14444444411...',
        '.111111111....'
    ];
    // Tall strict instructor (13x18 @ 3px = 39x54px): glasses, stern frown, tie, holding graded assessment sheet!
    const PIX_TEACHER = [
        '......11111..',
        '.....1111111.',
        '.....1441441.',
        '.....1114111.',
        '.....1144411.',
        '.......111...',
        '.1111..1211..',
        '.14341.12111.',
        '.14541112111.',
        '.14341111111.',
        '.14541..1111.',
        '.11111..1111.',
        '........1111.',
        '........11.11',
        '........11.11',
        '........11.11',
        '........11.11',
        '.......111.11'
    ];

    function drawBitmap(ctx, grid, x, y, px, palette) {
        const rx = Math.round(x);
        const ry = Math.round(y);
        for (let r = 0; r < grid.length; r++) {
            const row = grid[r];
            for (let c = 0; c < row.length; c++) {
                const ch = row[c];
                if (ch === '.' || !palette[ch]) continue;
                ctx.fillStyle = palette[ch];
                ctx.fillRect(rx + c * px, ry + r * px, px, px);
            }
        }
    }

    function drawPixelBus(ctx, ox, oy, time, dark, ink, bg, accent, danger, muted) {
        // Subtle glowing headlight beam shining left toward the runner (dark mode)
        if (dark) {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
            ctx.fillRect(ox - 32, oy + 19, 32, 7);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.07)';
            ctx.fillRect(ox - 66, oy + 16, 34, 12);
        }

        // Roof AC unit bump
        ctx.fillStyle = ink;
        ctx.fillRect(ox + 26, oy, 24, 4);
        ctx.fillStyle = muted;
        ctx.fillRect(ox + 29, oy + 1, 18, 2);

        // Main chunky FAST-blue bus body (74x28, facing LEFT)
        ctx.fillStyle = accent;
        ctx.fillRect(ox + 3, oy + 4, 74, 26);
        // Cream roof trim
        ctx.fillStyle = ink;
        ctx.fillRect(ox + 3, oy + 4, 74, 3);
        // Front destination header strip
        ctx.fillStyle = bg;
        ctx.fillRect(ox + 4, oy + 8, 12, 3);
        ctx.fillStyle = dark ? '#FDE68A' : accent;
        ctx.fillRect(ox + 6, oy + 9, 8, 1);

        // Front windshield + 3 large passenger windows
        ctx.fillStyle = bg;
        ctx.fillRect(ox + 3, oy + 12, 12, 10);
        ctx.fillRect(ox + 20, oy + 10, 14, 10);
        ctx.fillRect(ox + 38, oy + 10, 14, 10);
        ctx.fillRect(ox + 56, oy + 10, 14, 10);
        // Subtle window glare pixels
        ctx.fillStyle = muted;
        ctx.globalAlpha = 0.35;
        ctx.fillRect(ox + 5, oy + 13, 3, 6);
        ctx.fillRect(ox + 22, oy + 11, 3, 5);
        ctx.fillRect(ox + 40, oy + 11, 3, 5);
        ctx.fillRect(ox + 58, oy + 11, 3, 5);
        ctx.globalAlpha = 1;

        // Cream mid-body livery stripe
        ctx.fillStyle = ink;
        ctx.fillRect(ox + 17, oy + 23, 59, 3);

        // Front headlight + red bumper + rear tail-light
        ctx.fillStyle = dark ? '#FDE68A' : ink;
        ctx.fillRect(ox, oy + 21, 4, 4);
        ctx.fillStyle = danger;
        ctx.fillRect(ox, oy + 26, 7, 4);
        ctx.fillRect(ox + 75, oy + 22, 3, 5);

        // Big chunky spinning pixel wheels (12x12 sitting flush on ground)
        const spoke = Math.floor(time / 3) % 2 === 0 ? 0 : 3;
        const wheelXs = [ox + 14, ox + 55];
        for (let i = 0; i < wheelXs.length; i++) {
            const wx = wheelXs[i];
            const wy = oy + 26;
            ctx.fillStyle = bg;
            ctx.fillRect(wx - 2, wy - 2, 16, 12); // wheel arch cutout
            ctx.fillStyle = ink;
            ctx.fillRect(wx, wy, 12, 12);
            ctx.fillStyle = bg;
            ctx.fillRect(wx + 3 + spoke, wy + 3, 3, 3);
            ctx.fillRect(wx + 6 - spoke, wy + 6, 3, 3);
        }

        // Animated exhaust puffs trailing behind rear (right side)
        const puffOff = Math.round((time * 1.8) % 18);
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = muted;
        ctx.fillRect(ox + 80 + puffOff, oy + 23 - Math.floor(puffOff / 4), 5, 5);
        ctx.fillRect(ox + 88 + puffOff, oy + 18 - Math.floor(puffOff / 3), 4, 4);
        ctx.globalAlpha = 1;
    }

    function isEditableTarget(el) {
        if (!el || el.nodeType !== 1) return false;
        const tag = el.tagName ? el.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
        if (el.isContentEditable) return true;
        return Boolean(el.closest && el.closest('[contenteditable="true"], [contenteditable=""]'));
    }

    function isOutsideInteractiveControl(el, shell) {
        if (!el || el.nodeType !== 1) return false;
        if (shell && shell.contains(el)) return false;
        return Boolean(el.closest && el.closest('button, a[href], [role="button"], [role="combobox"], [role="option"], [role="tab"], summary'));
    }

    function isModalOverlayActive() {
        return Boolean(
            document.getElementById('ff-tutorial-overlay') ||
            document.getElementById('ff-letter-modal-backdrop') ||
            document.querySelector('#ff-gpa-sidebar.open')
        );
    }

    function syncCanvasSize(game) {
        if (!game || !game.viewport || !game.canvas || !game.ctx) return;
        const rect = game.viewport.getBoundingClientRect();
        const cssW = Math.max(280, Math.round(rect.width || 640));
        const cssH = Math.max(196, Math.round(rect.height || 232));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        game.vw = cssW;
        game.vh = cssH;
        game.groundY = cssH - 36;
        const targetW = Math.round(cssW * dpr);
        const targetH = Math.round(cssH * dpr);
        if (game.canvas.width !== targetW || game.canvas.height !== targetH) {
            game.canvas.width = targetW;
            game.canvas.height = targetH;
        }
        game.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawSkinAFrame(game) {
        if (!game || !game.ctx || !game.canvas || !game.canvas.isConnected) return;
        const ctx = game.ctx;
        const st = game.state;
        const vw = game.vw;
        const vh = game.vh;
        const groundY = game.groundY;
        const dark = isDarkMode();
        const onCard = Boolean(game.viewport && game.viewport.closest && game.viewport.closest('.ff-ee-server-card'));

        const ink = dark ? '#F4EDE0' : '#1E293B';
        const bg = dark ? (onCard ? '#0D182B' : '#081020') : (onCard ? '#FFFFFF' : '#F8FAFC');
        const accent = dark ? '#38BDF8' : '#2563EB';
        const danger = dark ? '#F87171' : '#DC2626';
        const muted = dark ? '#64748B' : '#94A3B8';
        const subtle = dark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(100, 116, 139, 0.16)';
        const pal = { '1': ink, '2': accent, '3': danger, '4': bg, '5': muted };

        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, vw, vh);

        // Atmosphere: moon + stars in Dark, drifting pixel clouds in Light
        if (dark) {
            ctx.fillStyle = subtle;
            ctx.fillRect(Math.round(vw * 0.14), 38, 3, 3);
            ctx.fillRect(Math.round(vw * 0.34), 30, 2, 2);
            ctx.fillRect(Math.round(vw * 0.56), 46, 3, 3);
            ctx.fillRect(Math.round(vw * 0.80), 34, 2, 2);
            const mx = Math.round(vw * 0.72);
            ctx.fillStyle = muted;
            ctx.beginPath();
            ctx.arc(mx, 48, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(mx + 4, 45, 9, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = subtle;
            const cOff = Math.round((st.distance * 0.14) % 240);
            for (let cx = -cOff; cx < vw + 240; cx += 240) {
                ctx.fillRect(cx + 30, 44, 30, 5);
                ctx.fillRect(cx + 38, 39, 14, 5);
                ctx.fillRect(cx + 145, 58, 26, 4);
                ctx.fillRect(cx + 151, 54, 14, 4);
            }
        }

        // Subtle scrolling FAST Campus silhouette (arched main block)
        const bOff = Math.round((st.distance * 0.12) % 260);
        for (let bx = -bOff; bx < vw + 260; bx += 260) {
            ctx.fillStyle = subtle;
            ctx.fillRect(bx + 20, groundY - 34, 70, 34);
            ctx.fillRect(bx + 44, groundY - 48, 22, 14);
            ctx.fillRect(bx + 120, groundY - 26, 48, 26);
            ctx.fillStyle = bg;
            ctx.fillRect(bx + 49, groundY - 18, 12, 18);
        }

        // Crisp pixel horizon + scrolling pebbles
        ctx.fillStyle = ink;
        ctx.globalAlpha = dark ? 0.55 : 0.45;
        ctx.fillRect(0, groundY, vw, 2);
        const off = Math.round(st.distance % 96);
        for (let x = -off; x < vw; x += 48) {
            ctx.fillRect(x + 8, groundY + 7, 8, 2);
            ctx.fillRect(x + 28, groundY + 11, 4, 2);
        }
        ctx.globalAlpha = 1;

        // Dust particles
        if (Array.isArray(st.particles)) {
            for (let i = 0; i < st.particles.length; i++) {
                const p = st.particles[i];
                ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
                ctx.fillStyle = muted;
                ctx.fillRect(Math.round(p.x), Math.round(groundY - p.yOff), 3, 3);
            }
            ctx.globalAlpha = 1;
        }

        // Obstacles (pure crisp silhouettes, ZERO canvas text)
        for (let i = 0; i < st.obstacles.length; i++) {
            const o = st.obstacles[i];
            const ox = Math.round(o.x);
            const oy = Math.round(groundY - (o.aboveGround || 0) - o.h);
            if (o.kind === 'aerial') {
                const grid = Math.floor(st.time / 8) % 2 === 0 ? PIX_POP_QUIZ_A : PIX_POP_QUIZ_B;
                drawBitmap(ctx, grid, ox, oy, 3, pal);
            } else if (o.kind === 'fgrade') {
                drawBitmap(ctx, PIX_RED_F, ox, oy, 3, pal);
            } else if (o.kind === 'teacher') {
                drawBitmap(ctx, PIX_TEACHER, ox, groundY - 54, 3, pal);
            } else if (o.kind === 'bus') {
                drawPixelBus(ctx, ox, oy, st.time, dark, ink, bg, accent, danger, muted);
            } else if (o.kind === 'server') {
                ctx.fillStyle = ink;
                ctx.fillRect(ox, oy, o.w, o.h);
                ctx.fillStyle = bg;
                for (let sy = oy + 6; sy < groundY - 6; sy += 9) {
                    ctx.fillRect(ox + 4, sy, o.w - 8, 3);
                }
                ctx.fillStyle = Math.floor(st.time / 10) % 2 === 0 ? danger : accent;
                ctx.fillRect(ox + 4, oy + 3, 4, 4);
                const puffY = oy - 6 - Math.round((st.time * 1.4) % 14);
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = muted;
                ctx.fillRect(ox + 12, puffY, 5, 5);
                ctx.fillRect(ox + 18, puffY - 6, 4, 4);
                ctx.globalAlpha = 1;
            } else if (o.kind === 'gate') {
                ctx.fillStyle = ink;
                ctx.fillRect(ox + 2, oy + 6, 5, o.h - 6);
                ctx.fillRect(ox + o.w - 7, oy + 6, 5, o.h - 6);
                ctx.fillStyle = danger;
                ctx.fillRect(ox, oy + 2, o.w, 8);
                ctx.fillRect(ox, oy + 14, o.w, 6);
                ctx.fillStyle = bg;
                for (let sx = ox + 4; sx < ox + o.w - 4; sx += 10) {
                    ctx.fillRect(sx, oy + 2, 4, 8);
                }
            } else {
                // Segfault CRT monitor with bold red X
                ctx.fillStyle = ink;
                ctx.fillRect(ox + 2, oy, o.w - 4, o.h - 6);
                ctx.fillRect(ox + 10, groundY - 6, o.w - 20, 6);
                ctx.fillStyle = bg;
                ctx.fillRect(ox + 6, oy + 4, o.w - 12, o.h - 14);
                ctx.fillStyle = danger;
                ctx.fillRect(ox + 11, oy + 7, 3, 3);
                ctx.fillRect(ox + 17, oy + 7, 3, 3);
                ctx.fillRect(ox + 14, oy + 10, 3, 3);
                ctx.fillRect(ox + 11, oy + 13, 3, 3);
                ctx.fillRect(ox + 17, oy + 13, 3, 3);
            }
        }

        // Player: FASTian student (hoodie, backpack, blue lanyard)
        if (st.ducking && st.onGround) {
            drawBitmap(ctx, FASTIAN_DUCK, DINO_PLAYER_X - 2, groundY - 21, 3, pal);
        } else {
            const frame = st.status === 'playing' && st.onGround
                ? (Math.floor(st.time / 5) % 2 === 0 ? FASTIAN_RUN_A : FASTIAN_RUN_B)
                : FASTIAN_RUN_A;
            drawBitmap(ctx, frame, DINO_PLAYER_X - 4, Math.round(groundY - st.yOffset - 36), 3, pal);
        }
        if (st.status === 'over') {
            ctx.fillStyle = danger;
            ctx.fillRect(DINO_PLAYER_X + 5, Math.round(groundY - st.yOffset - 30), 14, 3);
        }
    }

    function updateHud(game) {
        if (!game || !game.state) return;
        const st = game.state;
        if (game.hiEl && game.hiEl.isConnected) {
            game.hiEl.textContent = `HI ${String(st.best).padStart(5, '0')}`;
            game.hiEl.classList.toggle('ff-ee-hud-gold', Boolean(st.isNewBestFlash && st.flashTimer > 0));
        }
        if (game.scoreEl && game.scoreEl.isConnected) {
            game.scoreEl.textContent = String(st.score).padStart(5, '0');
            const isGold = Boolean(st.isNewBestFlash && st.flashTimer > 0);
            const flashing = st.flashTimer > 0 && Math.floor(st.flashTimer / 4) % 2 === 0;
            game.scoreEl.classList.toggle('ff-ee-hud-flash', flashing && !isGold);
            game.scoreEl.classList.toggle('ff-ee-hud-gold', isGold);
        }
        if (game.milestoneEl && game.milestoneEl.isConnected) {
            if (st.flashTimer > 0 && st.milestoneText) {
                game.milestoneEl.textContent = st.milestoneText;
                game.milestoneEl.classList.toggle('ff-ee-milestone--gold', Boolean(st.isNewBestFlash));
                game.milestoneEl.hidden = false;
            } else {
                game.milestoneEl.hidden = true;
                game.milestoneEl.classList.remove('ff-ee-milestone--gold');
            }
        }
        if (game.overlayEl && game.overlayEl.isConnected) {
            if (st.status === 'playing') {
                game.overlayEl.hidden = true;
            } else {
                game.overlayEl.hidden = false;
                if (st.status === 'over') {
                    const info = getCrashRoast(st.lastHitKind);
                    game.stampEl.hidden = false;
                    game.stampEl.textContent = info.stamp;
                    game.msgEl.textContent = info.roast;
                    game.retryEl.textContent = 'press [space] or tap to retry';
                } else if (st.status === 'paused') {
                    game.stampEl.hidden = true;
                    game.msgEl.textContent = 'Paused';
                    game.retryEl.textContent = 'press [space] or tap to resume';
                } else {
                    game.stampEl.hidden = true;
                    game.msgEl.textContent = 'Press Space or Tap to Run';
                    game.retryEl.textContent = 'dodge the point bus, strict teacher & pop quizzes';
                }
            }
        }
    }

    function cancelGameLoop(game) {
        if (game && game.rafId !== null) {
            cancelAnimationFrame(game.rafId);
            game.rafId = null;
        }
        if (game) game.lastTs = 0;
    }

    function pickNextObstacle(game, st) {
        const vw = game.vw || 640;
        const pool = ['fgrade', 'server', 'gate', 'lab', 'teacher'];
        if (st.score >= 15 && canSpawnFastBus(st.obstacles, vw)) {
            pool.push('bus', 'bus');
        }
        if (st.score >= 25) {
            pool.push('aerial', 'aerial');
        }
        const kind = pool[Math.floor(Math.random() * pool.length)];
        const spec = getObstacleSpec(kind);
        spec.x = vw + 24;
        const extraGap = kind === 'bus'
            ? Math.round(110 + Math.random() * 140)
            : kind === 'teacher'
                ? Math.round(65 + Math.random() * 140)
                : Math.round(Math.random() * Math.min(170, 80 + st.speed * 8));
        return { obs: spec, extraGap };
    }

    function startLoop(game) {
        if (!game || game.rafId !== null || game.state.status !== 'playing') return;
        game.lastTs = 0;
        const tick = (ts) => {
            if (_game !== game || !game.canvas || !game.canvas.isConnected || game.state.status !== 'playing') {
                cancelGameLoop(game);
                return;
            }
            if (!game.lastTs) game.lastTs = ts;
            const elapsedMs = ts - game.lastTs;
            game.lastTs = ts;
            const dt = elapsedMs / (1000 / 60);

            stepDinoRunner(game.state, dt, (st) => pickNextObstacle(game, st));
            updateHud(game);

            if (game.state.status === 'over') {
                game.state.gameOverAt = Date.now();
                saveBestScore(game.state.score);
                game.state.best = Math.max(game.state.best, _bestScore);
                updateHud(game);
                drawSkinAFrame(game);
                cancelGameLoop(game);
                return;
            }

            drawSkinAFrame(game);
            game.rafId = requestAnimationFrame(tick);
        };
        game.rafId = requestAnimationFrame(tick);
    }

    function resetAndStartGame(game) {
        if (!game) return;
        cancelGameLoop(game);
        saveBestScore(game.state ? game.state.score : 0);
        game.state = createDinoState(Math.max(_bestScore, game.state ? game.state.best : 0));
        game.state.status = 'playing';
        game.state.jumpBufferMs = 110;
        game.engaged = true;
        updateHud(game);
        drawSkinAFrame(game);
        startLoop(game);
    }

    function triggerJumpAction(game) {
        if (!game || _game !== game) return;
        if (game.state.status === 'over') {
            if (Date.now() - game.state.gameOverAt < GAME_OVER_COOLDOWN_MS) return;
            resetAndStartGame(game);
            return;
        }
        if (game.state.status === 'idle') {
            resetAndStartGame(game);
            return;
        }
        if (game.state.status === 'paused') {
            game.state.status = 'playing';
            game.engaged = true;
            game.state.jumpBufferMs = 0;
            updateHud(game);
            drawSkinAFrame(game);
            startLoop(game);
            return;
        }
        game.state.jumpBufferMs = 110;
    }

    function isGamePlaying() {
        return Boolean(_game && _game.state && (_game.state.status === 'playing' || _game.state.status === 'paused'));
    }

    function stopGame() {
        if (!_game) return;
        const g = _game;
        _game = null;

        cancelGameLoop(g);
        if (g.state && g.state.score > _bestScore) {
            saveBestScore(g.state.score);
        }
        if (g.resizeObserver) {
            try { g.resizeObserver.disconnect(); } catch (e) {}
            g.resizeObserver = null;
        }
        if (g.onResize) window.removeEventListener('resize', g.onResize);
        if (g.onKeyDown) window.removeEventListener('keydown', g.onKeyDown);
        if (g.onKeyUp) window.removeEventListener('keyup', g.onKeyUp);
        if (g.onBlur) window.removeEventListener('blur', g.onBlur);
        if (g.onVisibility) document.removeEventListener('visibilitychange', g.onVisibility);
        if (g.onTheme) window.removeEventListener('ff-theme-changed', g.onTheme);
        if (g.onDocPointerDown) document.removeEventListener('pointerdown', g.onDocPointerDown, true);
        if (g.onFocusIn) document.removeEventListener('focusin', g.onFocusIn, true);
    }

    function mountDinoGame(container, opts) {
        stopGame();
        if (!container) return null;
        const options = opts || {};

        const shell = document.createElement('div');
        shell.className = 'ff-ee-game-shell';
        shell.tabIndex = -1;

        if (typeof options.onHide === 'function') {
            const hideBtn = document.createElement('button');
            hideBtn.type = 'button';
            hideBtn.className = 'ff-ee-hide-btn';
            hideBtn.setAttribute('aria-label', 'Hide runner');
            hideBtn.textContent = '\u00D7 hide';
            hideBtn.addEventListener('click', () => {
                stopGame();
                options.onHide();
            });
            shell.appendChild(hideBtn);
        }

        const viewport = document.createElement('div');
        viewport.className = 'ff-ee-viewport';

        const canvas = document.createElement('canvas');
        canvas.className = 'ff-ee-canvas';
        canvas.setAttribute('aria-label', 'FASTian Sprint mini-game canvas');
        canvas.setAttribute('role', 'img');

        const hud = document.createElement('div');
        hud.className = 'ff-ee-hud';
        const tag = document.createElement('span');
        tag.className = 'ff-ee-hud-tag';
        tag.textContent = 'FAST-NUCES \u00B7 CAMPUS RUN';
        const scores = document.createElement('span');
        scores.className = 'ff-ee-hud-scores';
        const hiEl = document.createElement('span');
        hiEl.className = 'ff-ee-hud-hi';
        const scoreEl = document.createElement('span');
        scoreEl.className = 'ff-ee-hud-score';
        scores.appendChild(hiEl);
        scores.appendChild(scoreEl);
        hud.appendChild(tag);
        hud.appendChild(scores);

        const milestoneEl = document.createElement('div');
        milestoneEl.className = 'ff-ee-milestone';
        milestoneEl.hidden = true;

        const overlayEl = document.createElement('div');
        overlayEl.className = 'ff-ee-overlay';
        const stampEl = document.createElement('div');
        stampEl.className = 'ff-ee-stamp';
        stampEl.hidden = true;
        const msgEl = document.createElement('div');
        msgEl.className = 'ff-ee-overlay-msg';
        const retryEl = document.createElement('div');
        retryEl.className = 'ff-ee-overlay-sub';
        overlayEl.appendChild(stampEl);
        overlayEl.appendChild(msgEl);
        overlayEl.appendChild(retryEl);

        viewport.appendChild(canvas);
        viewport.appendChild(hud);
        viewport.appendChild(milestoneEl);
        viewport.appendChild(overlayEl);

        const hint = document.createElement('div');
        hint.className = 'ff-ee-hint';
        hint.textContent = 'Space / \u2191 jump \u00B7 \u2193 duck';

        shell.appendChild(viewport);
        shell.appendChild(hint);
        container.appendChild(shell);

        const ctx = canvas.getContext ? canvas.getContext('2d') : null;
        if (!ctx) {
            shell.remove();
            return null;
        }

        const game = {
            shell,
            viewport,
            canvas,
            ctx,
            hiEl,
            scoreEl,
            milestoneEl,
            overlayEl,
            stampEl,
            msgEl,
            retryEl,
            vw: 640,
            vh: 232,
            groundY: 196,
            state: createDinoState(_bestScore),
            rafId: null,
            lastTs: 0,
            engaged: false,
            resizeObserver: null,
            onResize: null,
            onKeyDown: null,
            onKeyUp: null,
            onBlur: null,
            onVisibility: null,
            onTheme: null,
            onDocPointerDown: null,
            onFocusIn: null
        };
        _game = game;

        viewport.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            e.preventDefault();
            game.engaged = true;
            try { shell.focus({ preventScroll: true }); } catch (err) {}
            triggerJumpAction(game);
        });

        game.onDocPointerDown = (e) => {
            if (_game !== game) return;
            if (!shell.contains(e.target)) {
                game.engaged = false;
            }
        };

        game.onFocusIn = (e) => {
            if (_game !== game) return;
            if (!shell.contains(e.target)) {
                game.engaged = false;
            }
        };

        game.onKeyDown = (e) => {
            if (_game !== game || !shell.isConnected) return;
            if (isEditableTarget(e.target) || isEditableTarget(document.activeElement)) return;
            if (isModalOverlayActive()) return;

            const isJumpKey = e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW';
            const isDuckKey = e.code === 'ArrowDown' || e.code === 'KeyS';

            if (isDuckKey) {
                if (game.state.status === 'playing') {
                    game.state.ducking = true;
                    e.preventDefault();
                }
                return;
            }

            if (!isJumpKey) return;
            if (isOutsideInteractiveControl(document.activeElement, shell) || isOutsideInteractiveControl(e.target, shell)) return;
            if ((document.activeElement && document.activeElement.closest && document.activeElement.closest('.ff-ee-hide-btn')) ||
                (e.target && e.target.closest && e.target.closest('.ff-ee-hide-btn'))) return;

            const hasControlFocus =
                game.state.status === 'playing' ||
                game.state.status === 'paused' ||
                game.engaged ||
                shell.contains(document.activeElement);

            if (!hasControlFocus) return;
            if (e.repeat && game.state.status !== 'playing') return;

            e.preventDefault();
            triggerJumpAction(game);
        };

        game.onKeyUp = (e) => {
            if (_game !== game) return;
            if (e.code === 'ArrowDown' || e.code === 'KeyS') {
                game.state.ducking = false;
            }
        };

        game.onBlur = () => {
            if (_game !== game) return;
            game.state.ducking = false;
            if (game.state.status === 'playing') {
                game.state.status = 'paused';
                cancelGameLoop(game);
                updateHud(game);
                drawSkinAFrame(game);
            }
        };

        game.onVisibility = () => {
            if (_game !== game) return;
            if (document.hidden && game.state.status === 'playing') {
                game.state.ducking = false;
                game.state.status = 'paused';
                cancelGameLoop(game);
                updateHud(game);
                drawSkinAFrame(game);
            }
        };

        game.onTheme = () => {
            if (_game !== game) return;
            drawSkinAFrame(game);
        };

        if (typeof ResizeObserver === 'function') {
            game.resizeObserver = new ResizeObserver(() => {
                if (_game !== game) return;
                syncCanvasSize(game);
                drawSkinAFrame(game);
            });
            game.resizeObserver.observe(viewport);
        } else {
            game.onResize = () => {
                if (_game !== game) return;
                syncCanvasSize(game);
                drawSkinAFrame(game);
            };
            window.addEventListener('resize', game.onResize);
        }

        document.addEventListener('pointerdown', game.onDocPointerDown, true);
        document.addEventListener('focusin', game.onFocusIn, true);
        window.addEventListener('keydown', game.onKeyDown);
        window.addEventListener('keyup', game.onKeyUp);
        window.addEventListener('blur', game.onBlur);
        document.addEventListener('visibilitychange', game.onVisibility);
        window.addEventListener('ff-theme-changed', game.onTheme);

        syncCanvasSize(game);
        loadBestScore();
        updateHud(game);
        drawSkinAFrame(game);
        return game;
    }

    function mountEmptyMarksGameTrigger(emptyEl) {
        stopGame();
        if (!emptyEl || !isUiEnabled() || isCloudflare()) return;
        if (emptyEl.querySelector('.ff-ee-empty-trigger')) return;

        const holder = document.createElement('div');
        holder.className = 'ff-ee-empty-trigger';

        const openLink = document.createElement('button');
        openLink.type = 'button';
        openLink.className = 'ff-ee-play-link';
        openLink.textContent = 'Play while you wait';

        const gameSlot = document.createElement('div');
        gameSlot.className = 'ff-ee-empty-slot';

        const openGame = () => {
            if (_game && gameSlot.contains(_game.shell)) return;
            openLink.hidden = true;
            gameSlot.innerHTML = '';
            const mounted = mountDinoGame(gameSlot, {
                onHide: () => {
                    gameSlot.innerHTML = '';
                    openLink.hidden = false;
                }
            });
            if (mounted && mounted.shell) {
                mounted.engaged = true;
                try { mounted.shell.focus({ preventScroll: true }); } catch (e) {}
            }
        };

        openLink.addEventListener('click', openGame);

        // Bonus secret trigger: clicking the books icon on Empty Marks also opens the runner
        const iconEl = emptyEl.firstElementChild;
        if (iconEl && !iconEl.dataset.ffEeBound) {
            iconEl.dataset.ffEeBound = '1';
            iconEl.style.cursor = 'pointer';
            iconEl.addEventListener('click', openGame);
        }

        holder.appendChild(openLink);
        holder.appendChild(gameSlot);
        emptyEl.appendChild(holder);
    }

    function restoreHiddenOriginalNodes() {
        document.querySelectorAll('[data-ff-ee-orig-hidden]').forEach((el) => {
            el.style.display = el.dataset.ffEePrevDisplay || '';
            delete el.dataset.ffEePrevDisplay;
            delete el.dataset.ffEeOrigHidden;
        });
    }

    function hideOriginalServerErrorNodes(cardEl) {
        if (!document.body) return;
        Array.from(document.body.children).forEach((el) => {
            if (el === cardEl || el.nodeType !== 1) return;
            if (/^(SCRIPT|STYLE|LINK|META|NOSCRIPT)$/i.test(el.tagName)) return;
            if (!el.dataset.ffEeOrigHidden) {
                el.dataset.ffEePrevDisplay = el.style.display || '';
                el.dataset.ffEeOrigHidden = '1';
                el.style.display = 'none';
            }
        });
    }

    function maybeMountServerDownPage() {
        if (!isUiEnabled() || isCloudflare()) return false;
        if (document.getElementById('ff-ee-server-down')) {
            document.documentElement.classList.remove('ff-veil-native');
            return true;
        }
        if (!document.body) return false;

        const docInfo = {
            pathname: location.pathname || '',
            title: document.title || '',
            bodyText: (document.body.innerText || document.body.textContent || ''),
            isCloudflareChallenge: isCloudflare(),
            hasPortalShell: Boolean(document.querySelector('#m_header, #m_aside_left, .m-page, #ff-root, .m-body')),
            hasLoginForm: Boolean(document.querySelector('.m-login, input[type="password"], form[action*="login" i]')),
            hasPdfEmbed: Boolean(document.querySelector('embed[type*="pdf" i], object[type*="pdf" i], iframe[src*=".pdf" i]'))
        };

        const result = detectServerDownPage(docInfo);
        if (!result.isServerDown) return false;

        document.documentElement.classList.remove('ff-veil-native');

        const card = document.createElement('div');
        card.id = 'ff-ee-server-down';
        card.className = 'ff-ee-server-down';

        const inner = document.createElement('div');
        inner.className = 'ff-ee-server-card';

        const badge = document.createElement('div');
        badge.className = 'ff-ee-server-badge';
        badge.textContent = `${result.badge} \u00B7 Flex Server Down`;

        const heading = document.createElement('h1');
        heading.className = 'ff-ee-server-title';
        heading.textContent = 'FlexStudent is taking a nap right now';

        const sub = document.createElement('p');
        sub.className = 'ff-ee-server-desc';
        sub.textContent = 'The portal returned a server error. Play a quick round of FASTian Sprint while waiting, and retry anytime.';

        const btnRow = document.createElement('div');
        btnRow.className = 'ff-ee-server-actions';

        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'ff-ee-retry-btn';
        retryBtn.textContent = '\u21BB Retry Flex';
        retryBtn.addEventListener('click', () => location.reload());

        const toggleRawBtn = document.createElement('button');
        toggleRawBtn.type = 'button';
        toggleRawBtn.className = 'ff-ee-ghost-btn';
        let showingRaw = false;
        toggleRawBtn.textContent = 'Show Original Error';
        toggleRawBtn.addEventListener('click', () => {
            showingRaw = !showingRaw;
            if (showingRaw) {
                card.classList.add('ff-ee-server-down--compact');
                document.body.classList.add('ff-ee-server-down-body--raw');
                restoreHiddenOriginalNodes();
                toggleRawBtn.textContent = 'Hide Original Error';
            } else {
                card.classList.remove('ff-ee-server-down--compact');
                document.body.classList.remove('ff-ee-server-down-body--raw');
                hideOriginalServerErrorNodes(card);
                toggleRawBtn.textContent = 'Show Original Error';
            }
        });

        btnRow.appendChild(retryBtn);
        btnRow.appendChild(toggleRawBtn);

        const gameSlot = document.createElement('div');
        gameSlot.className = 'ff-ee-server-game-slot';

        inner.appendChild(badge);
        inner.appendChild(heading);
        inner.appendChild(sub);
        inner.appendChild(btnRow);
        inner.appendChild(gameSlot);
        card.appendChild(inner);

        _serverDownUrl = location.href;
        hideOriginalServerErrorNodes(card);
        document.body.classList.add('ff-ee-server-down-body');
        document.body.prepend(card);
        mountDinoGame(gameSlot);
        return true;
    }

    // ── Lifecycle API ────────────────────────────────────────────────────────
    function init() {
        if (document.readyState === 'loading') {
            if (!_domReadyBound) {
                _domReadyBound = true;
                document.addEventListener('DOMContentLoaded', () => {
                    _domReadyBound = false;
                    init();
                }, { once: true });
            }
            return;
        }
        if (_inited) {
            onNavChange();
            return;
        }
        _inited = true;
        bindBestScoreSyncListeners();
        if (!maybeMountServerDownPage()) {
            maybeShowLateNightToast();
        }
    }

    function onNavChange() {
        if (!isUiEnabled() || isCloudflare()) {
            tearDown({ force: true });
            return;
        }
        if (!maybeMountServerDownPage()) {
            maybeShowLateNightToast();
        }
    }

    function tearDown(options) {
        const force = Boolean(options && options.force);
        clearNightTimer();
        if (_wiggleTimer !== null) {
            clearTimeout(_wiggleTimer);
            _wiggleTimer = null;
        }

        const serverCard = document.getElementById('ff-ee-server-down');
        const keepServerCard = Boolean(
            serverCard &&
            !force &&
            isUiEnabled() &&
            !isCloudflare() &&
            _serverDownUrl === location.href
        );

        if (!keepServerCard) {
            stopGame();
            if (serverCard) {
                serverCard.remove();
                restoreHiddenOriginalNodes();
                if (document.body) {
                    document.body.classList.remove('ff-ee-server-down-body', 'ff-ee-server-down-body--raw');
                }
            }
            _serverDownUrl = null;
        } else {
            document.documentElement.classList.remove('ff-veil-native');
        }
    }

    window.ffEasterEggs = {
        init,
        onNavChange,
        onUiToggle,
        mountEmptyMarksGameTrigger,
        isGamePlaying,
        tearDown
    };

    // Self-boot so 5xx HTML pages still get recovery UI even when portal shell scripts exit early
    init();
})();
