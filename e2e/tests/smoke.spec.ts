import { test, expect } from './fixtures';
import { SoundCanvasPage } from '../pages/canvas/SoundCanvasPage';

test.describe('Sound Canvas smoke', () => {
  test('loads cleanly with a rendered canvas and no console errors', async ({
    healablePage,
    testData,
    consoleErrors,
  }) => {
    const canvasPage = new SoundCanvasPage(healablePage);

    await test.step('Open the app', async () => {
      await canvasPage.navigate();
    });

    await test.step('Verify the shell and help overlay', async () => {
      await expect(canvasPage.title).toBeVisible();
      await expect(canvasPage.title).toHaveText(testData.app.title);
      await expect(canvasPage.helpHeading).toBeVisible();
      await expect(canvasPage.helpHeading).toHaveText(testData.app.helpHeading);
      await expect(canvasPage.scaleSelectLocator).toHaveValue(testData.app.defaultScale);
      await expect(canvasPage.scaleOptions).toHaveCount(testData.scales.length);
      await expect(canvasPage.undoButtonLocator).toBeDisabled();
    });

    await test.step('Verify the canvas has a non-zero bounding box', async () => {
      await expect(canvasPage.canvasLocator).toBeVisible();
      await expect(canvasPage.canvasLocator).toHaveCount(1);
      const box = await canvasPage.canvasLocator.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThan(0);
      expect(box!.height).toBeGreaterThan(0);
    });

    await test.step('Confirm the page produced no console or runtime errors', async () => {
      expect(consoleErrors).toEqual([]);
    });
  });

  test('draws a stroke with mouse drag without crashing', async ({
    healablePage,
    testData,
    consoleErrors,
  }) => {
    const canvasPage = new SoundCanvasPage(healablePage);

    await test.step('Open the app', async () => {
      await canvasPage.navigate();
    });

    await test.step('Draw a stroke on the canvas', async () => {
      await canvasPage.drawStroke(testData.drawing);
    });

    await test.step('Verify drawing registered and the help overlay dismissed', async () => {
      await expect(canvasPage.helpHeading).toBeHidden();
      await expect(canvasPage.undoButtonLocator).toBeEnabled();
      await expect(canvasPage.canvasLocator).toBeVisible();
    });

    await test.step('Confirm drawing produced no console or runtime errors', async () => {
      expect(consoleErrors).toEqual([]);
    });
  });

  test('interactive controls respond for scale, instrument, clear, and playback', async ({
    healablePage,
    testData,
  }) => {
    const canvasPage = new SoundCanvasPage(healablePage);

    await test.step('Open the app', async () => {
      await canvasPage.navigate();
    });

    await test.step('Change scale and instrument', async () => {
      await canvasPage.selectScale(testData.app.alternateScale);
      await expect(canvasPage.scaleSelectLocator).toHaveValue(testData.app.alternateScale);

      await canvasPage.selectTimbre(testData.app.alternateTimbre);
      await expect(canvasPage.timbreLabel).toHaveText(testData.app.alternateTimbreLabel);

      await canvasPage.selectBrush(testData.app.alternateBrush);
      await expect(await canvasPage.brushButton(testData.app.alternateBrush).resolved()).toBeVisible();
    });

    await test.step('Adjust volume and loop tempo', async () => {
      await canvasPage.volumeSlider.fill('10');
      await expect(canvasPage.volumeSlider).toHaveValue('10');
      await canvasPage.loopSlider.fill('8');
      await expect(canvasPage.loopDuration).toHaveText(testData.app.updatedLoop);
    });

    await test.step('Toggle eraser mode', async () => {
      await canvasPage.toggleEraser();
      await expect(canvasPage.timbreLabel).toHaveText('ERASER');
      await expect(canvasPage.radiusLabel).toBeVisible();
      await canvasPage.toggleEraser();
      await expect(canvasPage.timbreLabel).toHaveText(testData.app.alternateTimbreLabel);
      await expect(canvasPage.volumeLabel).toBeVisible();
    });

    await test.step('Draw, play, stop, and clear', async () => {
      await canvasPage.drawStroke(testData.drawing);
      await expect(canvasPage.undoButtonLocator).toBeEnabled();

      await canvasPage.clickPlay();
      await expect(canvasPage.stopButtonLocator).toBeVisible();

      await canvasPage.clickStop();
      await expect(canvasPage.playButtonLocator).toBeVisible();

      await canvasPage.clickClear();
      await expect(canvasPage.undoButtonLocator).toBeDisabled();
      await expect(canvasPage.canvasLocator).toBeVisible();
    });
  });
});
