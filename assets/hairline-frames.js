/**
 * Frames: seven rounded studio cinema plates standing in an isometric rail.
 * The frame under the pointer lifts and highlights its cinema gate; its
 * neighbours lean away in a distance-staggered wave on the 700ms ease-out curve.
 */
(() => {
  const {
    Cam, clamp, facing, fillet, fit, hull, open, poly, proj, rad, ringAt, rrect, run, seg,
    tdone, tset, tval, tween, disposer, mk, place, pointer, reflect, register, tour,
  } = HL;

  const N = 7, W = 80, H = 52, G = 14, TW = 20, TH = 6, TABS = [7, 30, 53], TK = 1.4;
  const REST = -12, BACK = -23, FWD = 18, LIFT = 15;
  const X0 = -5, X1 = W + 5, Y0 = -9, Y1 = (N - 1) * G + 9, WH = 18, WR = 6, WT = 2.4;

  const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

  function rail(P, front, outer, inner) {
    const far = [
      [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), "sil"],
      [poly(ringAt(P, inner, WH)), "nf"],
      [open(ringAt(P, run(inner, (q) => !front(q)), 2.5)), "nf lo"],
    ];
    const iF = LR(ringAt(P, run(inner, front), WH));
    const oT = LR(ringAt(P, run(outer, front), WH));
    const oB = LR(ringAt(P, run(outer, front), 0));
    const hx = (X0 + X1) / 2;
    const onFront = (ring) => ring.map((q) => P(q.u, Y1, q.v));
    const near = [
      [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
      [open(oT), "nf lo"],
      [open(iF), "nf"],
      [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
      [poly(onFront(rrect(hx - 10, 6, hx + 10, 11.5, 2.8, 5))), "nf"],
    ];
    return { far, near };
  }

  function frameSpec(i) {
    const n = N - i, t0 = TABS[(N - 1 - i) % 3];
    const shape = fillet(
      [[0, 0], [W, 0], [W, H], [t0 + TW, H], [t0 + TW, H + TH], [t0, H + TH], [t0, H], [0, H]],
      [1, 1, 3.2, 1.8, 2.2, 2.2, 1.8, 3.2],
    );
    return { n, t0, shape };
  }

  function pose(P, i, t0, shape, th, lift) {
    const yb = i * G, s = Math.sin(rad(th)), c = Math.cos(rad(th));
    const w = (u, v) => P(u, yb + v * s, v * c + lift);
    const wb = (u, v) => P(u, yb + v * s - TK * c, v * c + TK * s + lift);
    const punch = [];
    for (let k = 0; k < 7; k++) {
      punch.push(w(t0 + TW / 2 + ((k % 4) - 1.5) * 3.4, H + TH / 2 + (0.5 - Math.floor(k / 4)) * 2.5));
    }
    const gatePts = [[8, H - 9], [W - 8, H - 9], [W - 8, 12], [8, 12], [8, H - 9]];
    return {
      back: poly(shape.map((p) => wb(p[0], p[1]))),
      face: poly(shape.map((p) => w(p[0], p[1]))),
      gate: open(gatePts.map(([u, v]) => w(u, v))),
      cross: seg(w(8, H - 15), w(W - 8, H - 15)),
      punch,
    };
  }

  function mountStudioHairline(stage, readEl, playBtn) {
    if (!stage || typeof HL === "undefined") return;
    HL.inject(document);
    stage.setAttribute("data-hairline", "studio-frames");
    stage.setAttribute("role", "img");
    stage.setAttribute("aria-label", "Seven studio cinema frames in an isometric rail that lift and part on pointer hover.");
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);

    const bag = disposer();
    const C = Cam(45, 0.5, 1.72);
    fit(C, [[X0, Y0, 0], [X1, Y1, -8], [X1, Y0, 0], [X0, Y1, 0], [X0, Y0, H + TH], [X1, Y0, H + TH + LIFT]], 200, 166);
    const P = proj(C), front = facing(C);
    const outer = rrect(X0, Y0, X1, Y1, WR, 6);
    const inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
    const paths = rail(P, front, outer, inner);

    const g = mk("g", {}, svg);
    reflect(svg, g, P, front, outer, 0, 12);
    for (const [d, cls] of paths.far) mk("path", { d, class: cls }, g);

    const REST_FOCUS = Math.floor(N / 2);
    const cards = [];
    for (let i = 0; i < N; i++) {
      const { n, t0, shape } = frameSpec(i);
      const grp = mk("g", {}, g);
      const isRestFocus = i === REST_FOCUS;
      const back = mk("path", { class: "lo" }, grp);
      const face = mk("path", { class: isRestFocus ? "sil hi" : "sil" }, grp);
      const gate = mk("path", { class: isRestFocus ? "nf hi" : "nf" }, grp);
      const cross = mk("path", { class: "nf lo" }, grp);
      const punch = [];
      for (let k = 0; k < 7; k++) {
        punch.push(mk("circle", { r: 1.0, class: "dot " + (k === n - 1 ? "m" : "off") }, grp));
      }
      cards.push({ n, t0, shape, back, face, gate, cross, punch, a: tween(REST), z: tween(0) });
    }

    for (const [d, cls] of paths.near) mk("path", { d, class: cls }, g);

    const top = (i) => P(W / 2, i * G + H * Math.sin(rad(REST)), H * Math.cos(rad(REST)));
    const c0 = top(0), c1 = top(1), d = [c1[0] - c0[0], c1[1] - c0[1]];
    const px0 = P(0, 0, 0), px1 = P(1, 0, 0), ex = [px1[0] - px0[0], px1[1] - px0[1]];
    const HALF = W / 2 + 8, det = d[0] * ex[1] - d[1] * ex[0];

    function hit([x, y]) {
      const qx = x - c0[0], qy = y - c0[1];
      const s = (qx * ex[1] - qy * ex[0]) / det;
      const r = (d[0] * qy - d[1] * qx) / det;
      if (Math.abs(r) > HALF || s < -0.5 || s > N + 0.5) return -1;
      return clamp(Math.round(s), 0, N - 1);
    }

    function draw(i, th, lift) {
      const cd = cards[i], q = pose(P, i, cd.t0, cd.shape, th, lift);
      cd.back.setAttribute("d", q.back);
      cd.face.setAttribute("d", q.face);
      cd.gate.setAttribute("d", q.gate);
      cd.cross.setAttribute("d", q.cross);
      cd.punch.forEach((el, k) => place(el, q.punch[k]));
    }

    const B = register(stage, (_dt, now) => {
      let moving = false;
      cards.forEach((cd, i) => {
        draw(i, tval(cd.a, now), tval(cd.z, now));
        if (!tdone(cd.a, now) || !tdone(cd.z, now)) moving = true;
      });
      return moving;
    });
    bag.add(B.unregister);

    let act = -1;
    const STAG = 42;
    const caption = (a) => (a < 0 ? "rest" : `frame ${String(N - a).padStart(2, "0")}`);

    function setActive(a) {
      if (a === act) return;
      const now = performance.now(), from = a >= 0 ? a : act;
      act = a;
      cards.forEach((cd, i) => {
        const delay = Math.abs(i - from) * STAG;
        const th = a < 0 ? REST : i < a ? BACK : i > a ? FWD : 0;
        tset(cd.a, th, now, delay);
        tset(cd.z, a === i ? LIFT : 0, now, delay);
        const lit = a < 0 ? i === REST_FOCUS : i === a;
        cd.face.classList.toggle("hi", lit);
        cd.gate.classList.toggle("hi", lit);
        cd.punch[cd.n - 1].classList.toggle("m", i !== a);
      });
      if (readEl) readEl.textContent = caption(a);
      B.wake();
    }

    if (readEl) readEl.textContent = "rest";
    bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));

    let activeTour = null;
    if (playBtn) {
      const stopTour = () => {
        if (activeTour) {
          activeTour.stop();
          activeTour = null;
        }
        playBtn.setAttribute("aria-pressed", "false");
      };
      const startTour = () => {
        stopTour();
        playBtn.setAttribute("aria-pressed", "true");
        activeTour = tour(stage, [[150, 175], [200, 145], [260, 120], null], (idx) => {
          if (idx < 0) playBtn.setAttribute("aria-pressed", "false");
        });
      };
      playBtn.addEventListener("click", () => {
        if (playBtn.getAttribute("aria-pressed") === "true") stopTour();
        else startTour();
      });
      stage.addEventListener("pointerdown", () => {
        if (activeTour) stopTour();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const stage = document.getElementById("hairlineStage");
    const readEl = document.getElementById("hairlineRead");
    const playBtn = document.getElementById("hairlineTourBtn");
    mountStudioHairline(stage, readEl, playBtn);
  });
})();
