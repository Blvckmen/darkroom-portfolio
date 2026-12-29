/* Darkroom portfolio template. Copyright (c) 2026 Daniel Obeng, danielobeng.dev. MIT licence. */
/* The developing tray: a sheet of paper under moving liquid. Two small pictures on the graphics card do the work.
   One is the height of the liquid. The other is how far each part of the paper has developed: it creeps up by itself, and quickly where it's rubbed. */
window.makeTray = (renderer, { W = 4.3, H = 3.1 } = {}) => {
  const T = THREE, float = { type: T.HalfFloatType, depthBuffer: false }, pair = (n, f) => [0, 1].map(() => new T.WebGLRenderTarget(n, n, { ...float, format: f }));
  let water = pair(256, T.RGFormat), paper = pair(512, T.RGFormat);
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), flat = new T.Scene(); quad.frustumCulled = false; flat.add(quad);
  const pass = (uniforms, body) => new T.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 at; void main(){ at = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 at; ${body}` });
  const draw = (m, to) => { const was = renderer.getRenderTarget(); quad.material = m; renderer.setRenderTarget(to); renderer.render(flat, cam); renderer.setRenderTarget(was); };

  const ripple = pass({ old: { value: null }, poke: { value: new T.Vector3(-9, 0, 0) }, tilt: { value: 0 }, size: { value: new T.Vector2(W, H) } }, `
    uniform sampler2D old; uniform vec3 poke; uniform float tilt; uniform vec2 size;
    void main(){ vec2 e = vec2(1. / 256., 0.), h = texture2D(old, at).rg;
      float round4 = texture2D(old, at + e.xy).r + texture2D(old, at - e.xy).r + texture2D(old, at + e.yx).r + texture2D(old, at - e.yx).r;
      float n = (round4 * .5 - h.g) * .984; vec2 d = (at - poke.xy) * size; n += poke.z * exp(-dot(d, d) * 34.); n += tilt * (at.x - .5) * .012;
      gl_FragColor = vec4(clamp(n, -1.5, 1.5), h.r, 0., 1.); }`);
  const develop = pass({ old: { value: null }, slow: { value: 0 }, rub: { value: new T.Vector3(-9, 0, 0) }, shape: { value: new T.Vector2(3, 2) }, clear: { value: 0 } }, `
    uniform sampler2D old; uniform float slow, clear; uniform vec3 rub; uniform vec2 shape;
    float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 a = fract(sin(vec4(dot(i, vec2(12.9, 78.2)), dot(i + vec2(1., 0.), vec2(12.9, 78.2)), dot(i + vec2(0., 1.), vec2(12.9, 78.2)), dot(i + 1., vec2(12.9, 78.2)))) * 43758.5); return mix(mix(a.x, a.y, f.x), mix(a.z, a.w, f.x), f.y); }
    void main(){ float d = texture2D(old, at).r * (1. - clear); float cloud = .55 + .9 * n2(at * 3.2 + 4.) * (.6 + .8 * n2(at * 9.)); vec2 q = (at - rub.xy) * shape;
      d += slow * cloud + rub.z * exp(-dot(q, q) * 7.); gl_FragColor = vec4(min(d, 1.4), 0., 0., 1.); }`);

  const blank = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.needsUpdate = true;
  const u = { water: { value: null }, grown: { value: null }, photo: { value: blank }, size: { value: new T.Vector2(W, H) }, shape: { value: new T.Vector2(3, 2) }, drift: { value: new T.Vector3() }, lamp: { value: new T.Color('#ff2a12') }, bright: { value: 1 }, eye: { value: new T.Vector3() }, gone: { value: 0 }, time: { value: 0 } };
  const liquid = new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 at; varying vec3 where; void main(){ at = uv; vec4 w = modelMatrix * vec4(position, 1.); where = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `
    varying vec2 at; varying vec3 where; uniform sampler2D water, grown, photo; uniform vec2 size, shape; uniform vec3 drift, lamp, eye; uniform float bright, gone, time;
    float box(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
    void main(){
      vec2 e = vec2(1. / 256., 0.), slope = vec2(texture2D(water, at + e.xy).r - texture2D(water, at - e.xy).r, texture2D(water, at + e.yx).r - texture2D(water, at - e.yx).r);
      float middle = texture2D(water, at).r, bend = (texture2D(water, at + e.xy).r + texture2D(water, at - e.xy).r + texture2D(water, at + e.yx).r + texture2D(water, at - e.yx).r) - 4. * middle;
      vec2 p = (at - .5) * size, seen = p + slope * .22;                           // the liquid bends what's under it
      float c = cos(drift.z), s = sin(drift.z); vec2 q = mat2(c, -s, s, c) * (seen - drift.xy), half2 = shape * .5; float edge = box(q, half2);
      float wall = min(size.x * .5 - abs(p.x), size.y * .5 - abs(p.y));
      vec3 col = vec3(.60, .57, .55) * mix(.5, 1., smoothstep(0., .5, wall));                       // the enamel
      col *= 1. - .42 * smoothstep(.22, -.05, box(q - vec2(.05, -.07), half2)) ;                    // the paper's shadow on it
      vec2 inner = q / (shape - .16) + .5; float inside = step(max(abs(inner.x - .5), abs(inner.y - .5)), .5);
      vec3 sheet = vec3(.93, .92, .9), pic = texture2D(photo, inner).rgb; float light = dot(pic, vec3(.3, .59, .11)), d = texture2D(grown, q / shape + .5).r;
      float came = smoothstep(light * .62, light * .62 + .38, d);                                      // shadows come up first, highlights last
      vec3 print = mix(sheet, mix(pic * .95, pic, .5), came * inside); float on = smoothstep(.012, -.004, edge) * (1. - gone); col = mix(col, print, on);
      col *= 1. + clamp(-bend * 5., -.35, .8);                                                              // light gathers under the ripples
      col *= vec3(1., .955, .9);
      vec2 far = p * vec2(.5, .62); float pool = exp(-dot(far, far) * .34); vec3 lit = col * lamp * bright * (.22 + .95 * pool);
      vec3 n = normalize(vec3(-slope.x * 2.6, 1., slope.y * 2.6)), v = normalize(eye - where), l = normalize(vec3(-1.1, 5.2, -4.4) - where), h = normalize(v + l);
      float gleam = pow(max(dot(n, h), 0.), 260.) * 1.5 + pow(max(dot(n, h), 0.), 28.) * .1; lit += lamp * bright * gleam + lamp * bright * .035 * pow(1. - max(dot(n, v), 0.), 3.);
      gl_FragColor = vec4(lit, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const mesh = new T.Mesh(new T.PlaneGeometry(W, H).rotateX(-Math.PI / 2), liquid);

  let spare = 0, poke = null, rub = null, progress = 0, rocking = 0, clear = true;
  const swap = (m, two) => { m.uniforms.old.value = two[0].texture; draw(m, two[1]); two.reverse(); };
  return {
    mesh, uniforms: u, W, H, get progress() { return progress; },
    // Put a new sheet in. ratio is width divided by height
    lay(photo, ratio) { const w = Math.min(W - .5, (H - .5) * ratio); u.shape.value.set(w, w / ratio); develop.uniforms.shape.value.copy(u.shape.value); u.photo.value = photo; progress = 0; clear = true; rocking = 1; this.poke(.5, .5, .9); },
    finish() { progress = 1; clear = false; develop.uniforms.slow.value = 2; develop.uniforms.rub.value.z = 0; develop.uniforms.clear.value = 0; swap(develop, paper); },
    poke(x, y, how) { poke = [x, y, how]; },
    // Rub the paper at a point in the tray (0 to 1 each way). How hard depends on how fast the hand moves
    rub(x, y, how) { const c = Math.cos(u.drift.value.z), s = Math.sin(u.drift.value.z), px = (x - .5) * W - u.drift.value.x, py = (y - .5) * H - u.drift.value.y, qx = (c * px + s * py) / u.shape.value.x + .5, qy = (-s * px + c * py) / u.shape.value.y + .5; poke = [x, y, .16 * how]; if (qx > 0 && qx < 1 && qy > 0 && qy < 1) { rub = [qx, qy, how]; } },
    step(dt, t, pace) {
      const k = develop.uniforms; k.clear.value = clear ? 1 : 0; clear = false; k.slow.value = dt * pace; k.rub.value.set(rub ? rub[0] : -9, rub ? rub[1] : 0, rub ? Math.min(.09, rub[2] * .07) : 0); swap(develop, paper); progress = Math.min(1.4, progress + dt * pace * .95 + (rub ? .0035 * rub[2] : 0)); rub = null;
      rocking += ((progress < 1 ? 1 : .18) - rocking) * dt; const w = ripple.uniforms; w.tilt.value = Math.sin(t * 1.9) * rocking; spare += dt; let n = 0;
      while (spare > 1 / 60 && n++ < 3) { spare -= 1 / 60; w.poke.value.set(poke ? poke[0] : -9, poke ? poke[1] : 0, poke ? poke[2] : 0); poke = null; swap(ripple, water); } if (n > 3) spare = 0;
      u.drift.value.set(Math.sin(t * 1.9 - .5) * .035 * rocking, Math.cos(t * 1.1) * .018 * rocking, Math.sin(t * .8) * .012 * rocking); u.water.value = water[0].texture; u.grown.value = paper[0].texture; u.time.value = t;
    },
  };
};
