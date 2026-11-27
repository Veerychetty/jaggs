/**
 * Perfect jaggs model — port of Pixel Clock.html (procedural Three.js)
 */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import SideRays from "./SideRays";

const PI = Math.PI;
const T = THREE;

const BODY_COLORS = ["#4d1a8c", "#1c2233", "#9a9aa3", "#b8475f", "#0f6b6b", "#c4622d"];
const LIGHT_COLORS = ["#4d7bff", "#ffffff", "#2de2e6", "#ff4fd8", "#39ff88", "#ffb020"];
const BG_PRESETS = [
  { id: "void", label: "void", css: "radial-gradient(ellipse 65% 48% at 50% 55%, #121212 0%, #080808 52%, #050505 100%)", env: ["#1a1a1a", "#2a2030", "#0a0a0a"], rays: ["#FFC46B", "#96c8ff"] },
  { id: "dusk", label: "dusk", css: "linear-gradient(160deg, #3b2631, #150f1c)", env: ["#5a3a48", "#2a1824", "#100810"], rays: ["#FFB08A", "#C9A0FF"] },
  { id: "studio", label: "studio", css: "linear-gradient(160deg, #f3d9cd, #a98fa3)", env: ["#fbe3d6", "#9d7f95", "#3b2a40"], rays: ["#FFD0A8", "#E8B8D8"] },
  { id: "night", label: "night", css: "linear-gradient(160deg, #0b1220, #05070c)", env: ["#1a2438", "#0c1018", "#040508"], rays: ["#7EB6FF", "#A0E8FF"] },
];

function buildScene(container, toastEl) {
  const R = new T.WebGLRenderer({ antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.outputColorSpace = T.SRGBColorSpace;
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.15;
  container.appendChild(R.domElement);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(28, 1, 0.1, 100);
  cam.position.set(7, 6, 18);

  const ctl = new OrbitControls(cam, R.domElement);
  Object.assign(ctl, {
    enableZoom: false,
    enablePan: false,
    enableDamping: true,
    minPolarAngle: 0.75,
    maxPolarAngle: 1.65,
    minAzimuthAngle: -1,
    maxAzimuthAngle: 1,
  });

  /* environment for metal reflections */
  const es = new T.Scene();
  const g = document.createElement("canvas");
  g.width = 2;
  g.height = 256;
  const gx = g.getContext("2d");
  function paintEnv([c0, c1, c2]) {
    const gr = gx.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, c0);
    gr.addColorStop(0.5, c1);
    gr.addColorStop(1, c2);
    gx.fillStyle = gr;
    gx.fillRect(0, 0, 2, 256);
  }
  paintEnv(["#1a1a1a", "#2a2030", "#0a0a0a"]);
  const gt = new T.CanvasTexture(g);
  gt.colorSpace = T.SRGBColorSpace;
  es.add(
    new T.Mesh(
      new T.SphereGeometry(50, 32, 16),
      new T.MeshBasicMaterial({ map: gt, side: T.BackSide })
    )
  );
  [
    [0, 12, 8, 14, 4],
    [-14, 2, 6, 3, 8],
    [14, 3, 4, 3, 8],
  ].forEach(([px, py, pz, w, h]) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: new T.Color(6, 6, 6), side: T.DoubleSide })
    );
    m.position.set(px, py, pz);
    m.lookAt(0, 0, 0);
    es.add(m);
  });
  const pmrem = new T.PMREMGenerator(R);
  scene.environment = pmrem.fromScene(es, 0.02).texture;
  const sun = new T.DirectionalLight(0xfff0e6, 1.2);
  sun.position.set(-6, 10, 10);
  scene.add(sun);

  /* body */
  function rr(w, h, r) {
    const s = new T.Shape();
    const ox = -w / 2;
    const oy = -h / 2;
    s.moveTo(ox + r, oy);
    s.lineTo(ox + w - r, oy);
    s.absarc(ox + w - r, oy + r, r, -PI / 2, 0);
    s.lineTo(ox + w, oy + h - r);
    s.absarc(ox + w - r, oy + h - r, r, 0, PI / 2);
    s.lineTo(ox + r, oy + h);
    s.absarc(ox + r, oy + h - r, r, PI / 2, PI);
    s.lineTo(ox, oy + r);
    s.absarc(ox + r, oy + r, r, PI, 1.5 * PI);
    return s;
  }
  const bg = new T.ExtrudeGeometry(rr(11.2, 2.6, 0.35), {
    depth: 2.6,
    bevelEnabled: true,
    bevelThickness: 0.4,
    bevelSize: 0.4,
    bevelSegments: 8,
    curveSegments: 32,
  });
  bg.translate(0, 0, -1.3);
  const body = new T.Mesh(
    bg,
    new T.MeshStandardMaterial({ color: 0x4d1a8c, metalness: 1, roughness: 0.22 })
  );
  scene.add(body);
  const black = new T.MeshStandardMaterial({ color: 0x000000, metalness: 0, roughness: 0.1 });
  const panel = new T.Mesh(new T.ShapeGeometry(rr(10.7, 2.5, 0.4), 24), black);
  panel.position.z = 1.71;
  scene.add(panel);

  /* displays */
  function cv(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  function tex(c) {
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  function plane(w, h, px, z, m) {
    const o = new T.Mesh(new T.PlaneGeometry(w, h), m);
    o.position.set(px, 0, z);
    scene.add(o);
    return o;
  }
  const mc = cv(580, 220);
  const mx = mc.getContext("2d");
  const mT = tex(mc);
  const pc = cv(360, 220);
  const px_ = pc.getContext("2d");
  const pT = tex(pc);
  plane(5.7, 2.2, -2.45, 1.72, new T.MeshStandardMaterial({ color: 0, roughness: 0.15 }));
  const mDisp = plane(
    5.51,
    2.09,
    -2.45,
    1.73,
    new T.MeshBasicMaterial({ map: mT, toneMapped: false })
  );
  plane(3.75, 2.15, 3.15, 1.72, black);
  const pDisp = plane(
    3.3,
    2.02,
    3.15,
    1.73,
    new T.MeshBasicMaterial({ map: pT, toneMapped: false })
  );

  /* dot-matrix clock */
  const F = {
    0: ".###.,#...#,#..##,#.#.#,##..#,#...#,.###.",
    1: "..#..,.##..,..#..,..#..,..#..,..#..,.###.",
    2: ".###.,#...#,....#,...#.,..#..,.#...,#####",
    3: "#####,...#.,..#..,...#.,....#,#...#,.###.",
    4: "...#.,..##.,.#.#.,#..#.,#####,...#.,...#.",
    5: "#####,#....,####.,....#,....#,#...#,.###.",
    6: "..##.,.#...,#....,####.,#...#,#...#,.###.",
    7: "#####,....#,...#.,..#..,.#...,.#...,.#...",
    8: ".###.,#...#,#...#,.###.,#...#,#...#,.###.",
    9: ".###.,#...#,#...#,.####,....#,...#.,.##..",
  };
  const OFF = [2, 8, 16, 22];
  const st = { h24: true, br: 1, mode: 0, led: "#4d7bff" };

  function mix(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * 0.82));
    return `rgba(${c},${a})`;
  }

  function drawM(digs, colon) {
    mx.fillStyle = "#000";
    mx.fillRect(0, 0, 580, 220);
    const L = new Set();
    digs.forEach((ch, k) => {
      if (!F[ch]) return;
      F[ch].split(",").forEach((row, r) =>
        [...row].forEach((v, c) => {
          if (v === "#") L.add(`${OFF[k] + c},${2 + r}`);
        })
      );
    });
    if (colon) {
      if (st.mode === 2) L.add("14,8");
      else {
        L.add("14,3");
        L.add("14,7");
      }
    }
    for (let c = 0; c < 29; c++)
      for (let r = 0; r < 11; r++) {
        if (L.has(`${c},${r}`)) continue;
        mx.fillStyle = "#1b1b24";
        mx.beginPath();
        mx.arc(c * 20 + 10, r * 20 + 10, 3.2, 0, 7);
        mx.fill();
      }
    mx.shadowColor = st.led;
    mx.shadowBlur = 16 * st.br;
    mx.fillStyle = mix(st.led, Math.min(1, 0.45 + 0.55 * st.br));
    L.forEach((k) => {
      const [c, r] = k.split(",").map(Number);
      mx.beginPath();
      mx.arc(c * 20 + 10, r * 20 + 10, 6.6, 0, 7);
      mx.fill();
    });
    mx.shadowBlur = 0;
    mT.needsUpdate = true;
  }

  /* pixel-art screen: sunny smiley by day, sleepy moon by night */
  function drawP(night) {
    const S = new Set();
    const add = (i, j) => S.add(`${i},${j}`);
    const del = (i, j) => S.delete(`${i},${j}`);
    const fx = 13;
    const fy = 14;
    for (let i = 0; i < 36; i++)
      for (let j = 0; j < 22; j++) {
        const d = Math.hypot(i - fx, j - fy);
        const a = (Math.atan2(-(j - fy), i - fx) * 180) / PI;
        if (d <= 6.6) add(i, j);
        if (
          Math.abs(d - 9.6) < 0.55 &&
          ((a >= 95 && a <= 165) ||
            (a >= 190 && a <= 230) ||
            (a >= -60 && a <= -25) ||
            (a >= 25 && a <= 45))
        )
          add(i, j);
        if (night) {
          if (Math.hypot(i - 28, j - 6) <= 3.4 && Math.hypot(i - 29.6, j - 5) > 2.8) add(i, j);
        } else if (Math.hypot(i - 28, j - 6) <= 3.2) add(i, j);
      }
    if (night) [[22, 3], [33, 10], [25, 11], [32, 1], [21, 8]].forEach((p) => add(...p));
    else
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4;
        [5, 6].forEach((r) =>
          add(Math.round(28 + r * Math.cos(a)), Math.round(6 - r * Math.sin(a)))
        );
      }
    [10, 16].forEach((e) =>
      (night
        ? [
            [e - 1, 12],
            [e, 12],
            [e + 1, 12],
          ]
        : [
            [e - 1, 12],
            [e, 11],
            [e + 1, 11],
            [e + 2, 12],
          ]
      ).forEach((p) => del(...p))
    );
    if (night) {
      [12, 13, 14].forEach((i) => del(i, 16));
    } else {
      for (let i = 10; i <= 16; i++) del(i, 15);
      for (let i = 11; i <= 15; i++) del(i, 16);
      for (let i = 12; i <= 14; i++) del(i, 17);
      [
        [18, 15],
        [18, 16],
        [17, 16],
        [18, 17],
      ].forEach((p) => del(...p));
    }
    px_.fillStyle = "#000";
    px_.fillRect(0, 0, 360, 220);
    px_.shadowColor = st.led;
    px_.shadowBlur = 8;
    px_.fillStyle = mix(st.led, 1);
    S.forEach((k) => {
      const [i, j] = k.split(",").map(Number);
      px_.fillRect(i * 10 + 0.7, j * 10 + 0.7, 8.6, 8.6);
    });
    px_.shadowBlur = 0;
    pT.needsUpdate = true;
  }

  /* floor: shadow, blue glow, reflections */
  function radial(c0, c1) {
    const c = cv(256, 256);
    const cx = c.getContext("2d");
    const rg = cx.createRadialGradient(128, 128, 0, 128, 128, 128);
    rg.addColorStop(0, c0);
    rg.addColorStop(1, c1);
    cx.fillStyle = rg;
    cx.fillRect(0, 0, 256, 256);
    return new T.CanvasTexture(c);
  }
  function floorPlane(w, h, z, y, m) {
    const o = new T.Mesh(new T.PlaneGeometry(w, h), m);
    o.rotation.x = -PI / 2;
    o.position.set(0, y, z);
    scene.add(o);
  }
  floorPlane(
    17,
    7,
    0.5,
    -1.69,
    new T.MeshBasicMaterial({
      map: radial("rgba(20,5,30,.5)", "rgba(20,5,30,0)"),
      transparent: true,
      depthWrite: false,
    })
  );
  floorPlane(
    14,
    6,
    3.5,
    -1.68,
    new T.MeshBasicMaterial({
      map: radial("rgba(90,130,255,.55)", "rgba(90,130,255,0)"),
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
  );
  const fc = cv(2, 64);
  const fx2 = fc.getContext("2d");
  const fg = fx2.createLinearGradient(0, 0, 0, 64);
  fg.addColorStop(0, "#000");
  fg.addColorStop(1, "#fff");
  fx2.fillStyle = fg;
  fx2.fillRect(0, 0, 2, 64);
  const fade = new T.CanvasTexture(fc);
  [
    [mDisp, mT],
    [pDisp, pT],
  ].forEach(([d, t]) => {
    const r = new T.Mesh(
      d.geometry,
      new T.MeshBasicMaterial({
        map: t,
        alphaMap: fade,
        transparent: true,
        opacity: 0.35,
        toneMapped: false,
        depthWrite: false,
      })
    );
    r.position.set(d.position.x, -3.4, d.position.z);
    r.scale.y = -1;
    scene.add(r);
  });

  /* buttons */
  function icon(k) {
    const c = cv(128, 128);
    const ix = c.getContext("2d");
    ix.strokeStyle = "#cfc6dc";
    ix.lineWidth = 9;
    ix.lineCap = "round";
    ix.lineJoin = "round";
    ix.beginPath();
    if (k === 0) {
      ix.moveTo(34, 68);
      ix.lineTo(56, 90);
      ix.lineTo(96, 40);
    }
    if (k === 1) {
      ix.moveTo(36, 64);
      ix.lineTo(92, 64);
    }
    if (k === 2) {
      ix.moveTo(36, 64);
      ix.lineTo(92, 64);
      ix.moveTo(64, 36);
      ix.lineTo(64, 92);
    }
    ix.stroke();
    if (k === 3)
      [
        [30, 30],
        [70, 30],
        [30, 70],
        [70, 70],
      ].forEach((p) => ix.strokeRect(p[0], p[1], 28, 28));
    return tex(c);
  }
  const bm = new T.MeshStandardMaterial({ color: 0x050506, metalness: 0.3, roughness: 0.25 });
  const btns = [];
  [-2.4, -0.8, 0.8, 2.4].forEach((bx, k) => {
    const b = new T.Mesh(new T.CylinderGeometry(0.6, 0.62, 0.12, 48), bm);
    b.position.set(bx, 1.76, 0.3);
    b.userData = { k, y: 1.76 };
    scene.add(b);
    btns.push(b);
    const i = new T.Mesh(
      new T.CircleGeometry(0.58, 40),
      new T.MeshBasicMaterial({ map: icon(k), transparent: true, toneMapped: false })
    );
    i.rotation.x = -PI / 2;
    i.position.y = 0.065;
    b.add(i);
  });

  /* interaction */
  let tt;
  function toast(s) {
    if (!toastEl) return;
    toastEl.textContent = s;
    toastEl.style.opacity = "1";
    clearTimeout(tt);
    tt = setTimeout(() => {
      toastEl.style.opacity = "0";
    }, 1400);
  }
  function act(k) {
    if (k === 0) {
      st.h24 = !st.h24;
      toast(st.h24 ? "24-hour" : "12-hour");
    }
    if (k === 1) {
      st.br = Math.max(0.3, st.br - 0.35);
      toast("Dimmer");
    }
    if (k === 2) {
      st.br = Math.min(1.7, st.br + 0.35);
      toast("Brighter");
    }
    if (k === 3) {
      st.mode = (st.mode + 1) % 3;
      toast(["Time", "Minutes and seconds", "Date"][st.mode]);
    }
    last = "";
  }
  const ray = new T.Raycaster();
  const mp = new T.Vector2();
  function pick(e) {
    const r = R.domElement.getBoundingClientRect();
    mp.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mp, cam);
    const h = ray.intersectObjects(btns, true)[0];
    return h && (h.object.userData.k !== undefined ? h.object : h.object.parent);
  }
  let d0;
  const onDown = (e) => {
    d0 = [e.clientX, e.clientY];
  };
  const onUp = (e) => {
    if (!d0 || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 6) return;
    const b = pick(e);
    if (b) {
      b.position.y = b.userData.y - 0.06;
      setTimeout(() => {
        b.position.y = b.userData.y;
      }, 130);
      act(b.userData.k);
    }
  };
  const onMove = (e) => {
    R.domElement.style.cursor = pick(e) ? "pointer" : "grab";
  };
  R.domElement.addEventListener("pointerdown", onDown);
  R.domElement.addEventListener("pointerup", onUp);
  R.domElement.addEventListener("pointermove", onMove);

  /* real-time loop */
  let last = "";
  let lastNight = null;
  const p2 = (n) => String(n).padStart(2, "0");
  function tick() {
    const d = new Date();
    const h = d.getHours();
    const colon = d.getMilliseconds() < 500 || st.mode === 2;
    let s;
    if (st.mode === 0) {
      const hh = st.h24 ? p2(h) : String(h % 12 || 12).padStart(2, " ");
      s = hh + p2(d.getMinutes());
    } else if (st.mode === 1) s = p2(d.getMinutes()) + p2(d.getSeconds());
    else s = p2(d.getDate()) + p2(d.getMonth() + 1);
    const key = s + colon + st.br + st.mode;
    if (key !== last) {
      last = key;
      drawM([...s], colon);
    }
    const n = h < 6 || h >= 19;
    if (n !== lastNight) {
      lastNight = n;
      drawP(n);
    }
  }

  function fit() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w < 1 || h < 1) return;
    const a = w / h;
    R.setSize(w, h, false);
    cam.aspect = a;
    cam.fov = ((2 * Math.atan(Math.tan((14 * PI) / 180) * Math.max(1, 1.6 / a))) * 180) / PI;
    cam.updateProjectionMatrix();
  }

  const ro = new ResizeObserver(() => fit());
  ro.observe(container);
  fit();

  let raf = 0;
  let alive = true;
  (function loop() {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    tick();
    ctl.update();
    R.render(scene, cam);
  })();

  function setBody(hex) {
    body.material.color.set(hex);
  }
  function setLed(hex) {
    st.led = hex;
    last = "";
    lastNight = null;
  }
  function setEnv(colors) {
    paintEnv(colors);
    gt.needsUpdate = true;
    const next = pmrem.fromScene(es, 0.02).texture;
    if (scene.environment) scene.environment.dispose?.();
    scene.environment = next;
  }

  function dispose() {
    alive = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    clearTimeout(tt);
    R.domElement.removeEventListener("pointerdown", onDown);
    R.domElement.removeEventListener("pointerup", onUp);
    R.domElement.removeEventListener("pointermove", onMove);
    ctl.dispose();
    pmrem.dispose();
    R.dispose();
    if (R.domElement.parentNode === container) container.removeChild(R.domElement);
  }

  return { dispose, setBody, setLed, setEnv };
}

export default function PixelClock() {
  const hostRef = useRef(null);
  const toastRef = useRef(null);
  const apiRef = useRef(null);
  const popRef = useRef(null);
  const [body, setBody] = useState("#4d1a8c");
  const [light, setLight] = useState("#4d7bff");
  const [bg, setBg] = useState("void");
  const [open, setOpen] = useState(false);

  const bgPreset = BG_PRESETS.find((p) => p.id === bg) || BG_PRESETS[0];

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const api = buildScene(host, toastRef.current);
    apiRef.current = api;
    return () => {
      api.dispose();
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    function onDoc(e) {
      const root = popRef.current;
      if (!root) return;
      if (!root.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    // delay so the opening click cannot immediately dismiss the popup
    const t = window.setTimeout(() => {
      document.addEventListener("pointerdown", onDoc);
    }, 0);
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("pointerdown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function onBody(hex) {
    setBody(hex);
    apiRef.current?.setBody(hex);
  }
  function onLight(hex) {
    setLight(hex);
    apiRef.current?.setLed(hex);
  }
  function onBg(id) {
    const preset = BG_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setBg(id);
    apiRef.current?.setEnv(preset.env);
  }

  return (
    <div
      className="stage-3d is-ready stage-pixel-clock"
      data-bg={bg}
      style={{ background: bgPreset.css }}
    >
      <div className="stage-rays" aria-hidden="true">
        <SideRays
          rayColor1={bgPreset.rays[0]}
          rayColor2={bgPreset.rays[1]}
          origin="top-right"
          speed={1}
          intensity={bg === "studio" ? 0.85 : 1.25}
          spread={2}
          density={5}
          followMouse={false}
        />
      </div>
      <div className="pixel-clock-host" ref={hostRef} />
      <div className="pixel-clock-toast" ref={toastRef} aria-live="polite" />
      <p className="pixel-clock-hint">drag to turn · press the buttons on top</p>

      <div className={`pixel-glass-dock ${open ? "is-open" : ""}`} ref={popRef}>
        {open && (
          <div className="pixel-glass-pop liquid-glass" role="dialog" aria-label="jaggs finish">
            <div className="pixel-glass-sheen" aria-hidden="true" />
            <div className="pixel-glass-pop-head">
              <span>finish</span>
              <button type="button" className="pixel-glass-close" onClick={() => setOpen(false)} aria-label="close">
                ×
              </button>
            </div>

            <div className="pixel-glass-stack">
              <div className="pixel-glass-cell">
                <span className="pixel-clock-label">body</span>
                <div className="pixel-clock-controls">
                  <div className="pixel-clock-swatches" role="group" aria-label="body colour">
                    {BODY_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`pixel-sw ${body.toLowerCase() === c ? "is-on" : ""}`}
                        style={{ background: c }}
                        aria-label={c}
                        aria-pressed={body.toLowerCase() === c}
                        onClick={() => onBody(c)}
                      />
                    ))}
                  </div>
                  <label className="pixel-clock-picker">
                    <input
                      type="color"
                      value={body}
                      aria-label="custom body colour"
                      onChange={(e) => onBody(e.target.value)}
                    />
                  </label>
                </div>
              </div>

              <div className="pixel-glass-cell">
                <span className="pixel-clock-label">light</span>
                <div className="pixel-clock-controls">
                  <div className="pixel-clock-swatches" role="group" aria-label="light colour">
                    {LIGHT_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`pixel-sw ${light.toLowerCase() === c ? "is-on" : ""}`}
                        style={{ background: c }}
                        aria-label={c}
                        aria-pressed={light.toLowerCase() === c}
                        onClick={() => onLight(c)}
                      />
                    ))}
                  </div>
                  <label className="pixel-clock-picker">
                    <input
                      type="color"
                      value={light}
                      aria-label="custom light colour"
                      onChange={(e) => onLight(e.target.value)}
                    />
                  </label>
                </div>
              </div>

              <div className="pixel-glass-cell">
                <span className="pixel-clock-label">bg</span>
                <div className="pixel-clock-controls">
                  <div className="pixel-clock-swatches pixel-clock-bgs" role="group" aria-label="background">
                    {BG_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`pixel-bg ${bg === p.id ? "is-on" : ""}`}
                        data-bg={p.id}
                        aria-label={p.label}
                        aria-pressed={bg === p.id}
                        onClick={() => onBg(p.id)}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          className="pixel-glass-fab liquid-glass"
          aria-expanded={open}
          aria-label={open ? "close finish panel" : "open finish panel"}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="pixel-glass-fab-dot" style={{ background: body }} />
          <span className="pixel-glass-fab-dot" style={{ background: light }} />
        </button>
      </div>
    </div>
  );
}
