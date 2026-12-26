import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR = [
  'a',
  'button:not(:disabled)',
  '[role="button"]:not(#entry-gate)',
  '[role="tab"]',
  '[role="link"]',
  'select',
  'summary',
  'label',
  'input[type="button"]',
  'input[type="submit"]',
  'input[type="checkbox"]',
  'input[type="radio"]',
  '.overview-sketch-reveal',
  '.overview-map-frame',
  '.overview-progress-seg',
  '[data-cursor="pointer"]',
].join(', ');

function detectTouchOnlyEnvironment(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  const noHover = window.matchMedia('(hover: none)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  return noHover || (coarsePointer && !finePointer);
}

export const CustomCursor: React.FC = () => {
  const [disabledForTouch, setDisabledForTouch] = useState<boolean>(detectTouchOnlyEnvironment);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  const targetRef = useRef({ x: -120, y: -120 });
  const ringRefPos = useRef({ x: -120, y: -120 });
  const hasMovedRef = useRef(false);
  const visibleRef = useRef(false);
  const hoverRef = useRef(false);
  const pressedRef = useRef(false);
  const onPaperRef = useRef(false);
  const lastTouchTimeRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const hoverMedia = window.matchMedia('(hover: none)');
    const coarseMedia = window.matchMedia('(pointer: coarse)');
    const fineMedia = window.matchMedia('(pointer: fine)');

    const syncCapabilities = () => {
      setDisabledForTouch(hoverMedia.matches || (coarseMedia.matches && !fineMedia.matches));
    };

    syncCapabilities();
    hoverMedia.addEventListener('change', syncCapabilities);
    coarseMedia.addEventListener('change', syncCapabilities);
    fineMedia.addEventListener('change', syncCapabilities);

    return () => {
      hoverMedia.removeEventListener('change', syncCapabilities);
      coarseMedia.removeEventListener('change', syncCapabilities);
      fineMedia.removeEventListener('change', syncCapabilities);
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (disabledForTouch) {
      html.classList.remove('has-custom-cursor');
      return;
    }

    html.classList.add('has-custom-cursor');

    const syncClasses = () => {
      const el = rootRef.current;
      if (!el) return;
      el.classList.toggle('is-visible', visibleRef.current);
      el.classList.toggle('is-hovering', hoverRef.current);
      el.classList.toggle('is-pressed', pressedRef.current);
      el.classList.toggle('is-on-paper', onPaperRef.current);
      el.dataset.hover = hoverRef.current ? 'true' : 'false';
      el.dataset.visible = visibleRef.current ? 'true' : 'false';
    };

    const evaluateTarget = (target: EventTarget | null) => {
      const element = target instanceof Element ? target : null;
      if (!element) {
        hoverRef.current = false;
        onPaperRef.current = false;
        syncClasses();
        return;
      }

      if (element.tagName === 'IFRAME') {
        visibleRef.current = false;
        hoverRef.current = false;
        syncClasses();
        return;
      }

      hoverRef.current = Boolean(element.closest(INTERACTIVE_SELECTOR));
      onPaperRef.current = Boolean(element.closest('.paper-modal'));
      syncClasses();
    };

    const updatePointer = (x: number, y: number, target: EventTarget | null) => {
      targetRef.current.x = x;
      targetRef.current.y = y;

      if (!hasMovedRef.current) {
        hasMovedRef.current = true;
        ringRefPos.current.x = x;
        ringRefPos.current.y = y;
        if (ringRef.current) {
          ringRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }

      visibleRef.current = true;
      evaluateTarget(target);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        lastTouchTimeRef.current = performance.now();
        visibleRef.current = false;
        setDisabledForTouch(true);
        return;
      }
      if (performance.now() - lastTouchTimeRef.current < 700) return;
      updatePointer(e.clientX, e.clientY, e.target);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (performance.now() - lastTouchTimeRef.current < 700) return;
      updatePointer(e.clientX, e.clientY, e.target);
    };

    const onTouchStart = () => {
      lastTouchTimeRef.current = performance.now();
      visibleRef.current = false;
      hoverRef.current = false;
      pressedRef.current = false;
      hasMovedRef.current = false;
      syncClasses();
      setDisabledForTouch(true);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        onTouchStart();
        return;
      }
      pressedRef.current = true;
      syncClasses();
    };

    const onPointerUp = () => {
      pressedRef.current = false;
      syncClasses();
    };

    const onMouseLeave = () => {
      visibleRef.current = false;
      hoverRef.current = false;
      pressedRef.current = false;
      syncClasses();
    };

    const onScrollOrMutate = () => {
      if (!visibleRef.current || !hasMovedRef.current) return;
      const under = document.elementFromPoint(targetRef.current.x, targetRef.current.y);
      evaluateTarget(under);
    };

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(48, Math.max(4, now - lastTs));
      lastTs = now;

      if (hasMovedRef.current && ringRef.current) {
        const dx = targetRef.current.x - ringRefPos.current.x;
        const dy = targetRef.current.y - ringRefPos.current.y;

        if (Math.abs(dx) > 0.08 || Math.abs(dy) > 0.08) {
          const ease = 1 - Math.exp(-dt * 0.0155);
          ringRefPos.current.x += dx * ease;
          ringRefPos.current.y += dy * ease;
        } else {
          ringRefPos.current.x = targetRef.current.x;
          ringRefPos.current.y = targetRef.current.y;
        }

        ringRef.current.style.transform = `translate3d(${ringRefPos.current.x.toFixed(2)}px, ${ringRefPos.current.y.toFixed(2)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('blur', onMouseLeave);
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('scroll', onScrollOrMutate, { passive: true, capture: true });

    return () => {
      cancelAnimationFrame(rafId);
      html.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('blur', onMouseLeave);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('scroll', onScrollOrMutate, true);
    };
  }, [disabledForTouch]);

  // Re-activate if user touches earlier on a hybrid laptop and then moves a real mouse later
  useEffect(() => {
    if (!disabledForTouch) return;
    if (detectTouchOnlyEnvironment()) return;

    const onMouseRestore = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && performance.now() - lastTouchTimeRef.current > 700) {
        setDisabledForTouch(false);
      }
    };
    window.addEventListener('pointermove', onMouseRestore, { passive: true });
    return () => window.removeEventListener('pointermove', onMouseRestore);
  }, [disabledForTouch]);

  if (disabledForTouch) return null;

  return (
    <div
      ref={rootRef}
      id="custom-cursor"
      className="custom-cursor-layer"
      aria-hidden="true"
      data-hover="false"
      data-visible="false"
    >
      <div ref={ringRef} id="custom-cursor-ring" className="custom-cursor__ring">
        <span className="custom-cursor__ring-core" />
      </div>
      <div ref={dotRef} id="custom-cursor-dot" className="custom-cursor__dot">
        <span className="custom-cursor__dot-core" />
      </div>
    </div>
  );
};
