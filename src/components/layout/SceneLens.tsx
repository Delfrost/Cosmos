'use client';

import { useEffect, useRef } from 'react';

const photos = new WeakMap<HTMLImageElement, ImageData>();

function readPhoto(photo: HTMLImageElement) {
  const cached = photos.get(photo);
  if (cached) return cached;
  const buffer = document.createElement('canvas');
  buffer.width = photo.naturalWidth;
  buffer.height = photo.naturalHeight;
  const ctx = buffer.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  ctx.drawImage(photo, 0, 0);
  const pixels = ctx.getImageData(0, 0, buffer.width, buffer.height);
  photos.set(photo, pixels);
  return pixels;
}

function mapRim(glass: ImageData, radius: number, ratio: number) {
  const rim = 23 * ratio;
  const map: number[] = [];

  for (let y = 0; y < glass.height; y++) {
    const py = y + .5 - glass.height / 2;
    const vertical = Math.abs(py) - glass.height / 2 + radius;

    for (let x = 0; x < glass.width; x++) {
      const px = x + .5 - glass.width / 2;
      const horizontal = Math.abs(px) - glass.width / 2 + radius;
      if (Math.max(horizontal, vertical) < radius - rim) continue;

      const cornerX = Math.max(horizontal, 0);
      const cornerY = Math.max(vertical, 0);
      const length = Math.hypot(cornerX, cornerY);
      const distance = radius - length - Math.min(Math.max(horizontal, vertical), 0);
      if (distance < -.5 || distance > rim) continue;

      const normalX = Math.sign(px) * (length ? cornerX / length : Number(horizontal > vertical));
      const normalY = Math.sign(py) * (length ? cornerY / length : Number(vertical >= horizontal));
      const edge = 1 - Math.max(distance, 0) / rim;
      const shift = 41 * edge ** 2;
      const index = (y * glass.width + x) * 4;
      glass.data[index + 3] = 255 * Math.min(1, distance + .5) * Math.min(1, edge * 1.8);

      map.push(index, x / ratio - shift * normalX, y / ratio - shift * normalY,
        2 * edge * normalX, 2 * edge * normalY,
        49 * Math.max(0, -.55 * normalX - .85 * normalY) * edge ** 4);
    }
  }

  return new Float32Array(map);
}

export default function SceneLens() {
  const lens = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = lens.current;
    const scene = canvas?.closest('[data-glass-scene]');
    const photo = scene?.querySelector<HTMLImageElement>('.scene-image');
    const output = canvas?.getContext('2d');
    if (!canvas || !scene || !photo || !output) return;

    let frame = 0;
    let glass: ImageData | undefined;
    let rim: Float32Array | undefined;
    let previousGeometry = '';

    const paint = () => {
      if (!photo.naturalWidth || !canvas.clientWidth || !canvas.clientHeight) return;
      const bounds = canvas.getBoundingClientRect();
      if (bounds.bottom < -20 || bounds.top > innerHeight + 20) return;

      const pixels = readPhoto(photo);
      if (!pixels) return;
      const image = photo.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio || 1, 1.35);
      const width = Math.round(bounds.width * ratio);
      const height = Math.round(bounds.height * ratio);
      const radius = Math.min(bounds.width / 2, bounds.height / 2, parseFloat(getComputedStyle(canvas).borderTopLeftRadius));
      const geometry = `${width},${height},${radius},${ratio}`;
      if (!glass || !rim || geometry !== previousGeometry) {
        canvas.width = width;
        canvas.height = height;
        glass = output.createImageData(width, height);
        rim = mapRim(glass, radius * ratio, ratio);
        previousGeometry = geometry;
      }

      const cover = Math.max(image.width / pixels.width, image.height / pixels.height);
      const [alignX, alignY] = getComputedStyle(photo).objectPosition.split(' ').map(value => parseFloat(value) / 100);
      const offsetX = bounds.left - image.left - (image.width - pixels.width * cover) * alignX;
      const offsetY = bounds.top - image.top - (image.height - pixels.height * cover) * alignY;

      for (let i = 0; i < rim.length; i += 6) {
        for (let channel = 0; channel < 3; channel++) {
          const sx = Math.max(0, Math.min(pixels.width - 1, Math.round((offsetX + rim[i + 1] - (channel - 1) * rim[i + 3]) / cover)));
          const sy = Math.max(0, Math.min(pixels.height - 1, Math.round((offsetY + rim[i + 2] - (channel - 1) * rim[i + 4]) / cover)));
          glass.data[rim[i] + channel] = pixels.data[(sy * pixels.width + sx) * 4 + channel] + rim[i + 5];
        }
      }
      output.putImageData(glass, 0, 0);
      canvas.style.visibility = 'visible';
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(canvas);
    resize.observe(photo);
    photo.addEventListener('load', schedule);
    scene.addEventListener('glassframe', paint);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      photo.removeEventListener('load', schedule);
      scene.removeEventListener('glassframe', paint);
    };
  }, []);

  return <canvas ref={lens} className="scene-lens" aria-hidden="true" />;
}
