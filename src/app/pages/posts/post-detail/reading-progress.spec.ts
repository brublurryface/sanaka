import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { ReadingProgress } from './reading-progress';

@Component({
  imports: [ReadingProgress],
  template: `
    <figure #cover></figure>
    <div
      class="controls"
      [appReadingProgress]="slug()"
      [readingElement]="body"
      [readingCover]="cover"
      #reading="readingProgress"
    >
      <span role="progressbar" [attr.aria-valuenow]="reading.percent()"></span>
      <span class="percent">{{ reading.percent() }}%</span>
    </div>
    <article #body><p>Conteúdo editorial de teste.</p></article>
  `,
})
class ReadingHost {
  readonly slug = signal('primeiro-artigo');
}

class ResizeProbe implements ResizeObserver {
  readonly observe = vi.fn();
  readonly unobserve = vi.fn();
  readonly disconnect = vi.fn();

  constructor(private readonly callback: ResizeObserverCallback) {
    observers.push(this);
  }

  notify(): void {
    this.callback([], this);
  }
}

let observers: ResizeProbe[] = [];

describe('ReadingProgress', () => {
  let fixture: ComponentFixture<ReadingHost> | undefined;
  let contentBounds: DOMRect;
  let controlsBounds: DOMRect;
  let coverBounds: DOMRect;
  let originalViewportHeight: number;

  beforeEach(() => {
    observers = [];
    originalViewportHeight = window.innerHeight;
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 900 });
    contentBounds = new DOMRect(0, 1200, 600, 1600);
    controlsBounds = new DOMRect(0, 64, 600, 36);
    coverBounds = new DOMRect(0, 0, 600, 150);
    vi.stubGlobal('ResizeObserver', ResizeProbe);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.tagName === 'ARTICLE') return contentBounds;
      if (this.tagName === 'FIGURE') return coverBounds;
      return controlsBounds;
    });
  });

  afterEach(() => {
    fixture?.destroy();
    fixture = undefined;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: originalViewportHeight,
    });
  });

  async function render(): Promise<HTMLElement> {
    await TestBed.configureTestingModule({ imports: [ReadingHost] }).compileComponents();
    fixture = TestBed.createComponent(ReadingHost);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  function percentage(view: HTMLElement): number {
    return Number(view.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow'));
  }

  it('measures a restored reading position after rendering without waiting for another scroll', async () => {
    contentBounds = new DOMRect(0, 100, 600, 1600);
    expect(percentage(await render())).toBe(50);
  });

  it('advances as the editorial body enters the viewport, clamping both ends', async () => {
    const view = await render();
    for (const [top, expected] of [
      [1200, 0],
      [500, 25],
      [100, 50],
      [-699, 99],
      [-700, 100],
      [-1200, 100],
    ]) {
      contentBounds = new DOMRect(0, top, 600, 1600);
      window.dispatchEvent(new Event('scroll'));
      fixture?.detectChanges();
      expect(percentage(view)).toBe(expected);
      expect(view.querySelector('.percent')?.textContent?.trim()).toBe(expected + '%');
    }
  });

  it('shows an intermediate percentage for a short article before its end is visible', async () => {
    contentBounds = new DOMRect(0, 800, 600, 200);
    const view = await render();
    expect(percentage(view)).toBe(50);
    contentBounds = new DOMRect(0, 700, 600, 200);
    window.dispatchEvent(new Event('scroll'));
    fixture?.detectChanges();
    expect(percentage(view)).toBe(100);
    contentBounds = new DOMRect(0, 1000, 600, 200);
    window.dispatchEvent(new Event('scroll'));
    fixture?.detectChanges();
    expect(percentage(view)).toBe(0);
  });

  it('keeps unmeasurable content at zero', async () => {
    contentBounds = new DOMRect();
    expect(percentage(await render())).toBe(0);
  });

  it('accepts subpixel scroll rounding at the visible end of a short article', async () => {
    contentBounds = new DOMRect(0, 700.25, 600, 200);
    const view = await render();
    expect(percentage(view)).toBe(100);
    contentBounds = new DOMRect(0, 701, 600, 200);
    window.dispatchEvent(new Event('scroll'));
    fixture?.detectChanges();
    expect(percentage(view)).toBe(99);
  });

  it('recalculates after content or cover dimensions change without a scroll', async () => {
    contentBounds = new DOMRect(0, 100, 600, 1600);
    const view = await render();
    expect(percentage(view)).toBe(50);
    expect(observers).toHaveLength(1);
    expect(observers[0].observe).toHaveBeenCalledWith(view.querySelector('article'));
    expect(observers[0].observe).toHaveBeenCalledWith(view.querySelector('figure'));
    expect(observers[0].observe).toHaveBeenCalledWith(view.querySelector('.controls'));
    contentBounds = new DOMRect(0, 100, 600, 2400);
    observers[0].notify();
    fixture?.detectChanges();
    expect(percentage(view)).toBe(33);
    expect(view.querySelector('.post-detail__threshold--past-cover')).toBeNull();
    expect(view.querySelector('.controls.sanaka-atmosphere-copy-shadow')).not.toBeNull();
    coverBounds = new DOMRect(0, 0, 600, 60);
    observers[0].notify();
    fixture?.detectChanges();
    expect(view.querySelector('.post-detail__threshold--past-cover')).not.toBeNull();
    expect(view.querySelector('.controls.sanaka-atmosphere-copy-shadow')).toBeNull();
    expect(percentage(view)).toBe(33);
  });

  it('measures viewport resizing and remains usable without ResizeObserver', async () => {
    vi.stubGlobal('ResizeObserver', undefined);
    contentBounds = new DOMRect(0, 100, 600, 1600);
    const view = await render();
    expect(percentage(view)).toBe(50);
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 700 });
    window.dispatchEvent(new Event('resize'));
    fixture?.detectChanges();
    expect(percentage(view)).toBe(37);
  });

  it('resets the percentage when the next article starts below the viewport in the same view', async () => {
    const view = await render();
    contentBounds = new DOMRect(0, 100, 600, 1600);
    window.dispatchEvent(new Event('scroll'));
    fixture?.detectChanges();
    expect(percentage(view)).toBe(50);
    contentBounds = new DOMRect(0, 1200, 600, 1600);
    fixture?.componentInstance.slug.set('segundo-artigo');
    fixture?.detectChanges();
    await fixture?.whenStable();
    expect(percentage(view)).toBe(0);
  });

  it('remeasures a new article at a restored position even when the target element is reused', async () => {
    const view = await render();
    contentBounds = new DOMRect(0, 300, 600, 2400);
    fixture?.componentInstance.slug.set('outro-artigo');
    fixture?.detectChanges();
    await fixture?.whenStable();
    expect(percentage(view)).toBe(25);
  });

  it('disconnects geometry observation and releases host listeners when destroyed', async () => {
    await render();
    expect(observers).toHaveLength(1);
    fixture?.destroy();
    fixture = undefined;
    expect(observers[0].disconnect).toHaveBeenCalledOnce();
    const bounds = vi.mocked(HTMLElement.prototype.getBoundingClientRect);
    bounds.mockClear();
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('resize'));
    expect(bounds).not.toHaveBeenCalled();
  });
});
