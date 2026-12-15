"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface CubeViewProps {
  /** 기둥 높이 지도 (0 = 빈 칸). heights[행][열] */
  heights: number[][];
  /** 카메라를 아래로 기울인 각도 (윗면이 보이도록 35~50 추천) */
  tiltDeg?: number;
  /** 한 바퀴 도는 데 걸리는 시간(초) */
  periodSec?: number;
}

// 크리스마스 파스텔 (기둥마다 색이 달라서 높이와는 상관없어요)
const PALETTE = [0xf7e7c6, 0xe5675d, 0x5aa577];

/** 천천히 도는 3D 큐브 더미 (three.js, InstancedMesh + 외곽선) */
export default function CubeView({ heights, tiltDeg = 42, periodSec = 26 }: CubeViewProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      host.textContent = "이 기기에서는 3D 화면을 보여줄 수 없어ㅠㅠ";
      return;
    }
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.touchAction = "pan-y";
    host.appendChild(canvas);

    const rows = heights.length;
    const cols = Math.max(...heights.map((r) => r.length));
    const maxH = Math.max(1, ...heights.flat());
    const ox = (cols - 1) / 2;
    const oz = (rows - 1) / 2;

    const cells: { x: number; y: number; z: number }[] = [];
    heights.forEach((row, z) =>
      row.forEach((h, x) => {
        for (let y = 0; y < h; y++) cells.push({ x, y, z });
      }),
    );

    const scene = new THREE.Scene();
    const group = new THREE.Group();
    scene.add(group);

    // 큐브 (한 번에 그리기)
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const mesh = new THREE.InstancedMesh(boxGeo, mat, Math.max(1, cells.length));
    const m = new THREE.Matrix4();
    const color = new THREE.Color();
    cells.forEach((c, i) => {
      m.makeTranslation(c.x - ox, c.y + 0.5, c.z - oz);
      mesh.setMatrixAt(i, m);
      color.setHex(PALETTE[(c.x + 2 * c.z) % 3]);
      mesh.setColorAt(i, color);
    });
    mesh.count = cells.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    group.add(mesh);

    // 큐브 모서리 선 (칸 하나하나를 셀 수 있게)
    const edgeGeo = new THREE.EdgesGeometry(boxGeo);
    const base = edgeGeo.getAttribute("position");
    const lp = new Float32Array(cells.length * base.count * 3);
    cells.forEach((c, i) => {
      for (let k = 0; k < base.count; k++) {
        const o = (i * base.count + k) * 3;
        lp[o] = base.getX(k) + c.x - ox;
        lp[o + 1] = base.getY(k) + c.y + 0.5;
        lp[o + 2] = base.getZ(k) + c.z - oz;
      }
    });
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(lp, 3));
    const lineMat = new THREE.LineBasicMaterial({ color: 0x5a3a2a });
    group.add(new THREE.LineSegments(lineGeo, lineMat));

    // 부드러운 조명
    scene.add(new THREE.AmbientLight(0xffffff, 1.55));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(-4, 9, 6);
    scene.add(sun);

    // 카메라: 아래로 tiltDeg 기울여서 내려다보는 직교 카메라
    const e = (tiltDeg * Math.PI) / 180;
    const foot = Math.hypot(cols, rows) / 2;
    const half = Math.max(foot + 0.6, foot * Math.sin(e) + (maxH * Math.cos(e)) / 2 + 0.7);
    const camera = new THREE.OrthographicCamera(-half, half, half, -half, 0.1, 100);
    const targetY = maxH / 2;
    const dist = 40;
    camera.position.set(0, targetY + dist * Math.sin(e), dist * Math.cos(e));
    camera.lookAt(0, targetY, 0);

    const resize = () => {
      const size = Math.max(1, Math.round(host.clientWidth));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(size, size, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let raf = 0;
    let last = performance.now();
    let angle = 0.6;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) angle += (dt * Math.PI * 2) / periodSec;
      group.rotation.y = angle;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mesh.dispose();
      boxGeo.dispose();
      edgeGeo.dispose();
      lineGeo.dispose();
      mat.dispose();
      lineMat.dispose();
      renderer.dispose();
      if (canvas.parentNode === host) host.removeChild(canvas);
    };
  }, [heights, tiltDeg, periodSec]);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl bg-gradient-to-b from-[#fff9ea] to-[#ffe7d2] shadow-inner ring-1 ring-gold/50">
      <div ref={hostRef} className="h-full w-full" role="img" aria-label="천천히 도는 큐브 더미" />
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        className="absolute bottom-2 right-2 rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-ink shadow"
      >
        {paused ? "▶ 다시 돌리기" : "⏸ 멈추기"}
      </button>
    </div>
  );
}
