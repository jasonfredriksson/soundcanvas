import { Locator } from '@playwright/test';
import { HealablePage } from 'playwright-self-healing';
import { BasePage } from '../base/BasePage';

export class SoundCanvasPage extends BasePage {
  constructor(healablePage: HealablePage) {
    super(healablePage);
  }

  // Interactive — healing active, used by action methods
  get undoButton() { return this.healablePage.getByRole('button', { name: 'UNDO' }); }
  get clearButton() { return this.healablePage.getByRole('button', { name: 'CLEAR' }); }
  get playButton() { return this.healablePage.getByRole('button', { name: '▶' }); }
  get stopButton() { return this.healablePage.getByRole('button', { name: '◼' }); }
  get scaleSelect() { return this.healablePage.locator('select'); }
  get canvas() { return this.healablePage.locator('canvas'); }
  get eraserButton() { return this.healablePage.locator('button[title="Eraser"]'); }

  timbreButton(name: string) {
    return this.healablePage.locator(`button[title="${name}"]`);
  }

  brushButton(name: string) {
    return this.healablePage.locator(`button[title^="${name}:"]`);
  }

  // Read-only — plain Locators for expect(), count(), isVisible(), first(), nth()
  get canvasLocator(): Locator { return this.page.locator('canvas'); }
  get title(): Locator { return this.page.getByText('SOUND CANVAS', { exact: true }); }
  get helpHeading(): Locator { return this.page.getByText('Paint Your Song', { exact: true }); }
  get undoButtonLocator(): Locator { return this.page.getByRole('button', { name: 'UNDO' }); }
  get playButtonLocator(): Locator { return this.page.getByRole('button', { name: '▶' }); }
  get stopButtonLocator(): Locator { return this.page.getByRole('button', { name: '◼' }); }
  get scaleSelectLocator(): Locator { return this.page.locator('select'); }
  get scaleOptions(): Locator { return this.page.locator('select option'); }
  get volumeSlider(): Locator { return this.page.locator('input[type="range"]').first(); }
  get loopSlider(): Locator { return this.page.locator('input[type="range"]').nth(1); }
  get loopDuration(): Locator { return this.page.getByText(/^\d+s$/); }
  get timbreLabel(): Locator { return this.page.locator('div').filter({ hasText: /^(SINE|TRIANGLE|SQUARE|SAW|FM BELL|ERASER)$/ }).first(); }
  get volumeLabel(): Locator { return this.page.getByText('VOL', { exact: true }); }
  get radiusLabel(): Locator { return this.page.getByText('RAD', { exact: true }); }

  async navigate() {
    await this.navigateTo('/');
  }

  async selectTimbre(name: string) {
    await this.timbreButton(name).click();
  }

  async selectBrush(name: string) {
    await this.brushButton(name).click();
  }

  async selectScale(scale: string) {
    await this.scaleSelect.selectOption(scale);
  }

  async clickUndo() {
    await this.undoButton.click();
  }

  async clickClear() {
    await this.clearButton.click();
  }

  async clickPlay() {
    await this.playButton.click();
  }

  async clickStop() {
    await this.stopButton.click();
  }

  async toggleEraser() {
    await this.eraserButton.click();
  }

  async drawStroke(offsets: { startX: number; startY: number; endX: number; endY: number }) {
    const box = await this.canvasLocator.boundingBox();
    if (!box) {
      throw new Error('Canvas bounding box was not available');
    }
    const startX = box.x + offsets.startX;
    const startY = box.y + offsets.startY;
    const endX = box.x + offsets.endX;
    const endY = box.y + offsets.endY;
    await this.page.mouse.move(startX, startY);
    await this.page.mouse.down();
    await this.page.mouse.move(endX, endY, { steps: 16 });
    await this.page.mouse.up();
  }

  meta(selector: string) {
    return this.page.locator(selector);
  }

}
