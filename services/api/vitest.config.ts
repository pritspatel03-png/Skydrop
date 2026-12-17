import { defineConfig } from 'vitest/config';

import { randomBytes } from 'node:crypto';

// A unique DB per invocation keeps concurrent QA and local test runs independent.
process.env.SKY_TEST_RUN = randomBytes(8).toString('hex');

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    globalSetup: ['test/globalSetup.ts'],
    setupFiles: ['test/setup.ts'],
    // Integration tests share one Postgres DB; run files one at a time so
    // fixtures from different files can't collide.
    fileParallelism: false,
  },
});
