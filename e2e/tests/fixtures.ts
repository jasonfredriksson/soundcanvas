import { test as shTest } from 'playwright-self-healing';
import { expect } from '@playwright/test';
import { TestData } from '../types/test-data.types';
import rawTestData from './test-data.json' with { type: 'json' };

type CustomFixtures = {
  testData: TestData;
  consoleErrors: string[];
};

export const test = shTest.extend<CustomFixtures>({
  testData: async ({}, use) => {
    await use(rawTestData as TestData);
  },
  consoleErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      errors.push(err.message);
    });
    await use(errors);
  },
});

export { expect };
