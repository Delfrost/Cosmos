'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Dimensions (fallback to window dimensions if Next.js mounts with 0 width/height during transitions)
    const width = containerRef.current.clientWidth || window.innerWidth;
    const height = containerRef.current.clientHeight || window.innerHeight;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 100, 220);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // Grid Dimensions
    const cols = 55;
    const rows = 40;
    const spacing = 10;
    const particleCount = cols * rows;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    // Color gradient setup (Indigo to Violet spectrum)
    const colorStart = new THREE.Color('#6366f1'); // Royal Indigo
    const colorEnd = new THREE.Color('#c084fc');   // Orchid Purple

    // Initialize grid positions
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        // Centered grid coords
        const x = (c - cols / 2) * spacing;
        const z = (r - rows / 2) * spacing;
        const y = 0; // Wave starts flat

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        // Apply color gradient based on column
        const ratio = c / cols;
        const color = new THREE.Color().lerpColors(colorStart, colorEnd, ratio);
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
      }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Particle Shader / Material
    const material = new THREE.PointsMaterial({
      size: 1.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particleSystem = new THREE.Points(geometry, material);
    // Angle the grid slightly for a nice 3D perspective
    particleSystem.rotation.x = -Math.PI / 8;
    scene.add(particleSystem);

    // Mouse Tracking & Raycasting
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); // Flat surface plane
    const intersectPoint = new THREE.Vector3();

    const handleMouseMove = (event: MouseEvent) => {
      // Normalised coordinates
      mouse.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      mouse.targetY = (event.clientY / window.innerHeight - 0.5) * -2;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Animation variables
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const time = clock.getElapsedTime();
      const posAttr = geometry.attributes.position;
      const array = posAttr.array as Float32Array;

      // Parallax camera movement
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      camera.position.x = mouse.x * 60;
      camera.position.y = 100 + mouse.y * 30;
      camera.lookAt(0, -10, 0);

      // Perform raycasting against the plane to find mouse intersection
      raycaster.setFromCamera(new THREE.Vector2(mouse.targetX, mouse.targetY), camera);
      const hasIntersection = raycaster.ray.intersectPlane(plane, intersectPoint);

      // Local mouse position relative to the grid rotation
      const localIntersect = hasIntersection 
        ? intersectPoint.clone().applyMatrix4(particleSystem.matrixWorld.invert())
        : new THREE.Vector3(99999, 99999, 99999);

      // Update grid heights
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const px = array[i * 3];
          const pz = array[i * 3 + 2];

          // 1. Organic baseline wave motion (using overlapping sine/cosine waves)
          let y = Math.sin(px * 0.04 + time * 1.5) * 6 +
                  Math.cos(pz * 0.04 + time * 1.2) * 5;

          // 2. Mouse-reactive ripple / repulsion force
          const distToMouse = Math.sqrt((px - localIntersect.x) ** 2 + (pz - localIntersect.z) ** 2);
          if (distToMouse < 90) {
            // Organic exponential ripple falloff
            const force = (90 - distToMouse) / 90;
            const ripple = Math.sin(distToMouse * 0.15 - time * 6) * 15 * force;
            y += ripple;
          }

          array[i * 3 + 1] = y;
        }
      }

      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth || window.innerWidth;
      const h = containerRef.current.clientHeight || window.innerHeight;

      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (containerRef.current && renderer.domElement) {
        try {
          containerRef.current.removeChild(renderer.domElement);
        } catch (e) {
          // Prevent crash if dom element was already unmounted
        }
      }
      geometry.dispose();
      material.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden bg-transparent"
    />
  );
}
