/**
 * Antigravity Unified Test Runner
 * Executes all test modules inside server/tests/
 */
const runAuthTests = require('./auth.test');
const runEngineTests = require('./engine.test');

class TestSuite {
    constructor() {
        this.total = 0;
        this.passed = 0;
        this.failed = 0;
        this.startTime = Date.now();
    }

    section(title) {
        console.log(`\n======================================================`);
        console.log(`  ${title}`);
        console.log(`======================================================`);
    }

    async test(name, fn) {
        this.total++;
        try {
            const result = await fn();
            if (result === true) {
                console.log(`  ✅ PASS: ${name}`);
                this.passed++;
            } else {
                console.error(`  ❌ FAIL: ${name}`);
                this.failed++;
            }
        } catch (err) {
            console.error(`  ❌ FAIL (Exception): ${name} -> ${err.message}`);
            this.failed++;
        }
    }

    summary() {
        const elapsedMs = Date.now() - this.startTime;
        console.log('\n======================================================');
        console.log(`  TEST RUN COMPLETE in ${elapsedMs}ms`);
        console.log(`  Total: ${this.total} | Passed: ${this.passed} | Failed: ${this.failed}`);
        console.log('======================================================\n');
        return this.failed === 0;
    }
}

async function runAll() {
    const suite = new TestSuite();

    await runAuthTests(suite);
    await runEngineTests(suite);

    const success = suite.summary();
    process.exit(success ? 0 : 1);
}

runAll().catch(err => {
    console.error('Fatal Runner Error:', err);
    process.exit(1);
});
