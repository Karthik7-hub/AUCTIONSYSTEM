import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    AUDIO_PATHS,
    AUDIO_TIMESTAMPS,
    HAMMER_TIMELINE,
    computeAudioSchedule,
    stopSoldHammerAudio,
    startHammerOutcomeTimeline
} from '../src/domains/viewer/components/LiveAuctionPanel/components/OutcomeView/soldHammerAudio';

describe('soldHammerAudio synchronization & timeline', () => {
    it('exports expected public MP3 paths and measured impact constants', () => {
        expect(AUDIO_PATHS.twoHits).toBe('/audio-effects/2%20hits%20gravel%20sound.mp3');
        expect(AUDIO_PATHS.lastHit).toBe('/audio-effects/last%20hit%20gravel.mp3');
        expect(AUDIO_TIMESTAMPS.twoHitsFirstImpact).toBe(0.915);
        expect(AUDIO_TIMESTAMPS.twoHitsSecondImpact).toBe(1.407);
        expect(AUDIO_TIMESTAMPS.lastHitImpact).toBe(0.023);
        expect(AUDIO_TIMESTAMPS.twoHitsGain).toBeLessThan(AUDIO_TIMESTAMPS.lastHitGain);
    });

    it('aligns buffer impacts precisely to 0.500s, 0.992s, and 1.800s at t=0', () => {
        const schedule = computeAudioSchedule(0);

        expect(schedule.twoHits).not.toBeNull();
        expect(schedule.lastHit).not.toBeNull();

        // When Hit #1 acoustic impact (0.915s in buffer) actually sounds on timeline:
        const audibleHit1 = schedule.twoHits.whenOffsetSec +
            (AUDIO_TIMESTAMPS.twoHitsFirstImpact - schedule.twoHits.bufferOffsetSec);
        // When Hit #2 acoustic impact (1.407s in buffer) actually sounds on timeline:
        const audibleHit2 = schedule.twoHits.whenOffsetSec +
            (AUDIO_TIMESTAMPS.twoHitsSecondImpact - schedule.twoHits.bufferOffsetSec);
        // When Hit #3 acoustic impact (0.023s in buffer) actually sounds on timeline:
        const audibleHit3 = schedule.lastHit.whenOffsetSec +
            (AUDIO_TIMESTAMPS.lastHitImpact - schedule.lastHit.bufferOffsetSec);

        expect(audibleHit1).toBeCloseTo(HAMMER_TIMELINE.hit1Sec, 4);
        expect(audibleHit2).toBeCloseTo(HAMMER_TIMELINE.hit2Sec, 4);
        expect(audibleHit3).toBeCloseTo(HAMMER_TIMELINE.hit3Sec, 4);

        // Two-hits wooden decay stops cleanly BEFORE dramatic strike #3
        expect(schedule.twoHits.stopWhenOffsetSec).toBeLessThan(HAMMER_TIMELINE.hit3Sec);
    });

    it('keeps Hit #2 and Hit #3 aligned even when audio finishes decoding mid-swing', () => {
        // Suppose decoding finished 0.700s into animation (after Hit #1 at 0.500s)
        const lateSchedule = computeAudioSchedule(0.700);
        expect(lateSchedule.twoHits).not.toBeNull();
        expect(lateSchedule.lastHit).not.toBeNull();

        const remainingToHit2 = lateSchedule.twoHits.whenOffsetSec +
            (AUDIO_TIMESTAMPS.twoHitsSecondImpact - lateSchedule.twoHits.bufferOffsetSec);
        const remainingToHit3 = lateSchedule.lastHit.whenOffsetSec +
            (AUDIO_TIMESTAMPS.lastHitImpact - lateSchedule.lastHit.bufferOffsetSec);

        expect(0.700 + remainingToHit2).toBeCloseTo(HAMMER_TIMELINE.hit2Sec, 4);
        expect(0.700 + remainingToHit3).toBeCloseTo(HAMMER_TIMELINE.hit3Sec, 4);
    });

    it('omits expired strikes when elapsed time is past 1.800s', () => {
        const expired = computeAudioSchedule(1.900);
        expect(expired.twoHits).toBeNull();
        expect(expired.lastHit).toBeNull();
    });

    describe('timeline stage progression & interruption safety', () => {
        beforeEach(() => {
            vi.useFakeTimers();
            vi.spyOn(performance, 'now').mockImplementation(() => Date.now());
        });

        afterEach(() => {
            stopSoldHammerAudio();
            vi.restoreAllMocks();
            vi.useRealTimers();
        });

        it('drives stages 0..5 at exact impact timestamps and cleans up on cancel', () => {
            const stages = [];
            let finalStrikes = 0;

            const { cleanup } = startHammerOutcomeTimeline({
                playAudio: false,
                onStageChange: (s) => stages.push(s),
                onFinalStrike: () => { finalStrikes += 1; }
            });

            expect(stages).toEqual([0]);

            vi.advanceTimersByTime(520);
            expect(stages).toContain(1);

            vi.advanceTimersByTime(500); // ~1010ms total
            expect(stages).toContain(2);
            expect(finalStrikes).toBe(0);

            vi.advanceTimersByTime(810); // ~1820ms total -> Strike 3!
            expect(stages).toContain(3);
            expect(finalStrikes).toBe(1);

            vi.advanceTimersByTime(460); // ~2280ms -> Hammer disappears
            expect(stages).toContain(4);

            vi.advanceTimersByTime(400); // ~2680ms -> Final glow
            expect(stages).toContain(5);

            cleanup();
        });

        it('cancels pending final strike immediately when interrupted before 1.800s', () => {
            const stages = [];
            let finalStrikes = 0;

            const { cleanup } = startHammerOutcomeTimeline({
                playAudio: false,
                onStageChange: (s) => stages.push(s),
                onFinalStrike: () => { finalStrikes += 1; }
            });

            vi.advanceTimersByTime(600);
            expect(stages).toContain(1);
            expect(finalStrikes).toBe(0);

            // Simulate next player starting before 1.800s
            cleanup();
            vi.advanceTimersByTime(2000);
            expect(stages).not.toContain(3);
            expect(finalStrikes).toBe(0);
        });
    });
});
