'use client';

import { useEffect, useRef } from 'react';
import { useScroll } from 'framer-motion';

export default function Assembly() {
  const stage = useRef<HTMLElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start start', 'end end'] });

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    import('./assembly-scene').then(({ buildAssembly }) => {
      if (!cancelled) dispose = buildAssembly(host, scrollYProgress);
    }).catch(() => { /* The poster and links remain available. */ });
    return () => { cancelled = true; dispose?.(); };
  }, [scrollYProgress]);

  return <section className="assembly" ref={stage}>
    <div className="assembly-sticky">
      <div className="assembly-copy">
        <p>Kestro Studios</p>
        <h1>Software,<br/>layer by layer.</h1>
        <p>Games, apps and the systems that run them.</p>
        <div className="hero-actions"><a className="studio-button" href="/contact">Start a project</a><a href="#services">Explore services ↓</a></div>
      </div>
      <div className="assembly-object" ref={mount} role="img" aria-label="Exploded view of a glass display, cobalt interface and machined logic board" />
    </div>
  </section>;
}
