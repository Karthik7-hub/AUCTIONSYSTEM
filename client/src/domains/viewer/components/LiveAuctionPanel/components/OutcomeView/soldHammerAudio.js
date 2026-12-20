/**
 * Precision Web Audio controller and shared timeline for the 3-strike SOLD hammer animation.
 *
 * Measured acoustic impact offsets in the supplied MP3 assets:
 * - "2 hits gravel sound.mp3": hit #1 at 0.915s, hit #2 at 1.407s (492ms gap)
 * - "last hit gravel.mp3": main impact at 0.023s with natural ~3.5s cinematic reverb
 */

export const AUDIO_PATHS = {
    twoHits: '/audio-effects/2%20hits%20gravel%20sound.mp3',
    lastHit: '/audio-effects/last%20hit%20gravel.mp3'
};

export const AUDIO_TIMESTAMPS = {
    twoHitsFirstImpact: 0.915,
    twoHitsSecondImpact: 1.407,
    twoHitsPreRoll: 0.005,
    twoHitsFadeStartAfterHit2: 0.440,
    twoHitsFadeDuration: 0.220,
    lastHitImpact: 0.023,
    twoHitsGain: 0.62,
    lastHitGain: 1.0
};

export const HAMMER_TIMELINE = {
    hit1Sec: 0.500,
    hit2Sec: 0.992,
    hit3Sec: 1.800,
    hammerExitSec: 2.250,
    finalGlowSec: 2.650
};

let audioCtx = null;
let rawBuffersPromise = null;
let decodedBuffersPromise = null;
let cachedDecodedBuffers = null;
let cachedRawBuffers = null;
let unlockListenersInstalled = false;
let currentGeneration = 0;
let activeNodes = [];

const getAudioContextClass = () => {
    if (typeof window === 'undefined') return null;
    return window.AudioContext || window.webkitAudioContext || null;
};

const ensureAudioContext = () => {
    if (audioCtx) return audioCtx;
    const AudioCtx = getAudioContextClass();
    if (!AudioCtx) return null;
    try {
        audioCtx = new AudioCtx();
    } catch {
        audioCtx = null;
    }
    return audioCtx;
};

const playSilentUnlockPulse = (ctx) => {
    if (!ctx || ctx.state !== 'running') return;
    try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
    } catch {
        // Ignore silent unlock pulse errors on strict runtimes
    }
};

const fetchRawAudioBuffers = () => {
    if (cachedRawBuffers) return Promise.resolve(cachedRawBuffers);
    if (rawBuffersPromise) return rawBuffersPromise;
    if (typeof fetch !== 'function') return Promise.resolve(null);

    rawBuffersPromise = Promise.all([
        fetch(AUDIO_PATHS.twoHits).then((res) => {
            if (!res.ok) throw new Error(`Audio fetch failed: ${res.status}`);
            return res.arrayBuffer();
        }),
        fetch(AUDIO_PATHS.lastHit).then((res) => {
            if (!res.ok) throw new Error(`Audio fetch failed: ${res.status}`);
            return res.arrayBuffer();
        })
    ])
        .then(([twoHitsRaw, lastHitRaw]) => {
            cachedRawBuffers = { twoHitsRaw, lastHitRaw };
            return cachedRawBuffers;
        })
        .catch(() => {
            rawBuffersPromise = null;
            return null;
        });

    return rawBuffersPromise;
};

/**
 * Fetches and decodes both MP3 assets into reusable Web Audio AudioBuffers.
 * Safe to call multiple times before playback starts.
 */
export const preloadSoldHammerAudio = () => {
    if (cachedDecodedBuffers) return Promise.resolve(cachedDecodedBuffers);
    if (decodedBuffersPromise) return decodedBuffersPromise;

    const ctx = ensureAudioContext();
    if (!ctx) return Promise.resolve(null);

    decodedBuffersPromise = fetchRawAudioBuffers()
        .then(async (raw) => {
            if (!raw) return null;
            const [twoHits, lastHit] = await Promise.all([
                ctx.decodeAudioData(raw.twoHitsRaw.slice(0)),
                ctx.decodeAudioData(raw.lastHitRaw.slice(0))
            ]);
            cachedDecodedBuffers = { twoHits, lastHit };
            return cachedDecodedBuffers;
        })
        .catch(() => {
            decodedBuffersPromise = null;
            return null;
        });

    return decodedBuffersPromise;
};

/**
 * Unlocks AudioContext on user gesture so desktop and mobile autoplay restrictions are cleared
 * before any live SOLD event arrives.
 */
export const unlockSoldHammerAudio = async () => {
    const ctx = ensureAudioContext();
    if (!ctx) return false;

    try {
        if (ctx.state === 'suspended') {
            await ctx.resume();
        }
        if (ctx.state === 'running') {
            playSilentUnlockPulse(ctx);
            preloadSoldHammerAudio();
            return true;
        }
    } catch {
        // Retry on next user gesture
    }
    return ctx.state === 'running';
};

/**
 * Registers once-until-unlocked gesture listeners for desktop and mobile browsers.
 */
export const installAudioUnlockListeners = () => {
    if (typeof window === 'undefined' || unlockListenersInstalled) return () => {};
    unlockListenersInstalled = true;

    const events = ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown', 'click'];

    const cleanup = () => {
        events.forEach((ev) => window.removeEventListener(ev, handleGesture, true));
        unlockListenersInstalled = false;
    };

    const handleGesture = async () => {
        const unlocked = await unlockSoldHammerAudio();
        if (unlocked) {
            cleanup();
        }
    };

    events.forEach((ev) => window.addEventListener(ev, handleGesture, { capture: true, passive: true }));

    return cleanup;
};

/**
 * Pure schedule calculator mapping timeline hit targets to buffer start offsets
 * while stripping leading silence cleanly.
 */
export const computeAudioSchedule = (elapsedSec = 0) => {
    const elapsed = Math.max(0, Number(elapsedSec) || 0);
    const {
        twoHitsFirstImpact,
        twoHitsSecondImpact,
        twoHitsPreRoll,
        twoHitsFadeStartAfterHit2,
        twoHitsFadeDuration,
        lastHitImpact
    } = AUDIO_TIMESTAMPS;
    const { hit1Sec, hit2Sec, hit3Sec } = HAMMER_TIMELINE;

    let twoHits = null;
    const targetHit1Wait = hit1Sec - elapsed;
    const targetHit2Wait = hit2Sec - elapsed;

    if (targetHit1Wait >= -0.025) {
        // Align buffer 0.915s -> timeline 0.500s (so 1.407s naturally hits 0.992s)
        const baseStartSec = targetHit1Wait - twoHitsPreRoll;
        if (baseStartSec >= 0) {
            const fadeStartOffset = hit2Sec - elapsed + twoHitsFadeStartAfterHit2;
            twoHits = {
                whenOffsetSec: baseStartSec,
                bufferOffsetSec: twoHitsFirstImpact - twoHitsPreRoll,
                fadeStartWhenOffsetSec: fadeStartOffset,
                fadeDurationSec: twoHitsFadeDuration,
                stopWhenOffsetSec: fadeStartOffset + twoHitsFadeDuration + 0.02
            };
        } else {
            const trim = -baseStartSec;
            const fadeStartOffset = Math.max(0.05, hit2Sec - elapsed + twoHitsFadeStartAfterHit2);
            twoHits = {
                whenOffsetSec: 0,
                bufferOffsetSec: (twoHitsFirstImpact - twoHitsPreRoll) + trim,
                fadeStartWhenOffsetSec: fadeStartOffset,
                fadeDurationSec: twoHitsFadeDuration,
                stopWhenOffsetSec: fadeStartOffset + twoHitsFadeDuration + 0.02
            };
        }
    } else if (targetHit2Wait >= -0.02) {
        // Late decode fallback: jump cleanly to strike #2
        const startOffset = Math.max(0, targetHit2Wait - twoHitsPreRoll);
        const trim = targetHit2Wait < twoHitsPreRoll ? (twoHitsPreRoll - targetHit2Wait) : 0;
        const fadeStartOffset = Math.max(0.05, targetHit2Wait + twoHitsFadeStartAfterHit2);
        twoHits = {
            whenOffsetSec: startOffset,
            bufferOffsetSec: Math.max(0, (twoHitsSecondImpact - twoHitsPreRoll) + trim),
            fadeStartWhenOffsetSec: fadeStartOffset,
            fadeDurationSec: twoHitsFadeDuration,
            stopWhenOffsetSec: fadeStartOffset + twoHitsFadeDuration + 0.02
        };
    }

    let lastHit = null;
    const targetHit3Wait = hit3Sec - elapsed;
    if (targetHit3Wait >= -0.025) {
        const rawStart = targetHit3Wait - lastHitImpact;
        if (rawStart >= 0) {
            lastHit = {
                whenOffsetSec: rawStart,
                bufferOffsetSec: 0
            };
        } else {
            lastHit = {
                whenOffsetSec: 0,
                bufferOffsetSec: Math.max(0, -rawStart)
            };
        }
    }

    return { twoHits, lastHit };
};

/**
 * Stops and disconnects any pending or playing hammer audio nodes immediately.
 */
export const stopSoldHammerAudio = () => {
    currentGeneration += 1;
    const nodesToStop = activeNodes;
    activeNodes = [];

    if (!audioCtx || nodesToStop.length === 0) return;

    const now = audioCtx.currentTime;
    nodesToStop.forEach(({ source, gain, scheduledStartTime }) => {
        try {
            gain.gain.cancelScheduledValues(now);
            if (scheduledStartTime <= now + 0.005) {
                // Quick 12ms fade avoids an audible click when interrupted mid-playback
                gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
                gain.gain.linearRampToValueAtTime(0.0001, now + 0.012);
                source.stop(now + 0.016);
            } else {
                source.stop(0);
            }
        } catch {
            // Node already stopped
        }
    });
};

const scheduleNodesOnRunningContext = (ctx, buffers, baseTime, elapsedSec, generation) => {
    if (generation !== currentGeneration || !ctx || ctx.state !== 'running' || !buffers) {
        return false;
    }

    const schedule = computeAudioSchedule(elapsedSec);
    const createdNodes = [];

    if (schedule.twoHits && buffers.twoHits) {
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = buffers.twoHits;

        const startAt = baseTime + schedule.twoHits.whenOffsetSec;
        const fadeAt = baseTime + schedule.twoHits.fadeStartWhenOffsetSec;
        const stopAt = baseTime + schedule.twoHits.stopWhenOffsetSec;

        gain.gain.setValueAtTime(AUDIO_TIMESTAMPS.twoHitsGain, startAt);
        gain.gain.setValueAtTime(AUDIO_TIMESTAMPS.twoHitsGain, Math.max(startAt, fadeAt));
        gain.gain.linearRampToValueAtTime(0.0001, Math.max(startAt + 0.02, stopAt - 0.02));

        src.connect(gain);
        gain.connect(ctx.destination);

        const maxOffset = Math.max(0, buffers.twoHits.duration - 0.02);
        const offset = Math.min(schedule.twoHits.bufferOffsetSec, maxOffset);
        src.start(startAt, offset);
        src.stop(Math.max(startAt + 0.02, stopAt));

        const record = { source: src, gain, scheduledStartTime: startAt };
        src.onended = () => {
            activeNodes = activeNodes.filter((n) => n !== record);
        };
        createdNodes.push(record);
    }

    if (schedule.lastHit && buffers.lastHit) {
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = buffers.lastHit;

        const startAt = baseTime + schedule.lastHit.whenOffsetSec;
        gain.gain.setValueAtTime(AUDIO_TIMESTAMPS.lastHitGain, startAt);

        src.connect(gain);
        gain.connect(ctx.destination);

        const maxOffset = Math.max(0, buffers.lastHit.duration - 0.02);
        const offset = Math.min(schedule.lastHit.bufferOffsetSec, maxOffset);
        src.start(startAt, offset);

        const record = { source: src, gain, scheduledStartTime: startAt };
        src.onended = () => {
            activeNodes = activeNodes.filter((n) => n !== record);
        };
        createdNodes.push(record);
    }

    activeNodes = createdNodes;
    return createdNodes.length > 0;
};

/**
 * Starts the shared visual + Web Audio 3-strike outcome timeline.
 * Returns `{ cleanup, animationDelayMs }` so CSS hammer keyframes and audio stay locked together.
 */
export const startHammerOutcomeTimeline = ({
    playAudio = false,
    onStageChange,
    onFinalStrike
} = {}) => {
    stopSoldHammerAudio();
    const myGen = currentGeneration;

    const nowPerf = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const ctx = playAudio ? ensureAudioContext() : null;
    const isCtxRunningSync = Boolean(playAudio && ctx && ctx.state === 'running');

    // Hit #1 is already 0.495s ahead of t=0, giving Web Audio ample hardware headroom with 0ms visual delay
    let audioOriginTime = isCtxRunningSync ? ctx.currentTime : null;
    const perfOriginMs = nowPerf;

    let lastStage = 0;
    let finalStrikeFired = false;
    let rafId = null;
    let fallbackTimerId = null;
    let cancelled = false;

    if (onStageChange) onStageChange(0);

    // Schedule Web Audio synchronously if unlocked & decoded, or catch up cleanly once preloaded
    if (playAudio && ctx) {
        const tryScheduleAudio = async () => {
            if (cancelled || myGen !== currentGeneration) return;
            if (ctx.state === 'suspended') {
                try {
                    await ctx.resume();
                } catch {
                    // Autoplay locked without prior interaction; never queue stale zombie sounds
                    return;
                }
            }
            if (cancelled || myGen !== currentGeneration || ctx.state !== 'running') {
                return;
            }
            if (typeof document !== 'undefined' && document.hidden) {
                return;
            }

            const buffers = cachedDecodedBuffers || await preloadSoldHammerAudio();
            if (cancelled || myGen !== currentGeneration || !buffers || ctx.state !== 'running') {
                return;
            }

            const currentPerf = typeof performance !== 'undefined' ? performance.now() : Date.now();
            const elapsedSec = Math.max(0, (currentPerf - perfOriginMs) / 1000);
            if (elapsedSec > HAMMER_TIMELINE.hit3Sec + 0.05) {
                return;
            }

            audioOriginTime = ctx.currentTime - elapsedSec;
            scheduleNodesOnRunningContext(ctx, buffers, ctx.currentTime, elapsedSec, myGen);
        };

        if (isCtxRunningSync && cachedDecodedBuffers) {
            scheduleNodesOnRunningContext(ctx, cachedDecodedBuffers, audioOriginTime, 0, myGen);
        } else {
            tryScheduleAudio();
        }
    }

    const computeElapsedSec = () => {
        if (audioOriginTime !== null && ctx && ctx.state === 'running') {
            return Math.max(0, ctx.currentTime - audioOriginTime);
        }
        const cur = typeof performance !== 'undefined' ? performance.now() : Date.now();
        return Math.max(0, (cur - perfOriginMs) / 1000);
    };

    const tick = () => {
        if (cancelled || myGen !== currentGeneration) return;

        const elapsed = computeElapsedSec();
        let nextStage = 0;

        if (elapsed >= HAMMER_TIMELINE.finalGlowSec) {
            nextStage = 5;
        } else if (elapsed >= HAMMER_TIMELINE.hammerExitSec) {
            nextStage = 4;
        } else if (elapsed >= HAMMER_TIMELINE.hit3Sec) {
            nextStage = 3;
        } else if (elapsed >= HAMMER_TIMELINE.hit2Sec) {
            nextStage = 2;
        } else if (elapsed >= HAMMER_TIMELINE.hit1Sec) {
            nextStage = 1;
        }

        if (nextStage !== lastStage) {
            lastStage = nextStage;
            if (onStageChange) onStageChange(nextStage);
        }

        if (nextStage >= 3 && !finalStrikeFired) {
            finalStrikeFired = true;
            if (onFinalStrike) onFinalStrike();
        }

        if (nextStage < 5) {
            if (typeof requestAnimationFrame === 'function') {
                rafId = requestAnimationFrame(tick);
            } else {
                fallbackTimerId = setTimeout(tick, 16);
            }
        }
    };

    if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(tick);
    } else {
        fallbackTimerId = setTimeout(tick, 16);
    }

    return {
        cleanup: () => {
            cancelled = true;
            if (rafId !== null && typeof cancelAnimationFrame === 'function') {
                cancelAnimationFrame(rafId);
            }
            if (fallbackTimerId !== null) {
                clearTimeout(fallbackTimerId);
            }
            if (playAudio && myGen === currentGeneration) {
                stopSoldHammerAudio();
            }
        }
    };
};

export const getAudioEngineDebugState = () => ({
    contextState: audioCtx?.state || 'uninitialized',
    isDecodedReady: Boolean(cachedDecodedBuffers),
    activeNodeCount: activeNodes.length,
    generation: currentGeneration
});
