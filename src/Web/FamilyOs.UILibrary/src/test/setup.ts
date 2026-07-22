import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// ----- jsdom polyfills for Radix / Recharts / Embla / Sonner -----

class ResizeObserverMock {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

class IntersectionObserverMock {
  readonly root: Element | null = null;
  readonly rootMargin: string = '';
  readonly thresholds: ReadonlyArray<number> = [];
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

const globalAny = globalThis as Record<string, unknown>;
globalAny.ResizeObserver ??= ResizeObserverMock as unknown;
globalAny.IntersectionObserver ??= IntersectionObserverMock as unknown;

if (typeof window !== 'undefined') {
  if (!window.matchMedia) {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }),
    });
  }

  if (typeof window.PointerEvent === 'undefined') {
    class PointerEventMock extends MouseEvent {
      pointerId = 0;
      width = 1;
      height = 1;
      pressure = 0;
      tangentialPressure = 0;
      tiltX = 0;
      tiltY = 0;
      twist = 0;
      pointerType = '';
      isPrimary = false;
    }
    // @ts-expect-error jsdom shim
    window.PointerEvent = PointerEventMock;
  }
}

if (typeof HTMLElement !== 'undefined') {
  HTMLElement.prototype.scrollIntoView ??= function scrollIntoView() {};
  HTMLElement.prototype.releasePointerCapture ??= function releasePointerCapture() {};
  HTMLElement.prototype.setPointerCapture ??= function setPointerCapture() {};
  HTMLElement.prototype.hasPointerCapture ??= function hasPointerCapture() {
    return false;
  };
}

afterEach(() => {
  cleanup();
});
