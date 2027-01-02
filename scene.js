// 스크롤에 맞춰 움직이는 냉장고장 3D 장면
(() => {
  const stage = document.getElementById('stage'), canvas = document.getElementById('gl');
  const caps = [...document.querySelectorAll('.cap')], ticks = [...document.querySelectorAll('.ticks i')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = x => Math.min(1, Math.max(0, x));
  const seg = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const ranges = [[-1, .13], [.17, .32], [.37, .52], [.57, .77], [.82, 2]];
  const progress = () => { const r = stage.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };

  function captions(t) {
    let now = 0;
    caps.forEach((c, i) => {
      const [a, b] = ranges[i], o = Math.min(clamp((t - a) / .03 + .5), clamp((b - t) / .03 + .5));
      c.style.opacity = o; c.style.visibility = o > .02 ? 'visible' : 'hidden';
      if (t >= a - .02) now = i;
    });
    ticks.forEach((k, i) => k.classList.toggle('on', i === now));
  }

  let gl = null;
  try { gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { stage.classList.add('flat'); }
  if (!gl) { const f = () => captions(progress()); addEventListener('scroll', f, { passive: true }); f(); return; }

  gl.outputEncoding = THREE.sRGBEncoding;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 60), room = new THREE.Group();
  scene.add(room);

  // 스튜디오 조명 반사
  const env = new THREE.Scene(); env.background = new THREE.Color(0xb9bcc2);
  const panel = (w, h, x, y, z, v) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  panel(8, 5, -7, 5, 5, 2.2); panel(3, 9, 8, 2, 3, 1.7); panel(14, 3, 0, 8, 0, 1.6); panel(16, 16, 0, -6, 0, .45);
  scene.environment = new THREE.PMREMGenerator(gl).fromScene(env, .05).texture;

  // 넓은 창에서 들어오는 빛처럼 그림자를 부드럽게: 조금씩 떨어진 조명 네 개
  [[-3.6, 5.6, 4.6], [-2.6, 5.2, 5.6], [-3.9, 4.7, 5.5], [-2.9, 6.1, 4.9]].forEach(([x, y, z]) => {
    const l = new THREE.DirectionalLight(0xffffff, .25); l.position.set(x, y, z); l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 5; l.shadow.bias = -.0008; l.shadow.normalBias = .02;
    Object.assign(l.shadow.camera, { left: -4, right: 4, top: 4, bottom: -3, near: 1, far: 16 }); scene.add(l);
  });

  const mat = (c, r = .6, m = 0, e = .55) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: r, metalness: m, envMapIntensity: e });
  const white = mat('#eceded', .6), inside = mat('#d3d5d7', .8, 0, .42), gap = mat('#24262a', .9, 0, .3), wood = mat('#c08a58', .6, 0, .45), dark = mat('#3b3e43', .6), steel = mat('#c9cdd1', .28, .7, .9);

  const box = (w, h, d, x, y, z, m, p = room) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x + w / 2, y + h / 2, z + d / 2); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const slab = (w, h, d, r, m) => { // 모서리를 둥글린 판
    const s = new THREE.Shape(), b = .006, W = w - 2 * b, H = h - 2 * b;
    s.moveTo(r, 0); s.lineTo(W - r, 0); s.quadraticCurveTo(W, 0, W, r); s.lineTo(W, H - r); s.quadraticCurveTo(W, H, W - r, H); s.lineTo(r, H); s.quadraticCurveTo(0, H, 0, H - r); s.lineTo(0, r); s.quadraticCurveTo(0, 0, r, 0);
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 }), m);
    o.geometry.translate(b, b, b); o.castShadow = o.receiveShadow = true; return o;
  };

  // 냉장고장 (단위: 미터)
  const D = .72, X0 = -1.45, X1 = .47, TOP = 1.9;
  box(.05, 2.38, D, -1.5, 0, -D, white); box(.05, 2.38, D, 1.45, 0, -D, white); box(.05, TOP, D, X1, 0, -D, white);
  box(2.9, .06, D, -1.45, 2.32, -D, white);
  box(2.9, TOP, .02, -1.45, 0, -D - .02, inside);
  box(2.9, .42, D - .03, -1.45, TOP, -D, gap);
  [[-1.45, .64], [-.81, .64], [-.17, .67], [.5, .475], [.975, .475]].forEach(([x, w]) => { const d = slab(w - .006, .41, .025, .003, white); d.position.set(x + .003, TOP + .005, -.028); room.add(d); });
  // 홈바장
  const hx = X1 + .05, hw = 1.45 - hx;
  box(hw, .07, .6, hx, 0, -D, gap); box(hw, .77, D - .03, hx, .07, -D, gap);
  [0, 1].forEach(i => { const d = slab(hw / 2 - .006, .765, .025, .003, white); d.position.set(hx + i * hw / 2 + .003, .075, -.028); room.add(d); });
  box(hw, .03, D, hx, .84, -D, wood); box(hw, 1.03, .015, hx, .87, -D + .01, wood); box(.015, 1.03, D - .02, hx, .87, -D, wood); box(.015, 1.03, D - .02, 1.435, .87, -D, wood); box(hw, .015, D - .02, hx, 1.885, -D, wood);
  box(hw - .03, .02, .34, hx + .015, 1.42, -D + .02, wood);
  const led = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const strip = box(.012, 1.0, .012, 1.42, .885, -.12, led); strip.castShadow = false;
  const strip2 = box(hw - .04, .008, .012, hx + .02, 1.412, -.4, led); strip2.castShadow = false;
  const warm = new THREE.PointLight(0xffb46b, 0, 2.6, 2); warm.position.set(1.2, 1.62, -.28); room.add(warm);
  const warm2 = new THREE.PointLight(0xffb46b, 0, 2.2, 2); warm2.position.set(1.0, 1.28, -.3); room.add(warm2);
  // 전자레인지, 주전자, 컵
  const mw = slab(.42, .24, .3, .02, mat('#f4f4f2', .4)); mw.position.set(.9, .87, -.55); room.add(mw);
  box(.27, .17, .004, .925, .905, -.25, mat('#17181a', .2));
  const lathe = (pts, x, y, z, m) => { const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 40), m); o.position.set(x, y, z); o.castShadow = true; room.add(o); };
  lathe([[0, 0], [.066, 0], [.068, .02], [.056, .17], [.05, .19], [.012, .2], [.012, .215], [0, .217]], .7, .87, -.4, steel);
  [.68, .79, .9, 1.18, 1.3].forEach((x, i) => lathe([[0, 0], [.032, 0], [.038, .09], [.034, .09], [.029, .006], [0, .006]], x, 1.44, -.56, i < 3 ? mat('#f2f1ee', .4) : steel));

  // 1도어 냉장고 세 대
  const fw = (X1 - X0) / 3, colors = ['#e4e6e8', '#27b9b4', '#54585e'];
  const fridges = colors.map((c, i) => {
    const g = new THREE.Group(), m = mat(c, .42, 0, .55);
    box(fw - .02, 1.83, .62, .01, .03, -.68, mat('#8d9196', .5), g);
    const d = slab(fw - .012, 1.835, .055, .012, m); d.position.set(.006, .035, -.055); g.add(d);
    const groove = box(.012, .62, .006, i === 2 ? .04 : fw - .052, .72, -.001, gap, g); groove.castShadow = false;
    room.add(g); return g;
  });
  // 가운데 칸막이
  const wall = new THREE.Group(); box(.07, TOP - .004, .7, -.035, 0, 0, dark, wall); room.add(wall);
  // 네모난 자리를 따라 그려지는 선
  const line = new THREE.MeshBasicMaterial({ color: 0x18aaa5 }), T = .022;
  const edges = [box(T, 1, T, X0, 0, .004, line), box(1, T, T, X0, TOP - T, .004, line), box(T, 1, T, X1 - T, 0, .004, line), box(1, T, T, X0, 0, .004, line)];
  edges.forEach(e => e.castShadow = false);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .13 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; room.add(floor);

  const c2 = document.createElement('canvas'); c2.width = c2.height = 128; const g2 = c2.getContext('2d');
  g2.filter = 'blur(9px)'; g2.fillStyle = 'rgba(20,24,30,.5)'; g2.fillRect(22, 34, 84, 56);
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 1.75), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c2), transparent: true, depthWrite: false })); ao.rotation.x = -Math.PI / 2; ao.position.set(0, .002, -.33); room.add(ao);

  const mix = (a, b, x) => a + (b - a) * x, warmCol = new THREE.Color(0xffe2b8), offCol = new THREE.Color(0xd8d8d4);
  let W = 0, H = 0, px = 0, tilt = 0, cur = -1, on = true;

  function pose(t) {
    fridges.forEach((g, i) => {
      const poke = seg(t, .13, .2) * [.26, .4, .33][i];
      const a = .325 + i * .025, b = .60 + (2 - i) * .035;
      const z1 = seg(t, a, a + .05), x1 = seg(t, a + .04, a + .13), x2 = seg(t, b, b + .09), z2 = seg(t, b + .07, b + .12);
      const back = t > .56;
      g.position.z = back ? mix(1.02, 0, z2) : mix(poke, 1.02, z1);
      g.position.x = X0 + i * fw + (back ? mix(-9, 0, x2) : mix(0, -9, x1));
      g.visible = back ? x2 > 0 : x1 < 1;
    });
    const grow = seg(t, .26, .33), pull = seg(t, .49, .55), off = seg(t, .53, .6);
    wall.visible = grow > 0 && off < 1; wall.scale.z = Math.max(.01, grow);
    wall.position.set((X0 + X1) / 2 - off * 9, 0, -.71 + pull * 1.1);
    const dr = seg(t, .545, .63) * 4, hide = t > .79 || dr <= 0, h = TOP, w = X1 - X0;
    edges.forEach(e => e.visible = !hide);
    const k = i => Math.max(.001, clamp(dr - i));
    edges[0].scale.y = h * k(0); edges[0].position.y = h * k(0) / 2;
    edges[1].scale.x = w * k(1); edges[1].position.x = X0 + w * k(1) / 2;
    edges[2].scale.y = h * k(2); edges[2].position.y = h - h * k(2) / 2;
    edges[3].scale.x = w * k(3); edges[3].position.x = X1 - w * k(3) / 2;
    const lit = Math.max(1 - seg(t, .1, .17), seg(t, .83, .89));
    warm.intensity = lit * .75; warm2.intensity = lit * .5; led.color.copy(offCol).lerp(warmCol, lit);
    const end = seg(t, .82, .95), mid = seg(t, .13, .3) - seg(t, .56, .72);
    room.rotation.y = mix(-.42, .5, mid) + mix(0, .02, end) + tilt * .05;
    const asp = W / H, wide = asp > .8, need = Math.max(wide ? 5.05 : 4.2, 3.6 / asp), vis = mix(need, need * (wide ? .9 : .86), end);
    const d = vis / 2 / Math.tan(cam.fov * Math.PI / 360);
    cam.position.set(end * .18, 1.55, d); cam.lookAt(end * .18, 1.55, 0);
    const f = wide ? mix(.645, .62, end) : .56; cam.setViewOffset(W, H, 0, -(f - .5) * H, W, H);
  }
  function draw() {
    const t = progress(); captions(t);
    const goal = px; tilt += (goal - tilt) * (still ? 0 : .08);
    cur = cur < 0 || still ? t : cur + (t - cur) * .16; if (Math.abs(t - cur) < .0003) cur = t;
    pose(cur); gl.render(scene, cam);
    return cur !== t || Math.abs(goal - tilt) > .002;
  }
  let busy = false;
  const loop = () => { busy = on && draw(); if (busy) requestAnimationFrame(loop); };
  const wake = () => { if (!busy && on) { busy = true; requestAnimationFrame(loop); } };
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (w === W && h === H) return; W = w; H = h; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(W, H, false); cam.aspect = W / H; wake(); };
  const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) { busy = false; wake(); } }); io.observe(stage);
  addEventListener('scroll', wake, { passive: true });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; wake(); } }, { passive: true });
  size();
})();
