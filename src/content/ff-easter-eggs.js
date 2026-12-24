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
            holdingJump: false,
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

        // Execute buffered or held jump as soon as grounded (never allows mid-air double jump)
        if ((state.jumpBufferMs > 0 || state.holdingJump) && state.onGround) {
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

    // ── Option B: Per-Student Hashed High-Score Sync Pure Helpers ────────────
    const MAX_SCORE_MAP_ENTRIES = 6;
    const MAX_VALID_DINO_SCORE = 9999999;
    const HASH_KEY_RE = /^[0-9a-f]{8}$/;
    const PENDING_KEY_RE = /^([0-9a-f]{8}|_)$/;

    function canonicalizeStudentId(raw) {
        if (typeof raw !== 'string') return null;
        const s = raw.trim().toLowerCase();
        if (!s || s === 'default' || s === 'student' || s === 'user') return null;
        const m = s.match(/^(\d{2})([a-z])-?(\d{4})$/) || s.match(/^([a-z])(\d{2})(\d{4})@/);
        if (!m) return s;
        return /^\d/.test(m[1]) ? `${m[2]}${m[1]}${m[3]}` : `${m[1]}${m[2]}${m[3]}`;
    }

    function hashStudentKey(rawId) {
        const canonical = canonicalizeStudentId(rawId);
        if (!canonical) return null;
        const input = `rf-dino-v1:${canonical}`;
        let h = 0x811c9dc5;
        for (let i = 0; i < input.length; i++) h = Math.imul(h ^ input.charCodeAt(i), 0x01000193);
        return (h >>> 0).toString(16).padStart(8, '0');
    }

    function sanitizePositiveScore(raw) {
        const n = Number(raw);
        return Number.isFinite(n) && n > 0 ? Math.min(Math.floor(n), MAX_VALID_DINO_SCORE) : 0;
    }

    function sanitizeDay(raw) {
        const n = Number(raw);
        return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
    }

    function sanitizeScoreEntry(raw) {
        const isArr = Array.isArray(raw);
        const score = sanitizePositiveScore(isArr ? raw[0] : raw);
        return score > 0 ? [score, isArr ? sanitizeDay(raw[1]) : 0] : null;
    }

    function sanitizeScoreMap(raw) {
        const out = {};
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
        for (const k of Object.keys(raw)) {
            if (!HASH_KEY_RE.test(k)) continue;
            const entry = sanitizeScoreEntry(raw[k]);
            if (entry) out[k] = entry;
        }
        return out;
    }

    function sanitizePendingMap(raw, maxEntries) {
        const cap = typeof maxEntries === 'number' && maxEntries >= 1 ? Math.floor(maxEntries) : MAX_SCORE_MAP_ENTRIES;
        const out = {};
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
        const pairs = [];
        for (const k of Object.keys(raw)) {
            if (!PENDING_KEY_RE.test(k)) continue;
            const score = sanitizePositiveScore(raw[k]);
            if (score > 0) pairs.push([k, score]);
        }
        pairs.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
        for (let i = 0; i < Math.min(pairs.length, cap); i++) out[pairs[i][0]] = pairs[i][1];
        return out;
    }

    function mergeScoreEntries(a, b) {
        if (!a) return b ? [b[0], b[1]] : null;
        if (!b || a[0] > b[0]) return [a[0], a[1]];
        return b[0] > a[0] ? [b[0], b[1]] : [a[0], Math.max(a[1], b[1])];
    }

    function mergeBestScoreMaps(mapA, mapB) {
        const a = sanitizeScoreMap(mapA);
        const b = sanitizeScoreMap(mapB);
        const out = {};
        for (const k of Object.keys(a)) out[k] = [a[k][0], a[k][1]];
        for (const k of Object.keys(b)) out[k] = mergeScoreEntries(out[k] || null, b[k]);
        return out;
    }

    function mergePendingMaps(mapA, mapB) {
        const a = sanitizePendingMap(mapA, MAX_SCORE_MAP_ENTRIES * 2);
        const b = sanitizePendingMap(mapB, MAX_SCORE_MAP_ENTRIES * 2);
        const combined = { ...a };
        for (const k of Object.keys(b)) combined[k] = Math.max(combined[k] || 0, b[k]);
        return sanitizePendingMap(combined, MAX_SCORE_MAP_ENTRIES);
    }

    function pruneBestScoreMap(map, activeHash, maxEntries) {
        const cap = typeof maxEntries === 'number' && maxEntries >= 1 ? Math.floor(maxEntries) : MAX_SCORE_MAP_ENTRIES;
        const clean = sanitizeScoreMap(map);
        const keys = Object.keys(clean);
        if (keys.length <= cap) return clean;
        const protect = typeof activeHash === 'string' && HASH_KEY_RE.test(activeHash) ? activeHash : null;
        keys.sort((a, b) => {
            if (protect && (a === protect || b === protect)) return a === protect ? -1 : 1;
            const ea = clean[a], eb = clean[b];
            return (eb[1] - ea[1]) || (eb[0] - ea[0]) || (a < b ? -1 : a > b ? 1 : 0);
        });
        const out = {};
        for (let i = 0; i < cap; i++) out[keys[i]] = [clean[keys[i]][0], clean[keys[i]][1]];
        return out;
    }

    function scoreMapsEqual(mapA, mapB) {
        const a = sanitizeScoreMap(mapA), b = sanitizeScoreMap(mapB);
        const keys = Object.keys(a);
        if (keys.length !== Object.keys(b).length) return false;
        return keys.every((k) => b[k] && a[k][0] === b[k][0] && a[k][1] === b[k][1]);
    }

    function pendingMapsEqual(mapA, mapB) {
        const a = sanitizePendingMap(mapA, MAX_SCORE_MAP_ENTRIES);
        const b = sanitizePendingMap(mapB, MAX_SCORE_MAP_ENTRIES);
        const keys = Object.keys(a);
        if (keys.length !== Object.keys(b).length) return false;
        return keys.every((k) => a[k] === b[k]);
    }

    function planScopedBestScoreSync(input) {
        const opts = input && typeof input === 'object' ? input : {};
        const cleanLocal = sanitizeScoreMap(opts.localMap);
        const cleanSync = sanitizeScoreMap(opts.syncMap);
        const cleanPending = sanitizePendingMap(opts.pendingMap, MAX_SCORE_MAP_ENTRIES);
        const hash = typeof opts.activeHash === 'string' && HASH_KEY_RE.test(opts.activeHash) ? opts.activeHash : null;
        if (!hash) {
            return { nextLocalMap: cleanLocal, nextSyncMap: cleanSync, nextPendingMap: cleanPending, writeLocal: false, writeSync: false, writePending: false, clearLegacy: false, activeBest: 0 };
        }
        const cleanLegacy = sanitizePositiveScore(opts.legacyScore);
        const baseMerged = mergeBestScoreMaps(cleanLocal, cleanSync);
        const existingScore = baseMerged[hash] ? baseMerged[hash][0] : 0;
        const bestForActive = Math.max(existingScore, cleanPending[hash] || 0, cleanPending._ || 0, cleanLegacy, sanitizePositiveScore(opts.candidateScore));
        if (bestForActive > existingScore) baseMerged[hash] = [bestForActive, sanitizeDay(opts.todayDay)];
        const finalMap = pruneBestScoreMap(baseMerged, hash, MAX_SCORE_MAP_ENTRIES);
        const nextPendingMap = {};
        for (const k of Object.keys(cleanPending)) {
            if (k !== hash && k !== '_') nextPendingMap[k] = cleanPending[k];
        }
        return {
            nextLocalMap: finalMap,
            nextSyncMap: finalMap,
            nextPendingMap,
            writeLocal: !scoreMapsEqual(cleanLocal, finalMap),
            writeSync: !scoreMapsEqual(cleanSync, finalMap),
            writePending: !pendingMapsEqual(cleanPending, nextPendingMap),
            clearLegacy: cleanLegacy > 0,
            activeBest: finalMap[hash] ? finalMap[hash][0] : 0
        };
    }

    function isPhoneTouchEnvironment(env) {
        if (!env || typeof env !== 'object') return false;
        const hasTouch = typeof env.maxTouchPoints === 'number' && Number.isFinite(env.maxTouchPoints) && env.maxTouchPoints > 0;
        const small = typeof env.shortSide === 'number' && Number.isFinite(env.shortSide) && env.shortSide > 0 && env.shortSide <= 600;
        return env.coarsePointer === true && env.hoverNone === true && hasTouch && (env.mobileUa === true || small);
    }

    function classifyTouchZone(clientX, rectLeft, rectWidth) {
        if (!Number.isFinite(clientX) || !Number.isFinite(rectLeft) || !Number.isFinite(rectWidth) || rectWidth <= 0) return 'jump';
        return (clientX - rectLeft) / rectWidth < 0.5 ? 'duck' : 'jump';
    }
    // ── EE_PURE_HELPERS_END ──

    // ── Runtime State ────────────────────────────────────────────────────────
    const NIGHT_STORAGE_KEY = 'ff_ee_night_seen_date';
    const DINO_BEST_MAP_KEY = 'ff_ee_dino_best_map';
    const DINO_PENDING_KEY = 'ff_ee_dino_best_pending';
    const LAST_STUDENT_HASH_KEY = 'ff_ee_last_student_hash';
    const SESSION_SYNCED_HASH_KEY = 'ff_ee_synced_hash';
    const DINO_LEGACY_BEST_KEY = 'ff_ee_dino_best';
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
    let _activeStudentHash = null;
    let _storageBusy = false;
    let _queuedSync = null;
    let _syncGen = 0;
    let _authRetryTimer = null;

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

    function isPhoneTouchDevice() {
        try {
            const hasMatchMedia = typeof window.matchMedia === 'function';
            const coarsePointer = hasMatchMedia && window.matchMedia('(pointer: coarse)').matches;
            const hoverNone = hasMatchMedia && window.matchMedia('(hover: none)').matches;
            const maxTouchPoints = typeof navigator !== 'undefined' && typeof navigator.maxTouchPoints === 'number'
                ? navigator.maxTouchPoints
                : 0;
            const ua = typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string'
                ? navigator.userAgent
                : '';
            const uaDataMobile = Boolean(
                typeof navigator !== 'undefined' &&
                navigator.userAgentData &&
                navigator.userAgentData.mobile === true
            );
            const mobileUa = uaDataMobile || /Android.*Mobile|iPhone|iPod|Windows Phone|Mobile/i.test(ua);
            const vw = typeof window.innerWidth === 'number' && window.innerWidth > 0 ? window.innerWidth : 0;
            const vh = typeof window.innerHeight === 'number' && window.innerHeight > 0 ? window.innerHeight : 0;
            const shortSide = vw && vh ? Math.min(vw, vh) : 0;
            return isPhoneTouchEnvironment({ coarsePointer, hoverNone, maxTouchPoints, mobileUa, shortSide });
        } catch (e) {
            return false;
        }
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

    function safeStorageRemove(store, key) {
        try { if (store) store.removeItem(key); }
        catch (e) {}
    }

    function readLocalJsonMirror(key) {
        const raw = safeStorageGet(window.localStorage, key);
        if (!raw) return null;
        try { return JSON.parse(raw); }
        catch (e) { return null; }
    }

    function writeLocalJsonMirror(key, obj, removeIfEmpty) {
        if (removeIfEmpty && (!obj || Object.keys(obj).length === 0)) {
            safeStorageRemove(window.localStorage, key);
            return;
        }
        try { safeStorageSet(window.localStorage, key, JSON.stringify(obj || {})); }
        catch (e) {}
    }

    function getTodayDayNumber() {
        return Math.floor(Date.now() / 86400000);
    }

    function isLoginPage() {
        try {
            const path = ((location.pathname || '') + (location.hash || '')).toLowerCase();
            if (path.includes('/login')) return true;
            return Boolean(document.querySelector('.m-login, input[type="password"]'));
        } catch (e) { return false; }
    }

    function isAuthenticatedFlexPage() {
        try {
            if (isLoginPage() || isCloudflare()) return false;
            return Boolean(document.querySelector('#m_header, #m_aside_left, .m-page, #ff-root'));
        } catch (e) { return false; }
    }

    function el(tag, cls, text) {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    }

    function extractStudentIdDirect() {
        try {
            const emailEl = document.querySelector('#m_header_topbar .m-card-user__email, .m-topbar__user-profile .m-card-user__email, .m-card-user__email');
            const email = emailEl ? (emailEl.textContent || '').trim().toLowerCase() : '';
            if (email.includes('@')) return email;
            const nameEl = document.querySelector('#m_header_topbar .m-topbar__username, .m-topbar__username, .m-topbar .username');
            const cleaned = nameEl ? (nameEl.textContent || '').replace(/^(hello|hi|welcome)[,:\s]+/i, '').replace(/\s+/g, ' ').trim().toLowerCase() : '';
            if (cleaned && cleaned !== 'student' && cleaned !== 'user') {
                return cleaned.replace(/[^a-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || null;
            }
        } catch (e) {}
        return null;
    }

    function getLastKnownStudentHash() {
        const stored = safeStorageGet(window.localStorage, LAST_STUDENT_HASH_KEY);
        return typeof stored === 'string' && HASH_KEY_RE.test(stored) ? stored : null;
    }

    function isPopupContext() {
        return Boolean(document.documentElement && document.documentElement.dataset && document.documentElement.dataset.ffEeNoAutoboot === '1');
    }

    function resolveActiveStudentHash() {
        if (isPopupContext()) return _activeStudentHash || getLastKnownStudentHash();
        if (!isAuthenticatedFlexPage()) return null;
        let rawId = null;
        try { rawId = typeof window.ffGetCurrentStudentId === 'function' ? window.ffGetCurrentStudentId() : null; } catch (e) {}
        const hash = hashStudentKey(rawId || extractStudentIdDirect());
        if (hash && safeStorageGet(window.localStorage, LAST_STUDENT_HASH_KEY) !== hash) {
            safeStorageSet(window.localStorage, LAST_STUDENT_HASH_KEY, hash);
            const store = typeof chrome !== 'undefined' && chrome.storage ? chrome.storage.local : null;
            chromeStorageWrite(store, LAST_STUDENT_HASH_KEY, hash, false);
        }
        return hash;
    }

    function handleStudentContextChange(newHash) {
        if (!newHash || !_activeStudentHash || newHash === _activeStudentHash) return;
        _syncGen += 1;
        _activeStudentHash = newHash;
        _bestScore = 0;
        _bestLoaded = false;
        _storageBusy = false;
        _queuedSync = null;
        if (_game && _game.state && _game.state.status !== 'playing') {
            Object.assign(_game.state, { best: 0, initialBest: 0, newBestAnnounced: false, isNewBestFlash: false, flashTimer: 0, milestoneText: '' });
            updateHud(_game);
        }
    }

    function computeOfflineBest(localMap, pendingMap, legacy, ownerHash) {
        const owner = ownerHash || getLastKnownStudentHash();
        return Math.max(owner && localMap[owner] ? localMap[owner][0] : 0, owner ? (pendingMap[owner] || 0) : 0, pendingMap._ || 0, legacy);
    }

    function readBaselineFromMirrors(hash) {
        return computeOfflineBest(
            sanitizeScoreMap(readLocalJsonMirror(DINO_BEST_MAP_KEY)),
            sanitizePendingMap(readLocalJsonMirror(DINO_PENDING_KEY), MAX_SCORE_MAP_ENTRIES),
            sanitizePositiveScore(safeStorageGet(window.localStorage, DINO_LEGACY_BEST_KEY)),
            hash
        );
    }

    function syncHigherBestScore(raw) {
        const clean = sanitizePositiveScore(raw);
        if (clean <= 0) return;
        if (clean > _bestScore) _bestScore = clean;
        if (!_game || !_game.state) return;
        const st = _game.state;
        if (_bestScore > st.best) st.best = _bestScore;
        if (_bestScore > st.initialBest && st.score < _bestScore) {
            st.initialBest = _bestScore;
            st.newBestAnnounced = false;
            if (st.isNewBestFlash) {
                st.isNewBestFlash = false;
                st.milestoneText = st.pendingMilestone || '';
                st.flashTimer = st.pendingMilestone ? 60 : 0;
                st.pendingMilestone = '';
            }
        }
        updateHud(_game);
    }

    function chromeStorageWrite(areaObj, key, obj, removeIfEmpty) {
        const ignoreErr = () => { if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.lastError) { /* ignore */ } };
        try {
            if (!areaObj) return;
            if (obj === null || (removeIfEmpty && Object.keys(obj).length === 0)) {
                if (typeof areaObj.remove === 'function') areaObj.remove(key, ignoreErr);
            } else if (typeof areaObj.set === 'function') {
                areaObj.set({ [key]: obj }, ignoreErr);
            }
        } catch (e) {}
    }

    function readLocalAndSyncParallel(localKeys, syncKeys, cb) {
        let doneLocal = false, doneSync = false, finished = false, localData = {}, syncData = {}, syncAvailable = false;
        const finish = () => {
            if (!finished && doneLocal && doneSync) { finished = true; cb({ localData, syncData, syncAvailable }); }
        };
        const readArea = (area, keys, isSync) => {
            if (!area || typeof area.get !== 'function') { if (isSync) doneSync = true; else doneLocal = true; return; }
            try {
                area.get(keys, (data) => {
                    if (!(chrome.runtime && chrome.runtime.lastError) && data && typeof data === 'object') {
                        if (isSync) { syncData = data; syncAvailable = true; } else { localData = data; }
                    }
                    if (isSync) doneSync = true; else doneLocal = true;
                    finish();
                });
            } catch (e) { if (isSync) doneSync = true; else doneLocal = true; }
        };
        const store = typeof chrome !== 'undefined' && chrome.storage ? chrome.storage : null;
        readArea(store && store.local, localKeys, false);
        readArea(store && store.sync, syncKeys, true);
        finish();
    }

    function clearAuthRetryTimer() {
        if (_authRetryTimer !== null) { clearTimeout(_authRetryTimer); _authRetryTimer = null; }
    }

    function runAuthBestScoreSync(options) {
        const opts = options && typeof options === 'object' ? options : {};
        const hash = resolveActiveStudentHash();
        if (!hash) {
            if (isAuthenticatedFlexPage() && _authRetryTimer === null) {
                _authRetryTimer = setTimeout(() => { _authRetryTimer = null; runAuthBestScoreSync(); }, 800);
            }
            if (typeof opts.onDone === 'function') opts.onDone(_bestScore);
            return;
        }
        clearAuthRetryTimer();
        handleStudentContextChange(hash);
        _activeStudentHash = hash;
        const mirrorBest = readBaselineFromMirrors(hash);
        if (mirrorBest > _bestScore) syncHigherBestScore(mirrorBest);

        const reqCandidate = sanitizePositiveScore(opts.candidateScore);
        // Session-gate fast path: 0 chrome.storage reads on repeat reloads inside the same tab session
        if (!opts.force && reqCandidate <= 0) {
            const sessionSynced = safeStorageGet(window.sessionStorage, SESSION_SYNCED_HASH_KEY) === hash;
            const hasMirror = safeStorageGet(window.localStorage, DINO_BEST_MAP_KEY) !== null;
            const hasPending = Boolean(safeStorageGet(window.localStorage, DINO_PENDING_KEY));
            const hasLegacy = sanitizePositiveScore(safeStorageGet(window.localStorage, DINO_LEGACY_BEST_KEY)) > 0;
            if (sessionSynced && hasMirror && !hasPending && !hasLegacy) {
                _bestLoaded = true;
                if (typeof opts.onDone === 'function') opts.onDone(_bestScore);
                return;
            }
        }
        // In-tab single-flight serialization queue prevents overlapping reads/writes from regressing scores
        if (_storageBusy) {
            if (!_queuedSync) _queuedSync = { force: Boolean(opts.force), candidateScore: reqCandidate, callbacks: [] };
            else {
                if (opts.force) _queuedSync.force = true;
                if (reqCandidate > _queuedSync.candidateScore) _queuedSync.candidateScore = reqCandidate;
            }
            if (typeof opts.onDone === 'function') _queuedSync.callbacks.push(opts.onDone);
            return;
        }

        _storageBusy = true;
        const gen = _syncGen;
        readLocalAndSyncParallel([DINO_BEST_MAP_KEY, DINO_PENDING_KEY, DINO_LEGACY_BEST_KEY, LAST_STUDENT_HASH_KEY], [DINO_BEST_MAP_KEY], ({ localData, syncData, syncAvailable }) => {
            if (gen !== _syncGen) return;
            const rawLocalMirror = readLocalJsonMirror(DINO_BEST_MAP_KEY);
            const chromeLocalMap = sanitizeScoreMap(localData[DINO_BEST_MAP_KEY]);
            const rawPendingMirror = readLocalJsonMirror(DINO_PENDING_KEY);
            const chromePendingMap = sanitizePendingMap(localData[DINO_PENDING_KEY], MAX_SCORE_MAP_ENTRIES);
            const legacyScore = Math.max(sanitizePositiveScore(localData[DINO_LEGACY_BEST_KEY]), sanitizePositiveScore(safeStorageGet(window.localStorage, DINO_LEGACY_BEST_KEY)));
            const plan = planScopedBestScoreSync({
                localMap: mergeBestScoreMaps(chromeLocalMap, rawLocalMirror),
                syncMap: syncAvailable ? sanitizeScoreMap(syncData[DINO_BEST_MAP_KEY]) : {},
                pendingMap: mergePendingMaps(chromePendingMap, rawPendingMirror),
                legacyScore,
                activeHash: hash,
                candidateScore: Math.max(reqCandidate, _bestScore),
                todayDay: getTodayDayNumber()
            });

            const store = typeof chrome !== 'undefined' && chrome.storage ? chrome.storage : null;
            if (plan.writeLocal || safeStorageGet(window.localStorage, DINO_BEST_MAP_KEY) === null || !scoreMapsEqual(rawLocalMirror, plan.nextLocalMap)) {
                writeLocalJsonMirror(DINO_BEST_MAP_KEY, plan.nextLocalMap, false);
            }
            if (!scoreMapsEqual(chromeLocalMap, plan.nextLocalMap)) chromeStorageWrite(store && store.local, DINO_BEST_MAP_KEY, plan.nextLocalMap, false);
            if (syncAvailable && plan.writeSync) chromeStorageWrite(store && store.sync, DINO_BEST_MAP_KEY, plan.nextSyncMap, false);
            if (plan.writePending || !pendingMapsEqual(rawPendingMirror, plan.nextPendingMap)) writeLocalJsonMirror(DINO_PENDING_KEY, plan.nextPendingMap, true);
            if (!pendingMapsEqual(chromePendingMap, plan.nextPendingMap)) chromeStorageWrite(store && store.local, DINO_PENDING_KEY, plan.nextPendingMap, true);
            if (plan.clearLegacy) {
                safeStorageRemove(window.localStorage, DINO_LEGACY_BEST_KEY);
                chromeStorageWrite(store && store.local, DINO_LEGACY_BEST_KEY, null, true);
            }
            if (syncAvailable) safeStorageSet(window.sessionStorage, SESSION_SYNCED_HASH_KEY, hash);
            if (!isPopupContext() && localData[LAST_STUDENT_HASH_KEY] !== hash) {
                chromeStorageWrite(store && store.local, LAST_STUDENT_HASH_KEY, hash, false);
            }
            _bestLoaded = true;
            if (plan.activeBest > _bestScore) syncHigherBestScore(plan.activeBest);
            _storageBusy = false;
            if (typeof opts.onDone === 'function') opts.onDone(_bestScore);
            if (!_storageBusy && _queuedSync) {
                const next = _queuedSync;
                _queuedSync = null;
                runAuthBestScoreSync({
                    force: next.force,
                    candidateScore: next.candidateScore,
                    onDone: (s) => next.callbacks.forEach((fn) => fn(s))
                });
            }
        });
    }

    function applyExternalScoreChange(key, rawVal, updateMirror) {
        const targetHash = _activeStudentHash || getLastKnownStudentHash();
        if (key === DINO_BEST_MAP_KEY) {
            const map = sanitizeScoreMap(rawVal);
            if (!targetHash || !map[targetHash]) return;
            syncHigherBestScore(map[targetHash][0]);
            if (updateMirror) {
                const cur = sanitizeScoreMap(readLocalJsonMirror(DINO_BEST_MAP_KEY));
                const merged = pruneBestScoreMap(mergeBestScoreMaps(cur, map), targetHash, MAX_SCORE_MAP_ENTRIES);
                if (!scoreMapsEqual(cur, merged)) writeLocalJsonMirror(DINO_BEST_MAP_KEY, merged, false);
            }
        } else if (key === DINO_PENDING_KEY) {
            const pMap = sanitizePendingMap(rawVal, MAX_SCORE_MAP_ENTRIES);
            const candidate = Math.max(targetHash ? (pMap[targetHash] || 0) : 0, pMap._ || 0);
            if (candidate > 0) syncHigherBestScore(candidate);
        }
    }

    function bindBestScoreSyncListeners() {
        if (_storageSyncBound) return;
        _storageSyncBound = true;
        try {
            window.addEventListener('storage', (e) => {
                if (!e || (e.key !== DINO_BEST_MAP_KEY && e.key !== DINO_PENDING_KEY)) return;
                let parsed = null;
                try { parsed = e.newValue ? JSON.parse(e.newValue) : null; } catch (err) {}
                applyExternalScoreChange(e.key, parsed, false);
            });
        } catch (e) {}
        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged && typeof chrome.storage.onChanged.addListener === 'function') {
                chrome.storage.onChanged.addListener((changes, area) => {
                    if (!changes) return;
                    if ((area === 'local' || area === 'sync') && changes[DINO_BEST_MAP_KEY]) {
                        applyExternalScoreChange(DINO_BEST_MAP_KEY, changes[DINO_BEST_MAP_KEY].newValue, true);
                    }
                    if (area === 'local' && changes[DINO_PENDING_KEY]) {
                        applyExternalScoreChange(DINO_PENDING_KEY, changes[DINO_PENDING_KEY].newValue, false);
                    }
                });
            }
        } catch (e) {}
    }

    function loadBestScore(cb) {
        const hash = resolveActiveStudentHash();
        if (hash) { runAuthBestScoreSync({ force: true, onDone: cb }); return; }
        // Logged-out / HTTP 503 page: local-only read (0 chrome.storage.sync calls)
        const mirrorBest = readBaselineFromMirrors(null);
        if (mirrorBest > _bestScore) syncHigherBestScore(mirrorBest);
        const gen = _syncGen;
        const finishLocal = (val) => {
            if (gen !== _syncGen) return;
            _bestLoaded = true;
            if (val > _bestScore) syncHigherBestScore(val);
            if (typeof cb === 'function') cb(_bestScore);
        };
        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && typeof chrome.storage.local.get === 'function') {
                chrome.storage.local.get([DINO_BEST_MAP_KEY, DINO_PENDING_KEY, DINO_LEGACY_BEST_KEY], (data) => {
                    if (gen !== _syncGen) return;
                    if (chrome.runtime && chrome.runtime.lastError) { finishLocal(_bestScore); return; }
                    const localMap = mergeBestScoreMaps(data ? data[DINO_BEST_MAP_KEY] : null, readLocalJsonMirror(DINO_BEST_MAP_KEY));
                    const pendingMap = mergePendingMaps(data ? data[DINO_PENDING_KEY] : null, readLocalJsonMirror(DINO_PENDING_KEY));
                    const legacy = Math.max(sanitizePositiveScore(data ? data[DINO_LEGACY_BEST_KEY] : 0), sanitizePositiveScore(safeStorageGet(window.localStorage, DINO_LEGACY_BEST_KEY)));
                    finishLocal(Math.max(_bestScore, computeOfflineBest(localMap, pendingMap, legacy, null)));
                });
                return;
            }
        } catch (e) {}
        finishLocal(_bestScore);
    }

    function saveBestScore(score) {
        const clean = sanitizePositiveScore(score);
        if (clean <= 0) return;
        const hash = resolveActiveStudentHash();
        if (hash) {
            handleStudentContextChange(hash);
            _activeStudentHash = hash;
            if (clean > _bestScore) _bestScore = clean;
            const curMirror = sanitizeScoreMap(readLocalJsonMirror(DINO_BEST_MAP_KEY));
            if (clean > (curMirror[hash] ? curMirror[hash][0] : 0)) {
                curMirror[hash] = [clean, getTodayDayNumber()];
                writeLocalJsonMirror(DINO_BEST_MAP_KEY, pruneBestScoreMap(curMirror, hash, MAX_SCORE_MAP_ENTRIES), false);
            }
            runAuthBestScoreSync({ force: true, candidateScore: clean });
            return;
        }
        if (clean > _bestScore) _bestScore = clean;
        // Logged-out / HTTP 503 page: tag with last known student hash (or '_') and keep strictly local (0 sync writes)
        const ownerKey = getLastKnownStudentHash() || '_';
        const nextMirror = mergePendingMaps(readLocalJsonMirror(DINO_PENDING_KEY), { [ownerKey]: clean });
        writeLocalJsonMirror(DINO_PENDING_KEY, nextMirror, false);
        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && typeof chrome.storage.local.get === 'function') {
                chrome.storage.local.get([DINO_PENDING_KEY], (data) => {
                    if (chrome.runtime && chrome.runtime.lastError) return;
                    const stored = sanitizePendingMap(data ? data[DINO_PENDING_KEY] : null, MAX_SCORE_MAP_ENTRIES);
                    const merged = mergePendingMaps(stored, nextMirror);
                    if (!pendingMapsEqual(stored, merged)) chromeStorageWrite(chrome.storage.local, DINO_PENDING_KEY, merged, false);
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
        const r = (x, y, w, h, c) => { if (c) ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
        if (dark) {
            r(ox - 32, oy + 19, 32, 7, 'rgba(56, 189, 248, 0.14)');
            r(ox - 66, oy + 16, 34, 12, 'rgba(56, 189, 248, 0.07)');
        }
        r(ox + 26, oy, 24, 4, ink);
        r(ox + 29, oy + 1, 18, 2, muted);
        r(ox + 3, oy + 4, 74, 26, accent);
        r(ox + 3, oy + 4, 74, 3, ink);
        r(ox + 4, oy + 8, 12, 3, bg);
        r(ox + 6, oy + 9, 8, 1, dark ? '#FDE68A' : accent);
        r(ox + 3, oy + 12, 12, 10, bg);
        r(ox + 20, oy + 10, 14, 10);
        r(ox + 38, oy + 10, 14, 10);
        r(ox + 56, oy + 10, 14, 10);
        ctx.globalAlpha = 0.35;
        r(ox + 5, oy + 13, 3, 6, muted);
        r(ox + 22, oy + 11, 3, 5);
        r(ox + 40, oy + 11, 3, 5);
        r(ox + 58, oy + 11, 3, 5);
        ctx.globalAlpha = 1;
        r(ox + 17, oy + 23, 59, 3, ink);
        r(ox, oy + 21, 4, 4, dark ? '#FDE68A' : ink);
        r(ox, oy + 26, 7, 4, danger);
        r(ox + 75, oy + 22, 3, 5);
        const spoke = Math.floor(time / 3) % 2 === 0 ? 0 : 3;
        for (const wx of [ox + 14, ox + 55]) {
            const wy = oy + 26;
            r(wx - 2, wy - 2, 16, 12, bg);
            r(wx, wy, 12, 12, ink);
            r(wx + 3 + spoke, wy + 3, 3, 3, bg);
            r(wx + 6 - spoke, wy + 6, 3, 3);
        }
        const puffOff = Math.round((time * 1.8) % 18);
        ctx.globalAlpha = 0.45;
        r(ox + 80 + puffOff, oy + 23 - Math.floor(puffOff / 4), 5, 5, muted);
        r(ox + 88 + puffOff, oy + 18 - Math.floor(puffOff / 3), 4, 4);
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
        const r = (x, y, w, h, c) => { if (c) ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, vw, vh);

        if (dark) {
            r(Math.round(vw * 0.14), 38, 3, 3, subtle);
            r(Math.round(vw * 0.34), 30, 2, 2);
            r(Math.round(vw * 0.56), 46, 3, 3);
            r(Math.round(vw * 0.80), 34, 2, 2);
            const mx = Math.round(vw * 0.72);
            ctx.fillStyle = muted;
            ctx.beginPath(); ctx.arc(mx, 48, 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.arc(mx + 4, 45, 9, 0, Math.PI * 2); ctx.fill();
        } else {
            ctx.fillStyle = subtle;
            for (let cx = -Math.round((st.distance * 0.14) % 240); cx < vw + 240; cx += 240) {
                r(cx + 30, 44, 30, 5); r(cx + 38, 39, 14, 5);
                r(cx + 145, 58, 26, 4); r(cx + 151, 54, 14, 4);
            }
        }

        for (let bx = -Math.round((st.distance * 0.12) % 260); bx < vw + 260; bx += 260) {
            r(bx + 20, groundY - 34, 70, 34, subtle);
            r(bx + 44, groundY - 48, 22, 14);
            r(bx + 120, groundY - 26, 48, 26);
            r(bx + 49, groundY - 18, 12, 18, bg);
        }

        ctx.globalAlpha = dark ? 0.55 : 0.45;
        r(0, groundY, vw, 2, ink);
        for (let x = -Math.round(st.distance % 96); x < vw; x += 48) {
            r(x + 8, groundY + 7, 8, 2);
            r(x + 28, groundY + 11, 4, 2);
        }
        ctx.globalAlpha = 1;

        if (Array.isArray(st.particles)) {
            ctx.fillStyle = muted;
            for (const p of st.particles) {
                ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
                ctx.fillRect(Math.round(p.x), Math.round(groundY - p.yOff), 3, 3);
            }
            ctx.globalAlpha = 1;
        }

        for (const o of st.obstacles) {
            const ox = Math.round(o.x), oy = Math.round(groundY - (o.aboveGround || 0) - o.h);
            if (o.kind === 'aerial') drawBitmap(ctx, Math.floor(st.time / 8) % 2 === 0 ? PIX_POP_QUIZ_A : PIX_POP_QUIZ_B, ox, oy, 3, pal);
            else if (o.kind === 'fgrade') drawBitmap(ctx, PIX_RED_F, ox, oy, 3, pal);
            else if (o.kind === 'teacher') drawBitmap(ctx, PIX_TEACHER, ox, groundY - 54, 3, pal);
            else if (o.kind === 'bus') drawPixelBus(ctx, ox, oy, st.time, dark, ink, bg, accent, danger, muted);
            else if (o.kind === 'server') {
                r(ox, oy, o.w, o.h, ink);
                ctx.fillStyle = bg;
                for (let sy = oy + 6; sy < groundY - 6; sy += 9) r(ox + 4, sy, o.w - 8, 3);
                r(ox + 4, oy + 3, 4, 4, Math.floor(st.time / 10) % 2 === 0 ? danger : accent);
                const puffY = oy - 6 - Math.round((st.time * 1.4) % 14);
                ctx.globalAlpha = 0.5;
                r(ox + 12, puffY, 5, 5, muted); r(ox + 18, puffY - 6, 4, 4);
                ctx.globalAlpha = 1;
            } else if (o.kind === 'gate') {
                r(ox + 2, oy + 6, 5, o.h - 6, ink); r(ox + o.w - 7, oy + 6, 5, o.h - 6);
                r(ox, oy + 2, o.w, 8, danger); r(ox, oy + 14, o.w, 6);
                ctx.fillStyle = bg;
                for (let sx = ox + 4; sx < ox + o.w - 4; sx += 10) r(sx, oy + 2, 4, 8);
            } else {
                r(ox + 2, oy, o.w - 4, o.h - 6, ink); r(ox + 10, groundY - 6, o.w - 20, 6);
                r(ox + 6, oy + 4, o.w - 12, o.h - 14, bg);
                r(ox + 11, oy + 7, 3, 3, danger); r(ox + 17, oy + 7, 3, 3);
                r(ox + 14, oy + 10, 3, 3);
                r(ox + 11, oy + 13, 3, 3); r(ox + 17, oy + 13, 3, 3);
            }
        }

        if (st.ducking && st.onGround) {
            drawBitmap(ctx, FASTIAN_DUCK, DINO_PLAYER_X - 2, groundY - 21, 3, pal);
        } else {
            const frame = st.status === 'playing' && st.onGround ? (Math.floor(st.time / 5) % 2 === 0 ? FASTIAN_RUN_A : FASTIAN_RUN_B) : FASTIAN_RUN_A;
            drawBitmap(ctx, frame, DINO_PLAYER_X - 4, Math.round(groundY - st.yOffset - 36), 3, pal);
        }
        if (st.status === 'over') r(DINO_PLAYER_X + 5, Math.round(groundY - st.yOffset - 30), 14, 3, danger);
    }

    function updateHud(game) {
        if (!game || !game.state) return;
        const st = game.state;
        const c = game.hudCache || (game.hudCache = {});
        const isGold = Boolean(st.isNewBestFlash && st.flashTimer > 0);
        const flashing = !isGold && st.flashTimer > 0 && Math.floor(st.flashTimer / 4) % 2 === 0;
        const hiText = `HI ${String(st.best).padStart(5, '0')}`;
        const scoreText = String(st.score).padStart(5, '0');
        const mText = st.flashTimer > 0 && st.milestoneText ? st.milestoneText : '';

        if (game.hiEl && game.hiEl.isConnected) {
            if (c.hi !== hiText) { game.hiEl.textContent = hiText; c.hi = hiText; }
            if (c.hiGold !== isGold) { game.hiEl.classList.toggle('ff-ee-hud-gold', isGold); c.hiGold = isGold; }
        }
        if (game.scoreEl && game.scoreEl.isConnected) {
            if (c.score !== scoreText) { game.scoreEl.textContent = scoreText; c.score = scoreText; }
            if (c.flash !== flashing) { game.scoreEl.classList.toggle('ff-ee-hud-flash', flashing); c.flash = flashing; }
            if (c.scoreGold !== isGold) { game.scoreEl.classList.toggle('ff-ee-hud-gold', isGold); c.scoreGold = isGold; }
        }
        if (game.milestoneEl && game.milestoneEl.isConnected) {
            const mGold = Boolean(mText && st.isNewBestFlash);
            if (c.mText !== mText) {
                game.milestoneEl.hidden = !mText;
                if (mText) game.milestoneEl.textContent = mText;
                c.mText = mText;
            }
            if (c.mGold !== mGold) { game.milestoneEl.classList.toggle('ff-ee-milestone--gold', mGold); c.mGold = mGold; }
        }
        if (game.touchZonesEl && game.touchZonesEl.isConnected && c.zoneStatus !== st.status) {
            game.touchZonesEl.hidden = st.status !== 'idle';
            c.zoneStatus = st.status;
        }
        if (game.overlayEl && game.overlayEl.isConnected && (c.status !== st.status || (st.status === 'over' && c.hitKind !== st.lastHitKind))) {
            c.status = st.status;
            c.hitKind = st.lastHitKind;
            if (st.status === 'playing') {
                game.overlayEl.hidden = true;
            } else {
                game.overlayEl.hidden = false;
                if (st.status === 'over') {
                    const info = getCrashRoast(st.lastHitKind);
                    game.stampEl.hidden = false;
                    game.stampEl.textContent = info.stamp;
                    game.msgEl.textContent = info.roast;
                    game.retryEl.textContent = game.isPhone ? 'tap anywhere to retry' : 'press [space] or tap to retry';
                } else {
                    game.stampEl.hidden = true;
                    game.msgEl.textContent = st.status === 'paused' ? 'Paused' : (game.isPhone ? 'Tap to Run' : 'Press Space or Tap to Run');
                    game.retryEl.textContent = st.status === 'paused' ? (game.isPhone ? 'tap anywhere to resume' : 'press [space] or tap to resume') : 'dodge the point bus, strict teacher & pop quizzes';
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
                if (game.activeDuckPointers) game.activeDuckPointers.clear();
                if (game.activeJumpPointers) game.activeJumpPointers.clear();
                game.state.ducking = false;
                game.state.holdingJump = false;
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
        if (game.activeDuckPointers) game.activeDuckPointers.clear();
        if (game.activeJumpPointers) game.activeJumpPointers.clear();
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
        if (g.onPointerUp) window.removeEventListener('pointerup', g.onPointerUp);
        if (g.onPointerCancel) window.removeEventListener('pointercancel', g.onPointerCancel);
        if (g.activeDuckPointers) g.activeDuckPointers.clear();
        if (g.activeJumpPointers) g.activeJumpPointers.clear();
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

        const shell = el('div', 'ff-ee-game-shell');
        shell.tabIndex = -1;

        if (typeof options.onHide === 'function') {
            const hideBtn = el('button', 'ff-ee-hide-btn', '\u00D7 hide');
            hideBtn.type = 'button';
            hideBtn.setAttribute('aria-label', 'Hide runner');
            hideBtn.addEventListener('click', () => { stopGame(); options.onHide(); });
            shell.appendChild(hideBtn);
        }

        const isPhone = isPhoneTouchDevice();
        const viewport = el('div', isPhone ? 'ff-ee-viewport ff-ee-phone-zones' : 'ff-ee-viewport');
        const canvas = el('canvas', 'ff-ee-canvas');
        canvas.setAttribute('aria-label', 'FASTian Sprint mini-game canvas');
        canvas.setAttribute('role', 'img');

        let touchZonesEl = null;
        if (isPhone) {
            touchZonesEl = el('div', 'ff-ee-touch-zones');
            touchZonesEl.setAttribute('aria-hidden', 'true');
            const duckZone = el('div', 'ff-ee-zone ff-ee-zone--duck');
            const jumpZone = el('div', 'ff-ee-zone ff-ee-zone--jump');
            duckZone.appendChild(el('span', 'ff-ee-zone-label', '\u2193 HOLD DUCK'));
            jumpZone.appendChild(el('span', 'ff-ee-zone-label', '\u2191 TAP/HOLD JUMP'));
            touchZonesEl.append(duckZone, jumpZone);
        }

        const hud = el('div', 'ff-ee-hud');
        const scores = el('span', 'ff-ee-hud-scores');
        const hiEl = el('span', 'ff-ee-hud-hi');
        const scoreEl = el('span', 'ff-ee-hud-score');
        scores.append(hiEl, scoreEl);
        hud.append(el('span', 'ff-ee-hud-tag', 'FAST-NUCES \u00B7 CAMPUS RUN'), scores);

        const milestoneEl = el('div', 'ff-ee-milestone');
        milestoneEl.hidden = true;

        const overlayEl = el('div', 'ff-ee-overlay');
        const stampEl = el('div', 'ff-ee-stamp');
        stampEl.hidden = true;
        const msgEl = el('div', 'ff-ee-overlay-msg');
        const retryEl = el('div', 'ff-ee-overlay-sub');
        overlayEl.append(stampEl, msgEl, retryEl);

        viewport.appendChild(canvas);
        if (touchZonesEl) viewport.appendChild(touchZonesEl);
        viewport.append(hud, milestoneEl, overlayEl);

        const hint = el('div', 'ff-ee-hint', isPhone ? 'Hold left to duck \u00B7 Tap/hold right to jump' : 'Space / \u2191 jump \u00B7 \u2193 duck');
        shell.append(viewport, hint);
        container.appendChild(shell);

        const ctx = canvas.getContext ? canvas.getContext('2d') : null;
        if (!ctx) {
            shell.remove();
            return null;
        }

        const game = {
            shell, viewport, canvas, ctx, isPhone, touchZonesEl,
            activeDuckPointers: new Set(),
            activeJumpPointers: new Set(),
            hiEl, scoreEl, milestoneEl, overlayEl, stampEl, msgEl, retryEl,
            hudCache: {},
            vw: 640, vh: 232, groundY: 196,
            state: createDinoState(_bestScore),
            rafId: null, lastTs: 0, engaged: false, resizeObserver: null,
            onResize: null, onKeyDown: null, onKeyUp: null, onPointerUp: null,
            onPointerCancel: null, onBlur: null, onVisibility: null, onTheme: null,
            onDocPointerDown: null, onFocusIn: null
        };
        _game = game;

        viewport.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            e.preventDefault();
            game.engaged = true;
            try { shell.focus({ preventScroll: true }); } catch (err) {}
            if (game.isPhone && e.pointerType === 'touch') {
                const rect = viewport.getBoundingClientRect();
                const zone = classifyTouchZone(e.clientX, rect.left, rect.width);
                if (game.state.status === 'playing') {
                    if (zone === 'duck') {
                        game.activeDuckPointers.add(e.pointerId);
                        game.state.ducking = true;
                        return;
                    }
                    game.activeJumpPointers.add(e.pointerId);
                    game.state.holdingJump = true;
                    triggerJumpAction(game);
                    return;
                }
                if (game.state.status === 'idle') {
                    triggerJumpAction(game);
                    if (zone === 'jump') {
                        game.activeJumpPointers.add(e.pointerId);
                        game.state.holdingJump = true;
                    }
                    return;
                }
            }
            triggerJumpAction(game);
        });

        if (isPhone) {
            viewport.addEventListener('contextmenu', (e) => e.preventDefault());
            const releaseTouchPointer = (e) => {
                if (_game !== game) return;
                if (game.activeDuckPointers.delete(e.pointerId)) {
                    game.state.ducking = game.activeDuckPointers.size > 0;
                }
                if (game.activeJumpPointers.delete(e.pointerId)) {
                    game.state.holdingJump = game.activeJumpPointers.size > 0;
                }
            };
            game.onPointerUp = releaseTouchPointer;
            game.onPointerCancel = releaseTouchPointer;
            window.addEventListener('pointerup', game.onPointerUp);
            window.addEventListener('pointercancel', game.onPointerCancel);
        }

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
            game.activeDuckPointers.clear();
            game.activeJumpPointers.clear();
            game.state.ducking = false;
            game.state.holdingJump = false;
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
                game.activeDuckPointers.clear();
                game.activeJumpPointers.clear();
                game.state.ducking = false;
                game.state.holdingJump = false;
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
        runAuthBestScoreSync();
        if (emptyEl.querySelector('.ff-ee-empty-trigger')) return;

        const holder = el('div', 'ff-ee-empty-trigger');
        const openLink = el('button', 'ff-ee-play-link', 'Play while you wait');
        openLink.type = 'button';
        const gameSlot = el('div', 'ff-ee-empty-slot');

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

        const card = el('div', 'ff-ee-server-down');
        card.id = 'ff-ee-server-down';
        const inner = el('div', 'ff-ee-server-card');
        const btnRow = el('div', 'ff-ee-server-actions');
        const retryBtn = el('button', 'ff-ee-retry-btn', '\u21BB Retry Flex');
        retryBtn.type = 'button';
        retryBtn.addEventListener('click', () => location.reload());
        const toggleRawBtn = el('button', 'ff-ee-ghost-btn', 'Show Original Error');
        toggleRawBtn.type = 'button';
        let showingRaw = false;
        toggleRawBtn.addEventListener('click', () => {
            showingRaw = !showingRaw;
            card.classList.toggle('ff-ee-server-down--compact', showingRaw);
            document.body.classList.toggle('ff-ee-server-down-body--raw', showingRaw);
            if (showingRaw) restoreHiddenOriginalNodes(); else hideOriginalServerErrorNodes(card);
            toggleRawBtn.textContent = showingRaw ? 'Hide Original Error' : 'Show Original Error';
        });
        btnRow.append(retryBtn, toggleRawBtn);
        const gameSlot = el('div', 'ff-ee-server-game-slot');
        inner.append(
            el('div', 'ff-ee-server-badge', `${result.badge} \u00B7 Flex Server Down`),
            el('h1', 'ff-ee-server-title', 'FlexStudent is taking a nap right now'),
            el('p', 'ff-ee-server-desc', 'The portal returned a server error. Play a quick round of FASTian Sprint while waiting, and retry anytime.'),
            btnRow,
            gameSlot
        );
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
            runAuthBestScoreSync();
            maybeShowLateNightToast();
        }
    }

    function onNavChange() {
        if (!isUiEnabled() || isCloudflare()) {
            tearDown({ force: true });
            return;
        }
        if (!maybeMountServerDownPage()) {
            runAuthBestScoreSync();
            maybeShowLateNightToast();
        }
    }

    function tearDown(options) {
        const force = Boolean(options && options.force);
        clearNightTimer();
        clearAuthRetryTimer();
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

    function mountPopupGame(container, opts) {
        bindBestScoreSyncListeners();
        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && typeof chrome.storage.local.get === 'function') {
                chrome.storage.local.get([LAST_STUDENT_HASH_KEY, 'ff_active_student_id', 'ff_remember_meta'], (data) => {
                    if (chrome.runtime && chrome.runtime.lastError) return;
                    const storedHash = data && typeof data[LAST_STUDENT_HASH_KEY] === 'string' && HASH_KEY_RE.test(data[LAST_STUDENT_HASH_KEY])
                        ? data[LAST_STUDENT_HASH_KEY]
                        : null;
                    const h = storedHash
                        || hashStudentKey(data && data.ff_active_student_id)
                        || hashStudentKey(data && data.ff_remember_meta && data.ff_remember_meta.roll);
                    if (h) {
                        if (safeStorageGet(window.localStorage, LAST_STUDENT_HASH_KEY) !== h) {
                            safeStorageSet(window.localStorage, LAST_STUDENT_HASH_KEY, h);
                        }
                        _activeStudentHash = h;
                        if (_game) loadBestScore();
                    }
                });
            }
        } catch (e) {}
        return mountDinoGame(container, opts);
    }

    window.ffEasterEggs = {
        init,
        onNavChange,
        onUiToggle,
        mountEmptyMarksGameTrigger,
        mountPopupGame,
        stopGame,
        isGamePlaying,
        tearDown
    };

    // Self-boot on Flex pages (including 5xx recovery); skipped in popup.html
    if (!isPopupContext()) {
        init();
    }
})();
