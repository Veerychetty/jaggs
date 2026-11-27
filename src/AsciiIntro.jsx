/**
 * Loading intro — scrambling ASCII logo (ocsyn presents jaggs)
 */
import { useEffect, useRef } from "react";

const GRID_COLOR = "#171717";
const CHAR_COLOR = "#dadada";
const ASCII_CHARS = ".:+*#%@0369";
const THRESHOLD = 0.5;
const PUSH_RADIUS = 5;
const PUSH_FORCE = 30;
const SPRING = 0.025;
const DAMPING = 0.5;

function logoSvg(text) {
  const encoded = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="360" viewBox="0 0 1600 360"><text x="800" y="252" font-family="Arial, Helvetica, sans-serif" font-size="290" font-weight="900" fill="#ffffff" text-anchor="middle">${text}</text></svg>`
  );
  return `data:image/svg+xml,${encoded}`;
}

export default function AsciiIntro({ onDone }) {
  const canvasRef = useRef(null);
  const sourceRef = useRef(null);
  const wrapRef = useRef(null);
  const doneRef = useRef(false);
  const phaseRef = useRef("ocsyn");

  useEffect(() => {
    const canvas = canvasRef.current;
    const logoImg = sourceRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !logoImg || !wrap) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let CELL_SIZE = 8;
    let CELL_GAP = 2;
    let CELL_STEP = CELL_SIZE + CELL_GAP;
    let cols = 0;
    let rows = 0;
    let cells = [];
    let scrambleTimer = 0;
    let raf = 0;
    let mouse = { col: -999, row: -999, isMoving: false };
    let idleTimer = null;
    let phaseTimer = 0;
    let exitTimer = 0;

    function size() {
      const w = wrap.clientWidth || window.innerWidth;
      const h = wrap.clientHeight || window.innerHeight;
      CELL_SIZE = w < 768 ? 3 : 8;
      CELL_GAP = w < 768 ? 1 : 2;
      CELL_STEP = CELL_SIZE + CELL_GAP;
      cols = Math.floor(w / CELL_STEP);
      rows = Math.floor(h / CELL_STEP);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    }

    function sampleLogoIntoCells() {
      const { w } = size();
      const rect = logoImg.getBoundingClientRect();
      const wrapRect = wrap.getBoundingClientRect();
      const logoCols = Math.max(1, Math.ceil(rect.width / CELL_STEP));
      const logoRows = Math.max(1, Math.ceil(rect.height / CELL_STEP));
      const startCol = Math.floor((rect.left - wrapRect.left) / CELL_STEP);
      const startRow = Math.floor((rect.top - wrapRect.top) / CELL_STEP);

      const sampleCanvas = document.createElement("canvas");
      sampleCanvas.width = logoCols;
      sampleCanvas.height = logoRows;
      const sampleCtx = sampleCanvas.getContext("2d");
      sampleCtx.fillStyle = "#000";
      sampleCtx.fillRect(0, 0, logoCols, logoRows);
      sampleCtx.drawImage(logoImg, 0, 0, logoCols, logoRows);
      const { data } = sampleCtx.getImageData(0, 0, logoCols, logoRows);

      cells = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const inLogo =
            col >= startCol &&
            col < startCol + logoCols &&
            row >= startRow &&
            row < startRow + logoRows;
          let isLit = false;
          let char = " ";
          if (inLogo) {
            const idx = ((row - startRow) * logoCols + (col - startCol)) * 4;
            const brightness =
              (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
            isLit = brightness > THRESHOLD;
            char = isLit
              ? ASCII_CHARS[
                  Math.min(ASCII_CHARS.length - 1, Math.floor(brightness * ASCII_CHARS.length))
                ]
              : " ";
          }
          cells.push({
            col,
            row,
            char,
            isLit,
            offsetX: 0,
            offsetY: 0,
            velX: 0,
            velY: 0,
          });
        }
      }
      void w;
    }

    function renderFrame() {
      const w = wrap.clientWidth || window.innerWidth;
      const h = wrap.clientHeight || window.innerHeight;
      ctx.font = `${CELL_SIZE + 2}px "IBM Plex Mono", ui-monospace, monospace`;
      ctx.textBaseline = "top";
      ctx.textAlign = "center";
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = GRID_COLOR;
      for (const { col, row } of cells) {
        ctx.fillRect(col * CELL_STEP, row * CELL_STEP, CELL_SIZE, CELL_SIZE);
      }

      ctx.fillStyle = CHAR_COLOR;
      for (const { col, row, char, isLit, offsetX, offsetY } of cells) {
        if (!isLit) continue;
        const x = (col + Math.round(offsetX)) * CELL_STEP;
        const y = (row + Math.round(offsetY)) * CELL_STEP;
        ctx.fillText(char, x + CELL_SIZE / 2, y);
      }
    }

    function init() {
      size();
      sampleLogoIntoCells();
      renderFrame();
    }

    function setWord(word) {
      phaseRef.current = word;
      logoImg.src = logoSvg(word);
      const afterLoad = () => {
        sampleLogoIntoCells();
        renderFrame();
      };
      if (logoImg.complete) afterLoad();
      else logoImg.addEventListener("load", afterLoad, { once: true });
    }

    function finish() {
      if (doneRef.current) return;
      doneRef.current = true;
      wrap.classList.add("is-exit");
      window.setTimeout(() => onDone?.(), 700);
    }

    function updatePhysics() {
      for (const cell of cells) {
        if (!cell.isLit) continue;
        if (mouse.isMoving) {
          const dx = cell.col + cell.offsetX - mouse.col;
          const dy = cell.row + cell.offsetY - mouse.row;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < PUSH_RADIUS && dist > 0) {
            const force = (1 - dist / PUSH_RADIUS) ** 2 * PUSH_FORCE;
            cell.velX += (dx / dist) * force;
            cell.velY += (dy / dist) * force;
          }
        }
        cell.velX += -cell.offsetX * SPRING;
        cell.velY += -cell.offsetY * SPRING;
        cell.velX *= DAMPING;
        cell.velY *= DAMPING;
        cell.offsetX += cell.velX;
        cell.offsetY += cell.velY;
        if (Math.abs(cell.offsetX) < 0.01 && Math.abs(cell.velX) < 0.01) {
          cell.offsetX = cell.velX = 0;
        }
        if (Math.abs(cell.offsetY) < 0.01 && Math.abs(cell.velY) < 0.01) {
          cell.offsetY = cell.velY = 0;
        }
      }
    }

    function loop() {
      updatePhysics();
      renderFrame();
      raf = requestAnimationFrame(loop);
    }

    const onMove = (e) => {
      const rect = wrap.getBoundingClientRect();
      mouse.col = (e.clientX - rect.left) / CELL_STEP;
      mouse.row = (e.clientY - rect.top) / CELL_STEP;
      mouse.isMoving = true;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        mouse.isMoving = false;
      }, 50);
    };
    const onLeave = () => {
      mouse.col = mouse.row = -999;
      mouse.isMoving = false;
    };
    const onSkip = () => finish();
    const onResize = () => init();

    logoImg.src = logoSvg("ocsyn");
    const boot = () => {
      init();
      scrambleTimer = window.setInterval(() => {
        for (const cell of cells) {
          if (cell.isLit) {
            cell.char = ASCII_CHARS[Math.floor(Math.random() * ASCII_CHARS.length)];
          }
        }
        renderFrame();
      }, 50);
      raf = requestAnimationFrame(loop);

      // ocsyn → jaggs sequence
      phaseTimer = window.setTimeout(() => setWord("jaggs"), 1600);
      exitTimer = window.setTimeout(finish, 3800);
    };

    if (logoImg.complete) boot();
    else logoImg.addEventListener("load", boot, { once: true });

    window.addEventListener("resize", onResize);
    wrap.addEventListener("mousemove", onMove);
    wrap.addEventListener("mouseleave", onLeave);
    wrap.addEventListener("click", onSkip);
    window.addEventListener("keydown", onSkip);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(scrambleTimer);
      clearTimeout(idleTimer);
      clearTimeout(phaseTimer);
      clearTimeout(exitTimer);
      window.removeEventListener("resize", onResize);
      wrap.removeEventListener("mousemove", onMove);
      wrap.removeEventListener("mouseleave", onLeave);
      wrap.removeEventListener("click", onSkip);
      window.removeEventListener("keydown", onSkip);
    };
  }, [onDone]);

  return (
    <section className="ascii-intro" ref={wrapRef} aria-label="ocsyn presents jaggs">
      <canvas id="grid" ref={canvasRef} />
      <div className="ascii-intro-logo">
        <img ref={sourceRef} alt="" />
      </div>

      <header className="ascii-intro-bar">
        <span className="ascii-intro-word">ocsyn</span>
        <span className="ascii-intro-nav">presents</span>
      </header>

      <footer className="ascii-intro-strip">
        <p>ocsyn technologies</p>
        <p>presents jaggs</p>
      </footer>

      <p className="ascii-intro-cue">click or press any key to enter</p>
    </section>
  );
}
