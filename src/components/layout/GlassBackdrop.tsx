'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';

export default function GlassBackdrop({ className, priority = false, detail = false }: {
  className: string;
  priority?: boolean;
  detail?: boolean;
}) {
  const backdrop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const imageLayer = backdrop.current;
    const scene = imageLayer?.closest<HTMLElement>('[data-glass-scene]');
    if (!imageLayer || !scene) return;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    let pointer: { x: number; y: number } | undefined;
    let x = 0;
    let y = 0;
    let frame = 0;
    let visible = false;

    const update = () => {
      frame = 0;
      const bounds = scene.getBoundingClientRect();
      const enabled = !reducedMotion.matches;
      const travel = clamp((innerHeight / 2 - (bounds.top + bounds.height / 2)) / innerHeight, -1, 1);
      const localX = enabled && pointer ? clamp((pointer.x - bounds.left) / bounds.width - .5, -.5, .5) : 0;
      const localY = enabled && pointer ? clamp((pointer.y - bounds.top) / bounds.height - .5, -.5, .5) : 0;
      const nextX = localX * -91;
      const nextY = enabled ? travel * 68 + localY * -54 : 0;
      const progress = enabled && bounds.top >= 0
        ? clamp((innerHeight - bounds.top) / (Math.min(bounds.height, innerHeight) * .94), 0, 1)
        : 1;

      x = Math.abs(nextX - x) < .35 ? nextX : x + (nextX - x) * .22;
      y = Math.abs(nextY - y) < .35 ? nextY : y + (nextY - y) * .22;
      imageLayer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      scene.style.setProperty('--scene-progress', progress.toFixed(3));
      scene.dispatchEvent(new Event('glassframe'));
      if (x !== nextX || y !== nextY) schedule();
    };

    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(update);
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || reducedMotion.matches) return;
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    };
    const leave = () => {
      pointer = undefined;
      schedule();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
        pointer = undefined;
      }
    }, { rootMargin: '80px' });

    observer.observe(scene);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    scene.addEventListener('pointermove', move, { passive: true });
    scene.addEventListener('pointerleave', leave);
    reducedMotion.addEventListener('change', leave);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      scene.removeEventListener('pointermove', move);
      scene.removeEventListener('pointerleave', leave);
      reducedMotion.removeEventListener('change', leave);
    };
  }, []);

  return (
    <div ref={backdrop} className={`glass-backdrop ${className}`} aria-hidden="true">
      <Image className="scene-image" src={detail ? '/studio-glass-detail.webp' : '/studio-glass.webp'} alt="" fill preload={priority} unoptimized />
    </div>
  );
}
