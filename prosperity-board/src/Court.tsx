import { useEffect, useRef } from "react";
import * as THREE from "three";
import squares from "./data/squares.json";
import { works } from "./works";

export const SIDE_COLOR: Record<string, string> = { self: "#a86aa0", imagination: "#e0893a", relationships: "#46a58d", voice: "#5f82d6" };

interface Props { square: number; total: number; share: boolean; onSquare: (n: number) => void; onFail: () => void }

/** Board square to floor position. GO sits at the front right, and play runs clockwise. */
export function spot(n: number): [number, number] {
  if (n <= 10) return [5 - n, 5];
  if (n <= 20) return [-5, 15 - n];
  if (n <= 30) return [n - 25, -5];
  return [5, n - 35];
}

const COUNT = 40;
const FACE_R = 340;

function floorText(face?: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1b1e25";
  g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(244,240,230,.28)";
  g.lineWidth = 5;
  g.strokeRect(36, 36, 952, 952);
  // AI Chris holds center court. Tapping him opens the chat.
  g.beginPath(); g.moveTo(36, 512); g.lineTo(988, 512); g.stroke();
  g.save();
  g.beginPath(); g.arc(512, 512, FACE_R, 0, 7); g.fillStyle = "#1b1e25"; g.fill(); g.clip();
  if (face) g.drawImage(face, 512 - FACE_R, 512 - FACE_R, FACE_R * 2, FACE_R * 2);
  g.restore();
  g.beginPath(); g.arc(512, 512, FACE_R, 0, 7); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export default function Court(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef(props);
  live.current = props;

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
    } catch {
      live.current.onFail();
      return;
    }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#15171c");
    scene.fog = new THREE.Fog("#15171c", 26, 50);
    const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    scene.add(new THREE.HemisphereLight("#dfe6ff", "#2a2320", 1.5));
    const key = new THREE.DirectionalLight("#fff3dd", 2.1);
    key.position.set(5, 12, 7);
    scene.add(key);
    const lamp = new THREE.SpotLight("#fff0d0", 90, 18, 0.34, 0.6, 1.4);
    scene.add(lamp, lamp.target);

    // Floor
    const floorMat = new THREE.MeshStandardMaterial({ map: floorText(), roughness: 0.7 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);
    const face = new Image();
    let faceIn = false;
    const repaint = () => { floorMat.map?.dispose(); floorMat.map = floorText(faceIn ? face : undefined); floorMat.needsUpdate = true; draw(); };
    face.onload = () => { faceIn = true; repaint(); };
    face.src = `${import.meta.env.BASE_URL}chat/ai-chris.jpg`;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: "#101216", roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.16;
    scene.add(ground);

    // Tiles, people, and the cost in 40 equal slabs
    const tileGeo = new THREE.BoxGeometry(0.93, 0.14, 0.93);
    const bandGeo = new THREE.BoxGeometry(0.93, 0.05, 0.93);
    const bodyGeo = new THREE.CapsuleGeometry(0.13, 0.36, 4, 12);
    const headGeo = new THREE.SphereGeometry(0.115, 16, 12);
    const slabGeo = new THREE.BoxGeometry(0.74, 1, 0.74);
    const slabMat = new THREE.MeshStandardMaterial({ color: "#e23b34", roughness: 0.55, emissive: "#5a0d0a", emissiveIntensity: 0.55 });
    const tiles: THREE.Mesh[] = [];
    const tops: THREE.MeshStandardMaterial[] = [];
    const people: { g: THREE.Group; m: THREE.MeshStandardMaterial }[] = [];
    const slabs: THREE.Mesh[] = [];
    for (let n = 0; n < COUNT; n++) {
      const [x, z] = spot(n);
      const tile = new THREE.Mesh(tileGeo, new THREE.MeshStandardMaterial({ color: "#2a2e37", roughness: 0.8 }));
      tile.position.set(x, -0.07, z);
      tile.userData.n = n;
      const top = new THREE.MeshStandardMaterial({ color: SIDE_COLOR[squares[n].side], roughness: 0.6 });
      const band = new THREE.Mesh(bandGeo, top);
      band.position.y = 0.09;
      tile.add(band);
      scene.add(tile);
      tiles.push(tile);
      tops.push(top);
      const m = new THREE.MeshStandardMaterial({ color: "#f4f0e6", roughness: 0.5, emissive: "#f4f0e6", emissiveIntensity: 0.05 });
      const g = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, m);
      body.position.y = 0.36;
      const head = new THREE.Mesh(headGeo, m);
      head.position.y = 0.8;
      g.add(body, head);
      g.position.set(x, 0.05, z);
      scene.add(g);
      people.push({ g, m });
      const s = new THREE.Mesh(slabGeo, slabMat);
      s.position.set(x, 1, z);
      scene.add(s);
      slabs.push(s);
    }

    // The kids' work hangs over center court
    const hang = new THREE.Group();
    hang.position.y = 3.15;
    scene.add(hang);
    const loader = new THREE.TextureLoader();
    const panels: { mat: THREE.MeshBasicMaterial; mesh: THREE.Mesh }[] = [];
    let next = 0;
    const cache = new Map<string, THREE.Texture>();
    const show = (p: (typeof panels)[number]) => {
      const w = works[next++ % works.length];
      if (!w) return;
      const put = (t: THREE.Texture) => {
        const k = Math.min(3.1 / w.w, 2.3 / w.h);
        p.mesh.scale.set(w.w * k, w.h * k, 1);
        p.mat.map = t; p.mat.color.set("#ffffff"); p.mat.needsUpdate = true;
        draw();
      };
      const hit = cache.get(w.id);
      if (hit) return put(hit);
      loader.load(`${import.meta.env.BASE_URL}kids/${w.id}.jpg`, (t) => { t.colorSpace = THREE.SRGBColorSpace; cache.set(w.id, t); put(t); });
    };
    for (let i = 0; i < 4; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: "#15171c", fog: false, side: THREE.FrontSide });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      const a = (i * Math.PI) / 2;
      mesh.position.set(Math.sin(a) * 1.66, 0, Math.cos(a) * 1.66);
      mesh.rotation.y = a;
      hang.add(mesh);
      panels.push({ mat, mesh });
      show(panels[i]);
    }

    let angle = 0.62, wantAngle = 0.62, dragged = 0;
    // Where every slab wants to be
    const want = slabs.map(() => new THREE.Vector3());
    let thick = 0.1, wantThick = 0.1, prevSquare = -1, prevShare: boolean | null = null, prevTotal = -1, started = 0;
    const plan = () => {
      const { square, total, share } = live.current;
      if (square === prevSquare && share === prevShare && total === prevTotal) return false;
      if (share !== prevShare || square !== prevSquare) started = performance.now();
      const [px, pz] = spot(square);
      if (square !== prevSquare) {
        // Turn the square that pays toward the viewer
        const to = Math.atan2(px, pz) - 0.42;
        wantAngle = angle + Math.atan2(Math.sin(to - angle), Math.cos(to - angle));
        dragged = performance.now() + 3000;
        floor.rotation.z = Math.round(to / (Math.PI / 2)) * (Math.PI / 2);
      }
      prevSquare = square; prevShare = share; prevTotal = total;
      // Height grows with the amount: about $100 barely shows, $35,000 towers.
      const h = total <= 0 ? 0 : 0.5 + 1.05 * Math.max(0, Math.log10(total / 100));
      wantThick = share ? (total <= 0 ? 0.0001 : 0.07 + h * 0.035) : Math.max(0.0001, h / COUNT);
      for (let n = 0; n < COUNT; n++) {
        const [x, z] = spot(n);
        if (share) want[n].set(x, 1.12 + wantThick / 2, z);
        else want[n].set(px, 1.12 + (h / COUNT) * (n + 0.5), pz);
        const on = n === square;
        tops[n].emissive.set(SIDE_COLOR[squares[n].side]);
        tops[n].emissiveIntensity = on || share ? 0.85 : 0.12;
        people[n].m.opacity = 1;
        people[n].m.color.set(on || share ? "#f4f0e6" : "#5b6070");
        people[n].m.emissiveIntensity = on || share ? 0.45 : 0;
      }
      lamp.position.set(px * 1.05, 9, pz * 1.05);
      lamp.target.position.set(px, 0, pz);
      return true;
    };

    // Camera
    const place = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      // Lift the board above the amount and the buttons
      cam.setViewOffset(w, h, 0, Math.min(70, h * 0.13), w, h);
      cam.updateProjectionMatrix();
    };
    const aim = () => {
      const r = Math.min(27, Math.max(15.5, 20.6 / cam.aspect));
      cam.position.set(Math.sin(angle) * r * 0.86, r * 0.5, Math.cos(angle) * r * 0.86);
      cam.lookAt(0, 0.9, 0);
    };
    const draw = () => { aim(); renderer.render(scene, cam); };

    let raf = 0, last = 0, seen = true, swap = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!seen || document.hidden) return;
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      plan();
      thick += (wantThick - thick) * (still ? 1 : 1 - Math.exp(-dt * 7));
      const age = (t - started) / 1000;
      for (let n = 0; n < COUNT; n++) {
        const go = still ? 1 : age * 1.6 > n / COUNT ? 1 - Math.exp(-dt * 6.5) : 0;
        const s = slabs[n];
        s.position.lerp(want[n], go);
        s.scale.y = thick;
        s.visible = live.current.total > 0;
      }
      if (!still && t - dragged > 2500) wantAngle += dt * 0.035;
      angle += (wantAngle - angle) * (still ? 1 : 1 - Math.exp(-dt * 8));
      if (!still && t - swap > 4200) { if (swap) show(panels[Math.floor(t / 4200) % 4]); swap = t; }
      draw();
    };

    // Drag to walk around, tap a square to open it
    let sx = 0, sy = 0, sa = 0, down = false;
    const dn = (e: PointerEvent) => { down = true; sx = e.clientX; sy = e.clientY; sa = wantAngle; dragged = performance.now(); };
    const mv = (e: PointerEvent) => { if (!down) return; wantAngle = sa - (e.clientX - sx) * 0.008; dragged = performance.now(); };
    const ray = new THREE.Raycaster();
    const up = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 8) return;
      const b = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), cam);
      const hit = ray.intersectObjects(tiles, false)[0];
      if (hit) { live.current.onSquare(hit.object.userData.n); return; }
      const f = ray.intersectObject(floor, false)[0];
      if (f && Math.hypot(f.point.x, f.point.z) < (FACE_R / 1024) * 9) dispatchEvent(new Event("open-ai-chris"));
    };
    const cancel = () => { down = false; };
    const c = renderer.domElement;
    c.addEventListener("pointerdown", dn);
    addEventListener("pointermove", mv);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", cancel);
    const lost = (e: Event) => { e.preventDefault(); live.current.onFail(); };
    c.addEventListener("webglcontextlost", lost);
    const size = new ResizeObserver(() => { place(); draw(); });
    size.observe(el);
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    view.observe(el);
    place();
    plan();
    angle = wantAngle;
    want.forEach((v, n) => slabs[n].position.copy(v));
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      view.disconnect();
      removeEventListener("pointermove", mv);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", cancel);
      c.removeEventListener("webglcontextlost", lost);
      cache.forEach((t) => t.dispose());
      renderer.dispose();
      c.remove();
    };
  }, []);

  return <div className="court" ref={host} />;
}
