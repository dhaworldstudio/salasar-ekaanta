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

  const cursorWrapRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  const targetRef = useRef({ x: -120, y: -120 });
  const ringPosRef = useRef({ x: -120, y: -120 });
  const hasMovedRef = useRef(false);
  const visibleRef = useRef(false);
  const modeRef = useRef<'default' | 'link' | 'labeled'>('default');
  const labelTextRef = useRef('');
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

    const syncState = () => {
      const wrap = cursorWrapRef.current;
      const dot = dotRef.current;
      const lbl = labelRef.current;
      if (!wrap || !dot) return;

      const isVisible = visibleRef.current;
      const isLink = modeRef.current === 'link';
      const isLabeled = modeRef.current === 'labeled';

      wrap.classList.toggle('is-visible', isVisible);
      wrap.classList.toggle('is-hidden', !isVisible);
      wrap.classList.toggle('is-link', isLink);
      wrap.classList.toggle('is-labeled', isLabeled);
      wrap.classList.toggle('is-on-paper', onPaperRef.current);
      wrap.dataset.hover = isLink || isLabeled ? 'true' : 'false';
      wrap.dataset.mode = modeRef.current;
      wrap.dataset.visible = isVisible ? 'true' : 'false';

      dot.classList.toggle('is-visible', isVisible);
      dot.classList.toggle('is-hidden', !isVisible || isLabeled);
      dot.classList.toggle('is-on-paper', onPaperRef.current);

      if (lbl && lbl.textContent !== labelTextRef.current) {
        lbl.textContent = labelTextRef.current;
      }
    };

    const evaluateTarget = (target: EventTarget | null) => {
      const element = target instanceof Element ? target : null;
      if (!element) {
        modeRef.current = 'default';
        labelTextRef.current = '';
        onPaperRef.current = false;
        syncState();
        return;
      }

      if (element.tagName === 'IFRAME') {
        visibleRef.current = false;
        modeRef.current = 'default';
        labelTextRef.current = '';
        syncState();
        return;
      }

      onPaperRef.current = Boolean(element.closest('.paper-modal'));

      const dataCursorEl = element.closest('[data-cursor]');
      const dataVal = dataCursorEl?.getAttribute('data-cursor')?.trim() ?? '';

      if (dataVal && dataVal.toLowerCase() !== 'link') {
        modeRef.current = 'labeled';
        labelTextRef.current = dataVal;
      } else if (dataVal.toLowerCase() === 'link' || element.closest(INTERACTIVE_SELECTOR)) {
        modeRef.current = 'link';
        labelTextRef.current = '';
      } else {
        modeRef.current = 'default';
        labelTextRef.current = '';
      }

      syncState();
    };

    const updatePointer = (x: number, y: number, target: EventTarget | null) => {
      targetRef.current.x = x;
      targetRef.current.y = y;

      if (!hasMovedRef.current) {
        hasMovedRef.current = true;
        ringPosRef.current.x = x;
        ringPosRef.current.y = y;
        if (cursorWrapRef.current) {
          cursorWrapRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }
        if (dotRef.current) {
          dotRef.current.style.transition = 'none';
          dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          void dotRef.current.offsetWidth;
          dotRef.current.style.transition = '';
        }
      } else if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }

      visibleRef.current = true;
      evaluateTarget(target);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        lastTouchTimeRef.current = performance.now();
        visibleRef.current = false;
        syncState();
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
      modeRef.current = 'default';
      labelTextRef.current = '';
      hasMovedRef.current = false;
      syncState();
      setDisabledForTouch(true);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        onTouchStart();
      }
    };

    const onMouseLeave = () => {
      visibleRef.current = false;
      modeRef.current = 'default';
      labelTextRef.current = '';
      syncState();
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

      if (hasMovedRef.current && cursorWrapRef.current) {
        const dx = targetRef.current.x - ringPosRef.current.x;
        const dy = targetRef.current.y - ringPosRef.current.y;

        if (Math.abs(dx) > 0.08 || Math.abs(dy) > 0.08) {
          // Matches smooth GSAP-like quickTo outer circle progression (~71% by 100ms)
          const ease = 1 - Math.exp(-dt * 0.0145);
          ringPosRef.current.x += dx * ease;
          ringPosRef.current.y += dy * ease;
        } else {
          ringPosRef.current.x = targetRef.current.x;
          ringPosRef.current.y = targetRef.current.y;
        }

        cursorWrapRef.current.style.transform = `translate3d(${ringPosRef.current.x.toFixed(2)}px, ${ringPosRef.current.y.toFixed(2)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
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
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('blur', onMouseLeave);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('scroll', onScrollOrMutate, true);
    };
  }, [disabledForTouch]);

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
    <>
      <div
        ref={cursorWrapRef}
        id="custom-cursor"
        className="custom-cursor"
        aria-hidden="true"
        data-hover="false"
        data-mode="default"
        data-visible="false"
      >
        <div className="cursor-ring">
          <span ref={labelRef} id="cursor-label" className="cursor-label" />
        </div>
      </div>
      <div ref={dotRef} id="cursor-dot" className="cursor-dot" aria-hidden="true">
        <span className="cursor-dot__core" />
      </div>
    </>
  );
};
