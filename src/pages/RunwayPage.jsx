import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ITEMS_BY_ID, KLICK_CATALOG, USD } from '../data/catalog';
import { useBag } from '../context/BagContext';
import { useRouter } from '../context/RouterContext';
import '../styles/runway.css';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const K = 95;
const C = 2 * Math.sqrt(K);
const SECTION_SUFFIX = 'template--28035983671601__the_runway_wdM8BG';

const SECTION_TOKENS = {
  '--rw-c-stage': '#ffffff',
  '--rw-c-panel': '#ffffff',
  '--rw-c-text': '#151413',
  '--rw-c-muted': '#66625c',
  '--rw-c-accent': '#0e0e0e',
  '--rw-c-on-accent': '#ffffff',
  '--rw-c-line': '#c8c8c8',
  '--rw-card': '#DFDFDF',
  '--rw-hf': 'var(--font-heading--family, inherit)',
  '--rw-hw': '400',
  '--rw-h-d': '46px',
  '--rw-h-m': '24px',
  '--rw-sub-d': '12px',
  '--rw-sub-m': '12px',
  '--rw-eyebrow-d': '11px',
  '--rw-eyebrow-m': '10px',
  '--rw-label-d': '10px',
  '--rw-label-m': '9px',
  '--rw-chip-d': '17px',
  '--rw-chip-m': '18px',
  '--rw-ph-d': '18px',
  '--rw-ph-m': '16px',
  '--rw-pt-size-d': '13px',
  '--rw-pt-size-m': '12px',
  '--rw-price-d': '12px',
  '--rw-price-m': '12px',
  '--rw-opt-d': '11px',
  '--rw-opt-m': '11px',
  '--rw-total-d': '16px',
  '--rw-total-m': '16px',
  '--rw-thumb-d': '92px',
  '--rw-thumb-m': '62px',
  '--rw-tag-top': '18px',
  '--rw-tag-left': '0px',
  '--rw-thumb-radius': '0px',
  '--rw-morph': '900ms',
  '--rw-bar-r': '20px',
  '--rw-panel-w': '380px',
  '--rw-panel-pad-d': '32px',
  '--rw-radius': '0px',
  '--rw-max': 'none',
  '--rw-speed': '5s',
  '--rw-ax': '40%',
  '--rw-btn-radius': '0px',
  '--rw-pill-radius': '30px',
  '--rw-add-radius': '20px',
};

function decodeImgElement(img, onReady) {
  if (!img || img.classList.contains('is-decoded')) return;
  if (typeof img.decode === 'function') {
    img.decode().then(onReady, () => {
      if (img.complete && img.naturalWidth > 0) onReady();
      else img.addEventListener('load', onReady, { once: true });
    });
  } else if (img.complete && img.naturalWidth > 0) {
    onReady();
  } else {
    img.addEventListener('load', onReady, { once: true });
  }
}

export default function RunwayPage() {
  const { add } = useBag();
  const { search } = useRouter();

  const looks = KLICK_CATALOG.looks;
  const n = looks.length; // 6
  const N = n * Math.ceil(8 / n); // 12

  const reduced = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );
  const fineHover = useMemo(
    () => window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    []
  );

  const initialIdx = useMemo(() => {
    const qLook = Number(new URLSearchParams(search).get('look'));
    return Number.isFinite(qLook) && qLook >= 1 && qLook <= n ? Math.floor(qLook) - 1 : 0;
  }, [search, n]);

  const [index, setIndexState] = useState(initialIdx);
  const [prevIndex, setPrevIndex] = useState(null);
  const [still, setStillState] = useState(false);
  const [dragging, setDraggingState] = useState(false);
  const [playing, setPlayingState] = useState(false);
  const [revealed, setRevealed] = useState(reduced);
  const [zoomed, setZoomed] = useState(false);
  const [lbVisible, setLbVisible] = useState(false);
  const [lbModelH, setLbModelH] = useState(520);
  const [hotPin, setHotPin] = useState(null);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 749);
  const [feetOffsets, setFeetOffsets] = useState({});
  const [decodedMap, setDecodedMap] = useState({});
  const [sweepTick, setSweepTick] = useState(0);
  const [panelEnterTick, setPanelEnterTick] = useState(0);
  const [runTick, setRunTick] = useState(0);
  const [liveText, setLiveText] = useState('');

  // Product picker & bag state per lookIdx:cardNum
  const [selectedMap, setSelectedMap] = useState(() => {
    const init = {};
    looks.forEach((look, li) => {
      look.products.forEach((pid, ci) => {
        init[`${li}:${ci + 1}`] = ITEMS_BY_ID[pid].variants[0].id;
      });
    });
    return init;
  });
  const [touchedMap, setTouchedMap] = useState({});
  const [addedMap, setAddedMap] = useState({});
  const [loadingMap, setLoadingMap] = useState({});
  const [pickingMap, setPickingMap] = useState({});
  const [mobileSheetKey, setMobileSheetKey] = useState(null);
  const [sheetOpenAnim, setSheetOpenAnim] = useState(false);
  const [panelMsgs, setPanelMsgs] = useState({});
  const [ctaLoadingMap, setCtaLoadingMap] = useState({});

  // Refs for 60fps imperative DOM physics
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const cursorRef = useRef(null);
  const lbRef = useRef(null);
  const lbStageRef = useRef(null);
  const lbModelRef = useRef(null);
  const lbFigRef = useRef(null);
  const lbCloseRef = useRef(null);
  const bodyRefs = useRef([]);
  const heroRefs = useRef([]);
  const panelListRefs = useRef([]);
  const cardRefs = useRef({});
  const addBtnRefs = useRef({});
  const tickRefs = useRef([]);

  const physRef = useRef({
    index: initialIdx,
    target: initialIdx,
    cur: initialIdx - (reduced ? 0 : 1.15),
    vel: 0,
    still: false,
    dragging: false,
    visible: true,
    playing: false,
    panelHover: false,
    zoomed: false,
    engaged: false,
    mode: window.innerWidth <= 749 ? 'classic' : 'ring',
    isMobile: window.innerWidth <= 749,
    W: 0,
    H: 0,
    fs: 1.08,
    vh: 0,
    lastWidth: 0,
    prevMobile: null,
    rafId: null,
    lastTime: 0,
    autoTimer: null,
    lbTimer: null,
    suppressClickUntil: 0,
    wheelAcc: 0,
    wheelLockUntil: 0,
    bodies: Array.from({ length: N }, (_, a) => {
      const startOff = reduced ? 0 : 1.15;
      const goal = (((a - initialIdx) % N) + N) % N;
      return {
        slot: a,
        index: a % n,
        w: 0,
        x: goal + startOff,
        v: 0,
        g: goal + startOff,
        from: 0,
        lastGoal: goal,
        trip: false,
        lastBlur: '',
        lastVis: '',
        lastPtr: '',
      };
    }),
  });

  useEffect(() => {
    document.title = 'Try the Look — klickclothing Runway';
  }, []);

  const markDecoded = useCallback((url) => {
    setDecodedMap((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  }, []);

  // Feet detection via offscreen 48px canvas
  useEffect(() => {
    looks.forEach((look, i) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const w = 48;
          const h = Math.max(1, Math.round((48 * (img.naturalHeight || 1956)) / (img.naturalWidth || 1100)));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, 0, 0, w, h);
          const data = ctx.getImageData(0, 0, w, h).data;
          let lastRow = h - 1;
          outer: for (let y = h - 1; y >= 0; y--) {
            const rowOffset = y * w * 4;
            for (let x = 0; x < w; x++) {
              if (data[rowOffset + x * 4 + 3] > 40) {
                lastRow = y;
                break outer;
              }
            }
          }
          const foot = clamp((h - 1 - lastRow) / h, 0, 0.4).toFixed(4);
          setFeetOffsets((prev) => ({ ...prev, [i]: foot }));
        } catch {
          // Tainted canvas silently keeps 0
        }
      };
      img.src = look.model640;
    });
  }, [looks]);

  const wrapN = useCallback((v) => ((v % N) + N) % N, [N]);

  const wrapAngle = useCallback((rad) => {
    let phi = ((rad % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (phi > Math.PI) phi -= 2 * Math.PI;
    return phi;
  }, []);

  const putBody = useCallback((b, x, bottom, scale, opacity, blur, z) => {
    const el = bodyRefs.current[b.slot];
    if (!el) return;
    const W = physRef.current.W;
    let op = opacity;
    if (x + (b.w * scale) / 2 < -4 || x - (b.w * scale) / 2 > W + 4) {
      op = 0;
    }
    el.style.transform = `translate3d(${x.toFixed(2)}px, ${(-bottom).toFixed(2)}px, 0) translateX(-50%) scale(${scale.toFixed(4)})`;
    el.style.opacity = op.toFixed(3);
    el.style.zIndex = String(z);

    const vis = op < 0.01 ? 'hidden' : 'visible';
    if (b.lastVis !== vis) {
      el.style.visibility = vis;
      b.lastVis = vis;
    }
    const ptr = op < 0.5 ? 'none' : 'auto';
    if (b.lastPtr !== ptr) {
      el.style.pointerEvents = ptr;
      b.lastPtr = ptr;
    }

    const bVal = Math.round(blur * 10) / 10;
    const filterStr = bVal > 0.05 ? `blur(${bVal.toFixed(1)}px)` : '';
    if (b.lastBlur !== filterStr) {
      el.style.filter = filterStr;
      b.lastBlur = filterStr;
    }
  }, []);

  const renderAll = useCallback(() => {
    const st = physRef.current;
    if (!st.W || !st.H) return;
    const W = st.W;
    const H = st.H;

    if (st.mode === 'ring') {
      const cx = 0.5 * W;
      const R = (st.isMobile ? 0.72 : 0.62) * W;
      const P = (st.isMobile ? 1.9 : 1.65) * W;
      const floor = H - 34;
      const horizon = 0.36 * H;
      const step = (2 * Math.PI) / N;

      for (let a = 0; a < N; a++) {
        const b = st.bodies[a];
        const phi = wrapAngle((a - st.cur) * step);
        const zDepth = R * (1 - Math.cos(phi));
        const persp = P / (P + zDepth);
        const sl = Math.abs(phi) / step;
        const scale = persp * (1 + (st.fs - 1) * clamp(1 - sl, 0, 1));
        const x = cx + R * Math.sin(phi) * persp;
        const feet = horizon + (floor - horizon) * persp;
        const bottom = H - feet;
        const blur = sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 2, 6.5);
        let opacity = clamp((Math.cos(phi) + 0.55) / 0.3, 0, 1);
        if (st.still && sl < 0.02) opacity = 0;
        putBody(b, x, bottom, scale, opacity, blur, Math.round(scale * 1000));
      }
    } else {
      const ax = st.isMobile ? 0.3 : 0.4;
      const ay = st.isMobile ? 22 : 36;
      const sx = st.isMobile ? 0.32 : 0.125;
      const sy = st.isMobile ? 22 : 58;
      const sr = 0.76;
      const ex = st.isMobile ? 0.55 : 0.38;
      const d = st.isMobile ? 4 : 5;

      for (let a = 0; a < N; a++) {
        const b = st.bodies[a];
        const goal = wrapN(a - st.target);
        let k = b.x;
        let e = -1;

        if (b.trip) {
          const denom = Math.abs(goal - b.from);
          const u = denom > 1e-4 ? Math.abs(b.x - b.from) / denom : 1;
          if (goal > b.from) {
            if (u < 0.5) e = 2 * u * 1.4;
            else k = goal + 2 * (1 - u);
          } else {
            if (u < 0.5) k = b.from + 2 * u;
            else e = 2 * (1 - u) * 1.4;
          }
        } else if (k < 0) {
          e = Math.min(-k, 1.4);
        }

        if (e >= 0) {
          const x = W * (ax - ex * e);
          const bottom = ay - 22 * e;
          const scale = 1 + 0.14 * e;
          const opacity = Math.max(0, 1 - 1.05 * e);
          const blur = 4 * Math.min(e, 1);
          putBody(b, x, bottom, scale, opacity, blur, 1100);
        } else {
          const x = W * (ax + sx * k);
          const bottom = ay + sy * k;
          const scale = Math.pow(sr, k);
          let opacity = k <= d - 1 ? 1 - 0.13 * k : Math.max(0, 0.61 * (d - k));
          if (st.still && Math.abs(k) < 0.02) opacity = 0;
          const blur = Math.min(0.9 * k, 3.2);
          putBody(b, x, bottom, scale, opacity, blur, 1000 - Math.round(10 * k));
        }
      }
    }
  }, [N, putBody, wrapAngle, wrapN]);

  const setStill = useCallback((val) => {
    const st = physRef.current;
    if (st.still === val) return;
    st.still = val;
    setStillState(val);
  }, []);

  const kick = useCallback(() => {
    const st = physRef.current;
    if (!st.visible || document.hidden || st.rafId) return;
    st.lastTime = 0;
    const step = (ts) => {
      st.rafId = null;
      if (!st.visible || document.hidden) return;
      const dt = st.lastTime ? Math.min(0.034, (ts - st.lastTime) / 1000) : 1 / 60;
      st.lastTime = ts;
      let settled = true;

      if (st.mode === 'ring') {
        if (reduced) {
          st.cur = st.target;
          st.vel = 0;
        } else {
          const h = dt / 3;
          for (let s = 0; s < 3; s++) {
            const acc = -K * (st.cur - st.target) - C * st.vel;
            st.vel += acc * h;
            st.cur += st.vel * h;
          }
          if (Math.abs(st.cur - st.target) <= 0.0005 && Math.abs(st.vel) <= 0.0005) {
            st.cur = st.target;
            st.vel = 0;
          } else {
            settled = false;
          }
        }
      } else {
        for (let a = 0; a < N; a++) {
          const b = st.bodies[a];
          const goal = wrapN(a - st.target);
          if (Math.abs(goal - b.lastGoal) > N / 2) {
            b.trip = true;
            b.from = b.x;
          }
          b.lastGoal = goal;
          if (reduced) {
            b.x = goal;
            b.g = goal;
            b.v = 0;
            b.trip = false;
          } else {
            const tau = st.dragging
              ? 0.016
              : b.trip
              ? 0.1
              : 0.03 + 0.04 * Math.min(goal, 4);
            b.g += (goal - b.g) * (1 - Math.exp(-dt / tau));
            const h = dt / 3;
            for (let s = 0; s < 3; s++) {
              const acc = -K * (b.x - b.g) - C * b.v;
              b.v += acc * h;
              b.x += b.v * h;
            }
            if (b.trip && Math.abs(b.x - goal) < 0.02) b.trip = false;
            if (
              Math.abs(b.x - goal) <= 0.0006 &&
              Math.abs(b.v) <= 0.0006 &&
              Math.abs(b.g - goal) <= 0.0006
            ) {
              b.x = goal;
              b.g = goal;
              b.v = 0;
              b.trip = false;
            } else {
              settled = false;
            }
          }
        }
      }

      if (st.dragging || !settled) {
        setStill(false);
        renderAll();
        st.rafId = requestAnimationFrame(step);
      } else {
        setStill(true);
        renderAll();
      }
    };
    st.rafId = requestAnimationFrame(step);
  }, [N, reduced, renderAll, setStill, wrapN]);

  const restartAutoRef = useRef(() => {});

  const closeZoom = useCallback(() => {
    const st = physRef.current;
    if (!st.zoomed) return;
    st.zoomed = false;
    const wasInside = lbRef.current?.contains(document.activeElement);

    const wrapper = lbModelRef.current;
    const heroFig = heroRefs.current[st.index]?.querySelector('.rw__figure');
    const popFig = lbFigRef.current;

    if (!reduced && wrapper && heroFig && popFig) {
      const a = heroFig.getBoundingClientRect();
      const b = popFig.getBoundingClientRect();
      if (a.height > 0 && b.height > 0) {
        wrapper.style.transformOrigin = '0 100%';
        wrapper.style.transform = `translate3d(${a.left - b.left}px, ${a.bottom - b.bottom}px, 0) scale(${a.height / b.height})`;
      }
    }

    setZoomed(false);
    setHotPin(null);
    if (wasInside) stageRef.current?.focus({ preventScroll: true });

    clearTimeout(st.lbTimer);
    st.lbTimer = setTimeout(() => {
      if (!physRef.current.zoomed) setLbVisible(false);
    }, reduced ? 0 : 950);
  }, [reduced]);

  const setIndex = useCallback(
    (rawIdx, silent = false) => {
      const st = physRef.current;
      const i = ((rawIdx % n) + n) % n;
      const oldIdx = st.index;
      st.index = i;
      setPrevIndex(oldIdx !== i ? oldIdx : null);
      setIndexState(i);
      kick();

      if (silent) return;

      if (st.zoomed) closeZoom();
      setMobileSheetKey(null);
      setSheetOpenAnim(false);
      setHotPin(null);

      if (!reduced) setSweepTick((t) => t + 1);
      setPanelEnterTick((t) => t + 1);
      setLiveText(`Look ${i + 1}: ${looks[i].name}`);
      if (st.playing) restartAutoRef.current();
    },
    [closeZoom, kick, looks, n, reduced]
  );

  const moveTo = useCallback(
    (T) => {
      physRef.current.target = T;
      setStill(false);
      setIndex(((T % n) + n) % n, false);
    },
    [n, setIndex, setStill]
  );

  const next = useCallback(() => {
    moveTo(Math.round(physRef.current.target) + 1);
  }, [moveTo]);

  const prev = useCallback(() => {
    moveTo(Math.round(physRef.current.target) - 1);
  }, [moveTo]);

  const go = useCallback(
    (i) => {
      let d = (((i - physRef.current.index) % n) + n) % n;
      if (d > n / 2) d -= n;
      moveTo(Math.round(physRef.current.target) + d);
    },
    [moveTo, n]
  );

  const play = useCallback((on) => {
    const st = physRef.current;
    const nextPlaying = Boolean(on);
    st.playing = nextPlaying;
    setPlayingState(nextPlaying);
    clearTimeout(st.autoTimer);
    if (nextPlaying) {
      restartAutoRef.current();
    }
  }, []);

  useEffect(() => {
    restartAutoRef.current = () => {
      const st = physRef.current;
      clearTimeout(st.autoTimer);
      setRunTick((t) => t + 1);
      const tickEl = tickRefs.current[st.index];
      if (tickEl) {
        tickEl.classList.remove('is-run');
        void tickEl.offsetWidth;
        tickEl.classList.add('is-run');
      }
      st.autoTimer = setTimeout(() => {
        if (
          st.playing &&
          st.visible &&
          !st.dragging &&
          !document.hidden &&
          !st.panelHover &&
          !st.zoomed &&
          !st.engaged
        ) {
          next();
        } else if (st.playing) {
          restartAutoRef.current();
        }
      }, 5000);
    };
  }, [next]);

  const engage = useCallback(() => {
    const st = physRef.current;
    if (st.engaged) return;
    st.engaged = true;
    play(false);
  }, [play]);

  const measure = useCallback(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const st = physRef.current;
    const mobile = window.innerWidth <= 749;
    st.isMobile = mobile;
    st.mode = mobile ? 'classic' : 'ring';
    setIsMobile(mobile);

    if (st.prevMobile === true && !mobile) {
      setMobileSheetKey((curKey) => {
        if (curKey) {
          setPickingMap((prevP) => ({ ...prevP, [curKey]: true }));
        }
        return null;
      });
      setSheetOpenAnim(false);
    }
    st.prevMobile = mobile;

    let frameH;
    if (!mobile) {
      let headerH = 0;
      const els = document.querySelectorAll(
        '.shopify-section-group-header-group, #shopify-section-header, #shopify-section-announcement-bar'
      );
      for (const el of els) {
        if (el.contains(section)) continue;
        if (getComputedStyle(el).display === 'none') continue;
        headerH += el.getBoundingClientRect().height;
      }
      frameH = Math.max(380, Math.round(window.innerHeight - headerH));
    } else {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (!st.vh || w !== st.lastWidth || Math.abs(h - st.vh) >= 160) {
        st.vh = h;
        st.lastWidth = w;
      }
      frameH = Math.round((st.vh * 109) / 100);
    }
    section.style.setProperty('--rw-frame-h', `${frameH}px`);

    const rect = stage.getBoundingClientRect();
    st.W = rect.width || window.innerWidth;
    st.H = rect.height || frameH;
    st.fs = st.mode === 'ring' ? 1.08 : 1;
    section.style.setProperty('--rw-fs', String(st.fs));

    const modelH =
      st.mode === 'ring'
        ? Math.max(200, Math.round((st.H - 34 - 18) / 1.08))
        : Math.max(200, Math.round(st.H - (mobile ? 24 : 36) - 18));
    stage.style.setProperty('--rw-model-h', `${modelH}px`);

    const hx = st.mode === 'ring' ? 0.5 * st.W : mobile ? 0.3 * st.W : 0.4 * st.W;
    const hy = st.mode === 'ring' ? 34 : mobile ? 22 : 36;
    stage.style.setProperty('--rw-hx', `${hx}px`);
    stage.style.setProperty('--rw-hy', `${hy}px`);
    section.style.setProperty('--rw-ax', `${st.W ? ((hx / st.W) * 100).toFixed(2) : '40'}%`);

    for (const b of st.bodies) {
      const el = bodyRefs.current[b.slot];
      b.w = el?.offsetWidth || Math.round(modelH * 0.5625);
    }

    if (st.zoomed && lbStageRef.current) {
      const lr = lbStageRef.current.getBoundingClientRect();
      setLbModelH(Math.round(Math.max(160, Math.min(lr.height, lr.width / 0.5625))));
    }

    renderAll();
  }, [renderAll]);

  // Lifecycle: observers, autoplay start, initial kick
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const st = physRef.current;

    measure();
    renderAll();

    const ioVis = new IntersectionObserver(
      (entries) => {
        st.visible = entries[0]?.isIntersecting ?? true;
        if (st.visible) {
          kick();
          if (st.playing) restartAutoRef.current();
        }
      },
      { threshold: 0 }
    );
    ioVis.observe(section);

    let ioReveal = null;
    if (!reduced) {
      ioReveal = new IntersectionObserver(
        (entries) => {
          if (!entries[0]?.isIntersecting) return;
          ioReveal.disconnect();
          requestAnimationFrame(() => {
            requestAnimationFrame(() => setRevealed(true));
          });
        },
        { threshold: 0, rootMargin: '0px 0px -22% 0px' }
      );
      ioReveal.observe(section);
    }

    const ro = new ResizeObserver(() => measure());
    ro.observe(stage);

    let resizeTimer = null;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measure, 120);
    };
    window.addEventListener('resize', onResize);

    const onVisChange = () => {
      if (!document.hidden && st.visible) {
        st.lastTime = 0;
        kick();
        if (st.playing) restartAutoRef.current();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    if (!reduced) {
      play(true);
    }
    kick();

    return () => {
      cancelAnimationFrame(st.rafId);
      clearTimeout(st.autoTimer);
      clearTimeout(st.lbTimer);
      clearTimeout(resizeTimer);
      ioVis.disconnect();
      ioReveal?.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [kick, measure, play, reduced, renderAll]);

  // Custom cursor
  useEffect(() => {
    if (!fineHover || !stageRef.current || !cursorRef.current) return;
    const stage = stageRef.current;
    const cursor = cursorRef.current;
    let tx = 0, ty = 0, cx = 0, cy = 0, entered = false, rafId = null;

    const tickCursor = () => {
      rafId = null;
      const factor = reduced ? 1 : 0.18;
      cx += (tx - cx) * factor;
      cy += (ty - cy) * factor;
      cursor.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (Math.hypot(tx - cx, ty - cy) >= 0.2) rafId = requestAnimationFrame(tickCursor);
    };

    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = stage.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!entered) {
        entered = true;
        cx = tx;
        cy = ty;
        cursor.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
        cursor.classList.add('is-on');
      }
      const isLink = !physRef.current.dragging && Boolean(e.target.closest('.rw__pin, .rw__hit'));
      const isView = !physRef.current.dragging && !isLink && Boolean(e.target.closest('.rw__hero.is-on .rw__zoom'));
      cursor.classList.toggle('is-link', isLink);
      cursor.classList.toggle('is-view', isView);
      if (!rafId) rafId = requestAnimationFrame(tickCursor);
    };

    const onLeave = () => {
      entered = false;
      cursor.classList.remove('is-on', 'is-link', 'is-view');
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [fineHover, reduced]);

  // Stage pointer drag / swipe & trackpad horizontal wheel
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const st = physRef.current;
    let dragState = null;

    const unit = () => {
      if (st.mode === 'ring') return Math.max(st.isMobile ? 90 : 120, 0.3 * st.W);
      return Math.max(st.isMobile ? 90 : 120, st.W * (st.isMobile ? 0.32 : 0.125) * 1.6);
    };

    const endDrag = (e, cancelled) => {
      if (!dragState || e.pointerId !== dragState.id) return;
      const ds = dragState;
      dragState = null;
      if (st.dragging) {
        st.dragging = false;
        setDraggingState(false);
        st.suppressClickUntil = performance.now() + 60;
        try {
          if (stage.hasPointerCapture(ds.id)) stage.releasePointerCapture(ds.id);
        } catch {}
        const samples = ds.samples;
        const first = samples[0];
        const last = samples[samples.length - 1];
        const vx = (last.x - first.x) / Math.max(1, last.time - first.time);
        const sign = -1;
        const from = Math.round(ds.t);
        const dx = e.clientX - ds.x0;
        const u = unit();
        if (cancelled) {
          moveTo(from);
        } else if (st.isMobile) {
          if (Math.abs(dx) > 30 || Math.abs(vx) > 0.3) moveTo(from + sign * (dx > 0 ? 1 : -1));
          else moveTo(from);
        } else {
          let i = Math.round(st.target + (sign * vx * 160) / u);
          if (i === from && Math.abs(vx) > 0.3) i = from + sign * (vx > 0 ? 1 : -1);
          moveTo(clamp(i, from - 2, from + 2));
        }
      }
    };

    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragState = {
        id: e.pointerId,
        type: e.pointerType,
        x0: e.clientX,
        y0: e.clientY,
        t: st.target,
        abandoned: false,
        samples: [{ x: e.clientX, time: performance.now() }],
      };
    };

    const onMove = (e) => {
      if (!dragState || e.pointerId !== dragState.id || dragState.abandoned) return;
      if (dragState.type === 'mouse' && (e.buttons & 1) === 0) {
        endDrag(e, false);
        return;
      }
      const dx = e.clientX - dragState.x0;
      const dy = e.clientY - dragState.y0;
      if (!st.dragging) {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
          dragState.abandoned = true;
          return;
        }
        if (Math.abs(dx) > 8 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
          st.dragging = true;
          setDraggingState(true);
          setStill(false);
          try {
            stage.setPointerCapture(dragState.id);
          } catch {}
        } else {
          return;
        }
      }
      dragState.samples.push({ x: e.clientX, time: performance.now() });
      if (dragState.samples.length > 6) dragState.samples.shift();
      st.target = dragState.t - dx / unit();
      kick();
    };

    const onUp = (e) => endDrag(e, false);
    const onCancel = (e) => endDrag(e, true);

    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      if (now < st.wheelLockUntil) return;
      st.wheelAcc += e.deltaX;
      if (Math.abs(st.wheelAcc) > 45) {
        if (st.wheelAcc > 0) next();
        else prev();
        st.wheelAcc = 0;
        st.wheelLockUntil = now + 520;
      }
    };

    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onCancel);
    stage.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onCancel);
      stage.removeEventListener('wheel', onWheel);
    };
  }, [kick, moveTo, next, prev, setStill]);

  // Escape handler
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (mobileSheetKey) {
        e.preventDefault();
        const btn = addBtnRefs.current[mobileSheetKey];
        setMobileSheetKey(null);
        setSheetOpenAnim(false);
        btn?.focus({ preventScroll: true });
      } else if (physRef.current.zoomed) {
        e.preventDefault();
        closeZoom();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [closeZoom, mobileSheetKey]);

  const openZoom = useCallback(() => {
    const st = physRef.current;
    if (st.zoomed) return;
    const heroFig = heroRefs.current[st.index]?.querySelector('.rw__figure');
    const a = heroFig?.getBoundingClientRect();
    engage();
    setHotPin(null);
    clearTimeout(st.lbTimer);

    if (lbStageRef.current) {
      const lr = lbStageRef.current.getBoundingClientRect();
      setLbModelH(Math.round(Math.max(160, Math.min(lr.height || 520, (lr.width || 600) / 0.5625))));
    }

    st.zoomed = true;
    setLbVisible(true);
    setZoomed(true);

    requestAnimationFrame(() => {
      const wrapper = lbModelRef.current;
      const popFig = lbFigRef.current;
      if (wrapper && popFig && !reduced && a && a.height > 0) {
        const b = popFig.getBoundingClientRect();
        if (b.height > 0) {
          wrapper.style.transition = 'none';
          wrapper.style.transformOrigin = '0 100%';
          wrapper.style.transform = `translate3d(${a.left - b.left}px, ${a.bottom - b.bottom}px, 0) scale(${a.height / b.height})`;
          void wrapper.offsetWidth;
          wrapper.style.transition = '';
          wrapper.style.transform = '';
        }
      }
      lbCloseRef.current?.focus({ preventScroll: true });
    });
  }, [engage, reduced]);

  const revealCard = useCallback(
    (lookIdx, cardNum) => {
      const key = `${lookIdx}:${cardNum}`;
      const card = cardRefs.current[key];
      const list = panelListRefs.current[lookIdx];
      if (!card) return;
      const behavior = reduced ? 'auto' : 'smooth';
      if (list) {
        if (list.scrollWidth > list.clientWidth + 2) {
          const lr = list.getBoundingClientRect();
          const cr = card.getBoundingClientRect();
          list.scrollBy({ left: cr.left - lr.left - 20, behavior });
          return;
        }
        if (list.scrollHeight > list.clientHeight + 2) {
          list.scrollTo({ top: card.offsetTop - list.offsetTop - 12, behavior });
          return;
        }
      }
      const cr = card.getBoundingClientRect();
      if (cr.top < 0 || cr.bottom > window.innerHeight - 140) {
        window.scrollBy({ top: cr.top - 0.3 * window.innerHeight, behavior });
      }
    },
    [reduced]
  );

  const handlePinClick = (pinNum) => {
    engage();
    setHotPin(pinNum);
    revealCard(index, pinNum);
  };

  const openCardPicker = (key, lookIdx, cardNum, reveal = true) => {
    if (addedMap[key]) return;
    if (isMobile) {
      setMobileSheetKey(key);
      requestAnimationFrame(() => setSheetOpenAnim(true));
    } else {
      setPickingMap((prevP) => ({ ...prevP, [key]: true }));
      if (reveal) revealCard(lookIdx, cardNum);
    }
  };

  const closeCardPicker = (key, returnFocus = false) => {
    setPickingMap((prevP) => ({ ...prevP, [key]: false }));
    if (mobileSheetKey === key) {
      setMobileSheetKey(null);
      setSheetOpenAnim(false);
    }
    if (returnFocus) addBtnRefs.current[key]?.focus({ preventScroll: true });
  };

  const addCardsForLook = (lookIdx, cardNums) => {
    const items = cardNums.map((cn) => ({
      id: Number(selectedMap[`${lookIdx}:${cn}`]),
      quantity: 1,
    }));

    const loadingPatch = {};
    cardNums.forEach((cn) => (loadingPatch[`${lookIdx}:${cn}`] = true));
    setLoadingMap((prevL) => ({ ...prevL, ...loadingPatch }));
    if (cardNums.length > 1) setCtaLoadingMap((prevC) => ({ ...prevC, [lookIdx]: true }));

    try {
      add(items);
      const addedPatch = {};
      const touchedPatch = {};
      const pickingPatch = {};
      cardNums.forEach((cn) => {
        const k = `${lookIdx}:${cn}`;
        addedPatch[k] = true;
        touchedPatch[k] = true;
        pickingPatch[k] = false;
      });
      setAddedMap((prevA) => ({ ...prevA, ...addedPatch }));
      setTouchedMap((prevT) => ({ ...prevT, ...touchedPatch }));
      setPickingMap((prevP) => ({ ...prevP, ...pickingPatch }));
      if (mobileSheetKey && cardNums.some((cn) => `${lookIdx}:${cn}` === mobileSheetKey)) {
        setMobileSheetKey(null);
        setSheetOpenAnim(false);
      }
      setPanelMsgs((prevM) => ({ ...prevM, [lookIdx]: '' }));
      if (isMobile && navigator.vibrate && !reduced) {
        try { navigator.vibrate(12); } catch {}
      }
    } catch (err) {
      setPanelMsgs((prevM) => ({
        ...prevM,
        [lookIdx]: err?.message || 'Couldn’t add to bag. Please try again.',
      }));
    } finally {
      const clearPatch = {};
      cardNums.forEach((cn) => (clearPatch[`${lookIdx}:${cn}`] = false));
      setLoadingMap((prevL) => ({ ...prevL, ...clearPatch }));
      setCtaLoadingMap((prevC) => ({ ...prevC, [lookIdx]: false }));
    }
  };

  const handleAddFullLook = (lookIdx) => {
    const look = looks[lookIdx];
    const allAdded = look.products.every((_, ci) => addedMap[`${lookIdx}:${ci + 1}`]);
    if (allAdded || ctaLoadingMap[lookIdx]) return;
    engage();
    setPanelMsgs((prevM) => ({ ...prevM, [lookIdx]: '' }));

    const ready = [];
    const pending = [];
    look.products.forEach((pid, ci) => {
      const cn = ci + 1;
      const k = `${lookIdx}:${cn}`;
      if (addedMap[k]) return;
      if (touchedMap[k] && selectedMap[k]) ready.push(cn);
      else pending.push({ cn, title: ITEMS_BY_ID[pid].name, key: k });
    });

    if (pending.length > 0) {
      if (isMobile) {
        openCardPicker(pending[0].key, lookIdx, pending[0].cn, false);
        revealCard(lookIdx, pending[0].cn);
      } else {
        pending.forEach((p, idx) => openCardPicker(p.key, lookIdx, p.cn, idx === 0));
      }
      setPanelMsgs((prevM) => ({
        ...prevM,
        [lookIdx]: `Pick a size for: ${pending.map((p) => p.title).join(', ')}`,
      }));
    }

    if (ready.length > 0) {
      addCardsForLook(lookIdx, ready);
    }
  };

  const rankForBody = (slot, curIdx) => {
    if (physRef.current.mode === 'ring') {
      let k = (((slot - curIdx) % N) + N) % N;
      if (k > N / 2) k -= N;
      return k;
    }
    return wrapN(slot - curIdx);
  };

  const renderPickerContent = (lookIdx, ci, prodId, isSheet = false) => {
    const nCard = ci + 1;
    const key = `${lookIdx}:${nCard}`;
    const item = ITEMS_BY_ID[prodId];
    const look = looks[lookIdx];
    const pickerId = `Picker-${SECTION_SUFFIX}-look_${look.key}-${nCard}`;
    const radioName = `Opt-${SECTION_SUFFIX}-look_${look.key}-${nCard}-1${isSheet ? '-sheet' : ''}`;

    return (
      <div className="rw__picker" id={isSheet ? undefined : pickerId} data-rw-picker>
        <div className="rw__picker-head">
          <div className="rw__picker-thumb">
            <img
              src={item.image}
              width={160}
              height={item.sheetH}
              loading="lazy"
              decoding="async"
              alt=""
            />
          </div>
          <div className="rw__picker-meta">
            <span className="rw__picker-title">{item.name}</span>
            <span className="rw__picker-price">{USD.format(item.price)}</span>
          </div>
          <button
            className="rw__picker-close"
            type="button"
            aria-label="Close"
            onClick={() => closeCardPicker(key, true)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        <fieldset className="rw__opt">
          <legend className="rw__opt-name">{item.legend}</legend>
          <div className="rw__pills">
            {item.sizes.map((sz) => {
              const v = item.variants.find((x) => x.o[0] === sz);
              return (
                <label className="rw__pill" key={v.id}>
                  <input
                    type="radio"
                    name={radioName}
                    value={v.id}
                    checked={selectedMap[key] === v.id}
                    onChange={() => {
                      engage();
                      setSelectedMap((prevS) => ({ ...prevS, [key]: v.id }));
                      setTouchedMap((prevT) => ({ ...prevT, [key]: true }));
                    }}
                  />
                  <span className="rw__pill-label">{sz}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <button
          className="rw__confirm"
          type="button"
          onClick={() => {
            engage();
            addCardsForLook(lookIdx, [nCard]);
          }}
        >
          <span>Add to bag</span>
          <span className="rw__sr"> — {item.name}</span>
        </button>
      </div>
    );
  };

  // Compute sheet portal CSS vars from section
  const sheetHostStyle = useMemo(() => {
    if (!mobileSheetKey || !sectionRef.current) return undefined;
    const cs = getComputedStyle(sectionRef.current);
    const vars = [
      '--rw-panel', '--rw-text', '--rw-muted', '--rw-line', '--rw-accent',
      '--rw-on-accent', '--rw-btn-bg', '--rw-btn-fg', '--rw-btn-radius',
      '--rw-pill-radius', '--rw-bar-r', '--rw-thumb-radius', '--rw-pt-size',
      '--rw-price', '--rw-opt', '--rw-ease', '--rw-ease-sheet', '--rw-ease-spring',
    ];
    const out = { fontFamily: cs.fontFamily, color: cs.color };
    for (const v of vars) {
      const val = cs.getPropertyValue(v);
      if (val) out[v] = val;
    }
    return out;
  }, [mobileSheetKey]);

  const activeLookObj = looks[index];
  const lbFoot = feetOffsets[index];

  const sectionClasses = [
    'rw rw--add-icon rw--popup rw--list has-dividers has-border rw--js',
    revealed ? 'is-revealed' : '',
    still ? 'rw--still' : '',
    dragging ? 'is-dragging' : '',
    playing ? 'is-playing' : '',
    zoomed ? 'rw--zoom' : '',
    fineHover ? 'rw--cursor' : '',
    mobileSheetKey ? 'rw--picking' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <runway-section
        ref={sectionRef}
        id={`Runway-${SECTION_SUFFIX}`}
        className={sectionClasses}
        data-feel="balanced"
        data-blur="true"
        data-mblur="true"
        data-style="ring"
        data-mstyle="classic"
        data-fit="true"
        data-height-mode="original"
        data-height-vh="100"
        data-mheight-mode="custom"
        data-mheight-vh="109"
        data-reflect="false"
        data-autoplay="true"
        data-speed="5000"
        data-after-add="stay"
        style={{
          ...SECTION_TOKENS,
          '--rw-progress': ((index + 1) / n).toFixed(3),
        }}
        onClickCapture={(e) => {
          if (performance.now() < physRef.current.suppressClickUntil) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <div className="rw__sticky">
          <div className="rw__grid">
            {/* Left Stage Column */}
            <div className="rw__left">
              <div className="rw__head">
                <div className="rw__intro">
                  <h2 className="rw__title">Try the Look.</h2>
                  <p className="rw__sub">
                    Six seasonal looks from klickclothing, styled head to toe. Tap a pin to see the piece.
                  </p>
                </div>
                <span className="rw__sr" aria-live="polite" aria-atomic="true">
                  {liveText}
                </span>
              </div>

              <div
                ref={stageRef}
                className={`rw__stage${sweepTick > 0 ? ' is-sweep' : ''}`}
                key={`stage-${sweepTick}`}
                tabIndex={0}
                role="region"
                aria-roledescription="carousel"
                aria-label="Try the Look. — use arrow keys or swipe to change look"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    next();
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    prev();
                  }
                }}
              >
                {/* 12 Queue Bodies (0..5 originals, 6..11 clones) */}
                <div className="rw__actors" data-rw-actors>
                  {Array.from({ length: N }, (_, slot) => {
                    const lookIdx = slot % n;
                    const l = looks[lookIdx];
                    const isClone = slot >= n;
                    const k = rankForBody(slot, index);
                    const maxK = isMobile ? 3 : 2;
                    const accessible = k !== 0 && Math.abs(k) <= maxK;
                    return (
                      <div
                        key={slot}
                        ref={(el) => (bodyRefs.current[slot] = el)}
                        className="rw__model"
                        data-rw-model
                        data-rw-clone={isClone ? '' : undefined}
                        data-index={lookIdx}
                        aria-hidden={accessible ? undefined : 'true'}
                        style={feetOffsets[lookIdx] ? { '--rw-foot': feetOffsets[lookIdx] } : undefined}
                      >
                        <span className="rw__shadow" aria-hidden="true" />
                        <div className="rw__figure" style={{ '--rw-ar': 0.5625 }}>
                          <div className="rw__art">
                            <img
                              src={l.model640}
                              srcSet={`${l.model640} 640w, ${l.model1080} 1080w`}
                              sizes="(min-width: 1800px) 540px, (min-width: 750px) 420px, 320px"
                              loading={isClone ? 'lazy' : 'eager'}
                              decoding="async"
                              width={1100}
                              height={1956}
                              draggable={false}
                              data-model-image
                              className={decodedMap[l.model640] ? 'is-decoded' : ''}
                              alt={l.name}
                              ref={(img) => decodeImgElement(img, () => markDecoded(l.model640))}
                            />
                            <button
                              className="rw__hit"
                              type="button"
                              data-rw-go={lookIdx}
                              aria-label={`Look ${lookIdx + 1}: ${l.name}`}
                              tabIndex={accessible ? 0 : -1}
                              onClick={() => {
                                if (k === 0) openZoom();
                                else if (Math.abs(k) < 6) moveTo(Math.round(physRef.current.target) + k);
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 6 Hero Elements */}
                <div className="rw__heroes" data-rw-heroes>
                  {looks.map((l, i) => {
                    const isOn = i === index;
                    const was = i === prevIndex && i !== index;
                    return (
                      <div
                        key={l.key}
                        ref={(el) => (heroRefs.current[i] = el)}
                        className={`rw__hero${isOn ? ' is-on' : ''}${was ? ' was' : ''}`}
                        data-rw-hero
                        data-index={i}
                        data-name={l.name}
                        data-label={`Look ${i + 1}: ${l.name}`}
                        data-probe={l.model640}
                        aria-hidden={isOn ? undefined : 'true'}
                        style={feetOffsets[i] ? { '--rw-foot': feetOffsets[i] } : undefined}
                      >
                        <div className="rw__morph">
                          <span className="rw__shadow" aria-hidden="true" />
                          <div className="rw__figure" style={{ '--rw-ar': 0.5625 }}>
                            <div className="rw__art">
                              <img
                                src={l.model640}
                                srcSet={`${l.model640} 640w, ${l.model1080} 1080w`}
                                sizes="(min-width: 1800px) 540px, (min-width: 750px) 420px, 320px"
                                loading="eager"
                                decoding="async"
                                width={1100}
                                height={1956}
                                draggable={false}
                                data-model-image
                                className={decodedMap[l.model640] ? 'is-decoded' : ''}
                                alt={l.name}
                                ref={(img) => decodeImgElement(img, () => markDecoded(l.model640))}
                              />
                              <button
                                className="rw__zoom"
                                type="button"
                                data-rw-zoom
                                aria-label={`View look: ${l.name}`}
                                tabIndex={isOn ? 0 : -1}
                                onClick={openZoom}
                              />
                              <div className="rw__pins">
                                {l.pins.map((pin, pIdx) => (
                                  <button
                                    key={pIdx}
                                    className="rw__pin"
                                    type="button"
                                    data-tip={pin.name}
                                    style={{ left: `${pin.x}%`, top: `${pin.y}%`, '--pi': pIdx + 1 }}
                                    aria-label={`${pIdx + 1}: ${pin.name}`}
                                    tabIndex={-1}
                                  >
                                    <span className="rw__pin-dot">{pIdx + 1}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <span className="rw__sweep" aria-hidden="true" />
                {fineHover && (
                  <span ref={cursorRef} className="rw__cursor" aria-hidden="true">
                    <span className="rw__cursor-in">
                      <span className="rw__cursor-label rw__cursor-drag">Drag</span>
                      <span className="rw__cursor-label rw__cursor-view">View</span>
                    </span>
                  </span>
                )}
                <span className="rw__walk" aria-hidden="true">
                  <span className="rw__walk-line" />
                </span>
              </div>

              {/* Controls Row */}
              <div className="rw__controls">
                <button className="rw__icon" type="button" data-rw-prev aria-label="Previous look" onClick={prev}>
                  <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M25 7H1M7 1L1 7l6 6" />
                  </svg>
                </button>

                <div className="rw__ticks">
                  {looks.map((l, i) => (
                    <button
                      key={l.key}
                      ref={(el) => (tickRefs.current[i] = el)}
                      className={`rw__tick${i < index ? ' is-past' : ''}${playing && i === index ? ' is-run' : ''}`}
                      type="button"
                      data-rw-tick={i}
                      aria-current={i === index ? 'true' : 'false'}
                      aria-label={`Look ${i + 1}: ${l.name}`}
                      onClick={() => go(i)}
                    >
                      <span className="rw__tick-bar" key={i === index ? `bar-${runTick}` : undefined} />
                      <span className="rw__tick-label">
                        {String(i + 1).padStart(2, '0')}
                        <span className="rw__tick-name">&nbsp;&nbsp;{l.name}</span>
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  className={`rw__icon rw__auto${playing ? ' is-playing' : ''}`}
                  type="button"
                  data-rw-auto
                  aria-pressed={String(playing)}
                  aria-label="Autoplay"
                  onClick={() => {
                    if (!playing) physRef.current.engaged = false;
                    play(!playing);
                  }}
                >
                  <svg className="rw__ico-play" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M7 4.5v15l12.5-7.5z" />
                  </svg>
                  <svg className="rw__ico-pause" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M6.5 4.5h3.5v15H6.5zM14 4.5h3.5v15H14z" />
                  </svg>
                </button>

                <button className="rw__icon" type="button" data-rw-next aria-label="Next look" onClick={next}>
                  <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M1 7h24M19 1l6 6-6 6" />
                  </svg>
                </button>
              </div>

              {/* View Look Lightbox Popup */}
              <div
                ref={lbRef}
                className="rw__lb"
                data-rw-lb
                data-word="Look"
                role="region"
                aria-label="View look"
                aria-hidden={zoomed ? 'false' : 'true'}
                onClick={(e) => {
                  if (zoomed && !e.target.closest('.rw__lb-model') && !e.target.closest('.rw__lb-top')) {
                    closeZoom();
                  }
                }}
              >
                <div className="rw__lb-stage" ref={lbStageRef}>
                  {lbVisible && (
                    <div
                      className="rw__lb-model"
                      ref={lbModelRef}
                      style={{ '--rw-model-h': `${lbModelH}px` }}
                    >
                      <span className="rw__shadow" aria-hidden="true" />
                      <div className="rw__figure" ref={lbFigRef} style={{ '--rw-ar': 0.5625 }}>
                        <div
                          className="rw__art"
                          style={lbFoot ? { '--rw-foot': lbFoot } : undefined}
                        >
                          <img
                            src={activeLookObj.model640}
                            srcSet={`${activeLookObj.model640} 640w, ${activeLookObj.model1080} 1080w`}
                            sizes={`${Math.round(lbModelH * 0.5625)}px`}
                            loading="eager"
                            decoding="async"
                            width={1100}
                            height={1956}
                            draggable={false}
                            data-model-image
                            className="is-decoded"
                            alt={activeLookObj.name}
                          />
                          <div className="rw__pins">
                            {activeLookObj.pins.map((pin, pIdx) => {
                              const nPin = pIdx + 1;
                              return (
                                <button
                                  key={nPin}
                                  className={`rw__pin${hotPin === nPin ? ' is-hot' : ''}`}
                                  type="button"
                                  data-rw-pin={nPin}
                                  data-tip={pin.name}
                                  style={{ left: `${pin.x}%`, top: `${pin.y}%`, '--pi': nPin }}
                                  aria-label={`${nPin}: ${pin.name}`}
                                  tabIndex={0}
                                  onClick={() => handlePinClick(nPin)}
                                >
                                  <span className="rw__pin-dot">{nPin}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="rw__lb-top">
                  <p className="rw__lb-cap">
                    <span className="rw__lb-kicker">
                      Look {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="rw__lb-name">{activeLookObj.name}</span>
                  </p>
                  <button
                    ref={lbCloseRef}
                    className="rw__lb-close"
                    type="button"
                    aria-label="Close"
                    onClick={closeZoom}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                      <path d="M5 5l14 14M19 5L5 19" />
                    </svg>
                  </button>
                </div>

                <p className="rw__lb-hint">Tap a dot to shop the piece</p>
              </div>
            </div>

            {/* Right Panel ("In this look") */}
            <div
              className="rw__panel has-rule"
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') physRef.current.panelHover = true;
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') {
                  physRef.current.panelHover = false;
                  if (physRef.current.playing) restartAutoRef.current();
                }
              }}
            >
              <div className="rw__panel-inner">
                <div className="rw__panel-head">
                  <h3 className="rw__panel-title">In this look</h3>
                  <span
                    className={`rw__label${panelEnterTick > 0 ? ' is-swap' : ''}`}
                    key={`pieces-${panelEnterTick}`}
                  >
                    3 pieces
                  </span>
                </div>

                {looks.map((look, lookIdx) => {
                  const isActive = lookIdx === index;
                  const allAdded = look.products.every((_, ci) => addedMap[`${lookIdx}:${ci + 1}`]);
                  const msg = panelMsgs[lookIdx] || '';

                  return (
                    <div
                      key={`${look.key}-${isActive ? panelEnterTick : 'idle'}`}
                      className={`rw__look-panel${isActive ? ' is-in' : ''}${allAdded ? ' is-complete' : ''}`}
                      data-rw-panel={lookIdx}
                      hidden={!isActive}
                    >
                      <div className="rw__mhead">
                        <span className="rw__mhead-title">{look.name}</span>
                        <span className="rw__label">3 pieces</span>
                      </div>

                      <ul
                        className="rw__items"
                        role="list"
                        ref={(el) => (panelListRefs.current[lookIdx] = el)}
                      >
                        {look.products.map((prodId, ci) => {
                          const nCard = ci + 1;
                          const key = `${lookIdx}:${nCard}`;
                          const item = ITEMS_BY_ID[prodId];
                          const tagText = look.tags[ci];
                          const isAdded = Boolean(addedMap[key]);
                          const isLoading = Boolean(loadingMap[key]);
                          const isPicking = Boolean(pickingMap[key]) || mobileSheetKey === key;
                          const isHot = isActive && hotPin === nCard;

                          return (
                            <li
                              key={key}
                              ref={(el) => (cardRefs.current[key] = el)}
                              className={`rw__item${isHot ? ' is-hot' : ''}${isAdded ? ' is-added' : ''}${isLoading ? ' is-loading' : ''}${isPicking ? ' is-picking' : ''}`}
                              data-rw-card={nCard}
                              style={{ '--i': nCard }}
                              data-title={item.name}
                              onPointerEnter={(e) => {
                                if (e.pointerType === 'mouse' && isActive) setHotPin(nCard);
                              }}
                              onPointerLeave={(e) => {
                                if (e.pointerType === 'mouse' && isActive) setHotPin(null);
                              }}
                            >
                              {tagText && (
                                <span className="rw__tag">
                                  <span className="rw__tag-text">{tagText}</span>
                                </span>
                              )}

                              <a
                                className="rw__media"
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                tabIndex={-1}
                                aria-hidden="true"
                                onClick={engage}
                              >
                                <img
                                  src={item.image}
                                  width={400}
                                  height={item.height}
                                  loading="lazy"
                                  decoding="async"
                                  alt=""
                                />
                                <span className="rw__num">{nCard}</span>
                              </a>

                              <div className="rw__info">
                                <span className="rw__type">{item.type}</span>
                                <a
                                  className="rw__name"
                                  href={item.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={engage}
                                >
                                  {item.name}
                                </a>
                                <span className="rw__price">
                                  <span>{USD.format(item.price)}</span>
                                </span>
                              </div>

                              <button
                                ref={(el) => (addBtnRefs.current[key] = el)}
                                className="rw__add"
                                type="button"
                                data-rw-add
                                aria-expanded={isAdded ? undefined : String(isPicking)}
                                aria-controls={`Picker-${SECTION_SUFFIX}-look_${look.key}-${nCard}`}
                                aria-label={isAdded ? `Added to bag: ${item.name}` : `Add to bag: ${item.name}`}
                                onClick={() => {
                                  if (isAdded) return;
                                  engage();
                                  if (isPicking) closeCardPicker(key);
                                  else openCardPicker(key, lookIdx, nCard);
                                }}
                              >
                                <svg className="rw__ico-plus" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
                                  <path d="M12 4v16M4 12h16" />
                                </svg>
                                <svg className="rw__ico-check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M4.5 12.5l5 5L19.5 7" />
                                </svg>
                                <svg className="rw__ico-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                                  <path d="M12 3a9 9 0 1 1-9 9" />
                                </svg>
                              </button>

                              {!isMobile && pickingMap[key] && renderPickerContent(lookIdx, ci, prodId, false)}
                            </li>
                          );
                        })}
                      </ul>

                      <div className="rw__bundle has-rule">
                        <p className="rw__msg" role="status" aria-live="polite">
                          {msg}
                        </p>
                        <div className="rw__bundle-row">
                          <div className="rw__bundle-copy">
                            <span className="rw__bundle-title">Complete the look</span>
                            <span className="rw__bundle-note">Bundle all 3 and save 10%</span>
                          </div>
                          <div className="rw__bundle-price">
                            <s>$547.00</s>
                            <strong>$492.30</strong>
                          </div>
                        </div>

                        <button
                          className={`rw__cta${ctaLoadingMap[lookIdx] ? ' is-loading' : ''}`}
                          type="button"
                          data-rw-all
                          onClick={() => handleAddFullLook(lookIdx)}
                        >
                          <span className="rw__cta-add">Add full look to bag</span>
                          <span className="rw__cta-m">Add full look — $492.30</span>
                          <span className="rw__cta-done">Full look in your bag</span>
                          <svg className="rw__cta-arrow" width="22" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M1 7h24M19 1l6 6-6 6" />
                          </svg>
                          <svg className="rw__ico-spin rw__cta-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                            <path d="M12 3a9 9 0 1 1-9 9" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </runway-section>

      {/* Mobile Size Sheet Portal */}
      {isMobile &&
        mobileSheetKey &&
        createPortal(
          <div className={`rw-sheet-host${sheetOpenAnim ? ' is-open' : ''}`} style={sheetHostStyle}>
            <button
              className="rw__pick-scrim"
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => closeCardPicker(mobileSheetKey, true)}
            />
            {(() => {
              const [lIdxStr, cNumStr] = mobileSheetKey.split(':');
              const lIdx = Number(lIdxStr);
              const ci = Number(cNumStr) - 1;
              const prodId = looks[lIdx]?.products[ci];
              return prodId ? renderPickerContent(lIdx, ci, prodId, true) : null;
            })()}
          </div>,
          document.body
        )}
    </>
  );
}
