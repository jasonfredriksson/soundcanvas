import { test, expect } from './fixtures';
import { SoundCanvasPage } from '../pages/canvas/SoundCanvasPage';

test.describe('Social metadata', () => {
  test('publishes a description, Open Graph image, and a page heading', async ({ healablePage }) => {
    const canvas = new SoundCanvasPage(healablePage);
    await canvas.navigate();

    await expect(canvas.meta('meta[name="description"]')).toHaveAttribute(
      'content',
      'Sound Canvas: paint with sound in the browser.',
    );
    await expect(canvas.meta('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://jasonautomates.com/og-image.png',
    );
    await expect(canvas.meta('meta[property="og:title"]')).toHaveAttribute('content', 'Sound Canvas');
    await expect(canvas.meta('h1')).toHaveText('Sound Canvas');
  });
});
