/* =====================================================================
   STORY > THE BIG PICTURE: THE NIGHT SKY OPENING. Every life is a star.    
   One long camera flight, driven by scrolling. The screens (words in OUR_STORY.introSky):
     star:     a single star, a hen
     galaxies: the camera pulls back until that star is lost in a galaxy, one of six, one per kind of animal
     pain:     it dives back in; the colours of the pain levels spread from star to star, the worst ones flare; the other galaxies fade
     levels:   the same view: its right side goes dark, and pointer lines, as on a scientific drawing, pick one star of each level and show how it glows over time: a ribbon each, from steady to rare, violent bursts
     people:   the drawing goes, and the camera pulls back from that same galaxy, now joined by the other animals; the people's galaxy comes into view next to it
     weigh:    a balance made of light comes down from above, one galaxy in each pan, never quite settled; below, the fabric of space-time bends under their weight
   Everything keeps moving: the stars turn and twinkle. Light is kept low while things move (see 'calm light'). Nothing here is data, only pictures.
   Drawn with WebGL2, without any library. window.drawIntroSky returns null when the browser cannot draw it, and the page goes straight to the article.
   ===================================================================== */
(function () {
  'use strict';
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const clamp01 = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k, mix3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
  const LVN = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'];
  const F = 2.4, Z0 = -4.6;   // lens, and how far away the four stars, the last two galaxies and the balance are

  /* the six galaxies, same order as OUR_STORY.introSpecies: place, size, tilt (two angles), number of arms (0 = a soft cloud, -1 = a ring), how tightly wound */
  const GAL = [
    { c: [0, 0, 0], r: 3, t: [0, 0], arms: 2, w: 2.5 },             // chickens
    { c: [-4.6, 1.3, 2.6], r: 1.3, t: [0.7, 0.5], arms: -1, w: 0 },   // pigs
    { c: [5.5, 0.7, 0.6], r: 1.4, t: [0.4, -0.7], arms: 0, w: 0 },  // cows
    { c: [-6.6, 0.4, -4.4], r: 3, t: [-0.3, 0.55], arms: 2, w: 1.5 },   // fish
    { c: [7.6, 0.9, -6.2], r: 3.6, t: [0.35, 0.5], arms: 4, w: 2.1 },     // shrimp
    { c: [0.6, 0.9, -9.5], r: 3.4, t: [0.75, -0.3], arms: 3, w: 3 }          // insects
  ];
  const HR = 0.56, HT = 2.5 * Math.log(1 + 6 * HR) + Math.PI, home = (a) => [Math.cos(HT + a) * HR * 3, 0, Math.sin(HT + a) * HR * 3];   // where our star sits: on an arm of the first galaxy. The world is centred on it, and the galaxy turns.

  /* ---------- the drawing programs that run on the graphics card ---------- */
  const COMMON = `#version 300 es
  precision highp float; precision highp int;
  uniform float uS, uT, uAsp, uPx, uMax, uCalm;
  const float F = ${F.toFixed(2)}, TAU = 6.2831853;
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
  vec4 lens(vec3 p) { return vec4(p.x * F / uAsp, p.y * F, 0., -p.z); }`;

  const VS = COMMON + `
  layout(location = 0) in vec4 aR;   // four random numbers
  layout(location = 1) in vec4 aQ;   // pain level (4 = none), kind of animal, two more random numbers
  uniform int uMode;                 // 0 the animals, 1 the people, 2 the sky far behind, 3 our star
  uniform float uM[5], uTurn, uPull, uWave, uAz, uWake, uGain;
  uniform vec3 uTo, uRight, uUp, uDir; uniform float uDist, uShift;   // the camera
  uniform vec4 uGc[6]; uniform vec4 uGt[6];                           // galaxies: place and size; tilts, arms, winding
  uniform vec3 uPain[5], uKind[6];
  uniform vec4 uView, uPose;                                          // the animals' galaxy seen by the camera: place and size; turn, two leans, slant. uPull: how far the camera has pulled back from it
  uniform vec4 uEA, uEP; uniform vec2 uRoll; uniform float uIncl;     // the last two galaxies: place and size; how they lean; 
  uniform vec4 uStar; uniform float uStarA;                           // our star: place and size on screen
  out vec3 vC; flat out float vKind;                                  // kind of light: 0 star, 1 flare with spikes, 2 mist, 3 our star

  float bell(float a, float b) { return (a + b - 1.); }
  void put(vec3 p, float s, vec3 c, float lo) {
    if (p.z > -.002) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; vC = vec3(0.); return; }
    float px = s * uPx / -p.z; gl_Position = lens(p); gl_PointSize = clamp(px, lo, uMax); vC = c * min(1., px * px / (lo * lo) + .12);
  }
  /* a star of a spiral galaxy, flat on the ground, radius 1 */
  vec3 spiral(float arm, float arms, float wind, float q, float turn, bool core, out float rad) {
    float j = bell(aR.z, aR.w), k = bell(aQ.z, aQ.w);
    if (core) { rad = .3 * pow(q, 1.4); float a = aR.z * TAU + turn, h = (aR.w * 2. - 1.); return vec3(cos(a) * sqrt(1. - h * h), h * .62, sin(a) * sqrt(1. - h * h)) * rad; }
    rad = .07 + .95 * pow(q, .72); float a = arm * TAU / arms + wind * log(1. + 6. * rad) + sign(j) * pow(abs(j), 1.7) * (1.45 - .6 * q) + turn;
    return vec3(cos(a) * rad, k * abs(k) * .09 * (1.1 - .6 * q), sin(a) * rad);
  }

  void main() {
    float t = uT, r = aR.x; vKind = 0.;
    if (uMode == 3) { vKind = 3.; gl_Position = lens(uStar.xyz); gl_PointSize = min(uStar.w, uMax); vC = vec3(1., .84, .58) * uStarA; return; }
    if (uMode == 2) {
      vec2 q = vec2(fract(aR.x + uAz * .1) * 2. - 1., aR.y * 2. - 1.) * 1.08; float tw = .55 + .45 * sin(t * (.4 + aR.w * 1.4) + aR.z * 60.);
      gl_Position = vec4(q, 0., 1.); if (aQ.w < .045) { vKind = 2.; gl_PointSize = (.008 + .02 * aQ.z) * uPx; vC = mix(vec3(.5, .62, 1.), vec3(1., .7, .55), aR.w) * .085; return; }   // other galaxies, too far to see their stars
      float b = pow(aR.z, 7.); gl_PointSize = clamp((.0014 + .0045 * b) * uPx, 1.2, uMax); vC = mix(vec3(.62, .75, 1.), vec3(1., .85, .66), aR.w) * (.1 + .7 * b) * tw; return;
    }
    float giant = pow(aQ.w, 14.), lum = .3 + .5 * aR.y + 2.2 * giant, tw = 1. + .35 * sin(t * (.6 + 1.8 * aR.y) + aR.w * 50.) * uCalm;

    if (uMode == 1) {   /* the people: a cool, tightly wound galaxy */
      float rad, w = smoothstep(0., .7, uM[3]); vec3 g = spiral(floor(aQ.w * 2.), 2., 3.1, r, t * -.13 * uCalm, aQ.z < .22, rad);
      g.xy = rot(uRoll.y) * g.xy; g.yz = rot(-uIncl) * g.yz; vec3 p = uView.xyz + uEP.xyz - uEA.xyz + g * uEP.w; w *= smoothstep(.1, .5, uPull);
      vec3 c = mix(vec3(1., .95, .88), mix(vec3(.42, .66, 1.), vec3(.7, .9, 1.), aR.z), smoothstep(.05, .5, rad)) * lum * tw * w * .62;
      put(p, .012 * (.8 + 1.1 * giant) * (.6 + .4 * uEP.w), c, 1.5); return;
    }
    int pl = int(aQ.x + .5), kd = int(aQ.y + .5); vec3 pain = uPain[pl], kind = uKind[kd]; float l = float(min(pl, 3));

    /* ---- screens 1 to 3: a star of one of the six galaxies ---- */
    bool guest = kd > 0 && uPull > .2; int gk = guest ? 0 : kd;   // as the camera pulls back, the stars of the other animals join this galaxy
    vec4 G = uGc[gk], T = uGt[gk]; float rad; vec3 g; float turn = uTurn;
    bool core = aQ.z < (T.z < .5 && T.z > -.5 ? .5 : .17);
    if (T.z < -.5 && !core) { float a = aR.z * TAU + turn; rad = .78 + .2 * bell(r, aR.w) * (.6 + .4 * sin(a * 3.)); g = vec3(cos(a) * rad, .06 * bell(aQ.z, aQ.w), sin(a) * rad); }
    else if (T.z < .5 && !core) { rad = pow(r, .8); float a = aR.z * TAU + turn, h = aR.w * 2. - 1.; g = vec3(cos(a) * sqrt(1. - h * h), h * .55, sin(a) * sqrt(1. - h * h) * .7) * rad; }
    else g = spiral(floor(aR.y * 97.) - floor(floor(aR.y * 97.) / max(T.z, 1.)) * max(T.z, 1.), max(T.z, 1.), T.w, r, turn, core, rad);
    if (guest) g.xz += vec2(bell(fract(aR.y * 311.), fract(aR.z * 173.)), bell(fract(aR.w * 419.), fract(aQ.z * 233.))) * (core ? .06 : .24);   // they sit more loosely, as a soft veil around the arms
    vec3 e = g; e.xz = rot(uPose.x) * e.xz; e.xy = rot(uPose.y) * e.xy; e.yz = rot(-uPose.z) * e.yz; e *= uView.w; e.y -= uPose.w * e.z; e += uView.xyz;
    g.yz = rot(T.x) * g.yz; g.xy = rot(T.y) * g.xy; vec3 pw = G.xyz + g * G.w, d = pw - uTo;
    vec3 pc = vec3(dot(uRight, d), dot(uUp, d), dot(uDir, d) - uDist); pc.y += uShift * -pc.z;
    vec3 cs = mix(vec3(1., .86, .66), kind, smoothstep(.02, .42, rad)) * mix(1.25, .85, rad);
    float dh = length(pw) + .5 * bell(aR.y, aQ.z), hit = smoothstep(uWave, uWave - .5, dh) * step(.001, uWave), edge = exp(-pow((dh - uWave) * 3., 2.)) * step(.001, uWave);
    float beat = pl == 3 ? pow(max(0., sin(t * (.55 + .5 * aR.y) + aR.w * 40.)), 18.) * uCalm : 0.;   // the worst pain flares up, now and then
    vec3 cp = pl == 4 ? cs * .4 : pain * (pl == 3 ? 1.5 + 9. * beat : 1.25);
    cs = mix(cs, cp, hit) + edge * vec3(1., .8, .75) * .45; cs *= lum * tw * uWake * uGain;
    float sz = .0085 * (.8 + 1.2 * giant) * (gk == 0 ? 1. : 1.5); bool rare = pl == 3 && aQ.w > .95, flare = pl == 3 && aQ.w > .82 && hit > .5; float fl = 1. - smoothstep(.1, .6, uPull);
    if (flare) { sz *= 1. + (2. + 11. * beat) * fl; cs *= mix(1., .45 + .5 * beat, fl); }

    /* ---- screens 5 and 6: the same galaxy from further away, all the colours of pain mixed ---- */
    vec3 ce = (pl == 4 ? vec3(1., .84, .62) * .9 : mix(vec3(1., .86, .7), pain * (pl == 0 ? 1.25 : pl == 3 ? 2.6 : pl == 1 ? 1.15 : 1.6), smoothstep(.02, .16, rad))) * mix(.8, .7, rad) * lum * tw * mix(.68, .45, uM[4]);
    float se = .012 * (.8 + 1.1 * giant) * (.6 + .4 * uEA.w); if (pl == 2) se *= 1.35; if (pl == 3) se *= rare ? 6. + 5. * beat : 1.7; if (rare) ce *= .55;   // the rare, worst ones are few, and stand out
    float on = kd == 0 ? 1. : guest ? smoothstep(.2, .95, uPull) : (1. - smoothstep(1.3, 1.85, uS)) * (1. - smoothstep(.05, .2, uPull));
    vec3 p = gk == 0 ? e : pc, c = mix(cs, ce, uPull) * on; float s = gk == 0 ? mix(sz * uView.w / G.w, se, uPull) : sz;
    if (aQ.w < .011 && pl != 4) { vKind = 2.; put(p, gk == 0 ? mix(.55 * uView.w / 3., .34 * uEA.w, uPull) : .55 * G.w / 3., c * .036 * smoothstep(.45, .95, uM[0]), 1.); return; }   // a few points are mist instead of stars
    vKind = (rare && uPull > .5) || (flare && (rare || fl > .02)) ? 1. : 0.;
    put(p, s, c, uMode == 0 && uS > 2.2 ? 1.35 : 1.5);
  }`;
  const FS = `#version 300 es
  precision highp float; in vec3 vC; flat in float vKind; uniform float uT; out vec4 o;
  void main() {
    vec2 q = gl_PointCoord * 2. - 1.; float d = dot(q, q); if (d > 1.) discard; float r = sqrt(d), a, f = 1. - r; vec3 c = vC;
    if (vKind < .5) a = exp(-d * 2.8) * (1. - d);
    else if (vKind > 1.5 && vKind < 2.5) a = f * f * (1. + r);
    else {
      vec2 k = abs(q); float s = (exp(-k.x * 38.) * exp(-k.y * 3.6) + exp(-k.y * 38.) * exp(-k.x * 3.6)) * f; a = exp(-d * 90.) * 1.6 + .02 / (r + .025) * f * f + s * .75;
      if (vKind > 2.5) { vec2 z = abs(vec2(q.x + q.y, q.x - q.y)) * .7071; a += (exp(-z.x * 60.) * exp(-z.y * 9.) + exp(-z.y * 60.) * exp(-z.x * 9.)) * .3 * f; for (int i = 0; i < 2; i++) { float w = fract(uT * .11 + float(i) * .5); a += exp(-pow((r - w * .92) * 60., 2.)) * .11 * (1. - w) * smoothstep(0., .15, w); } c = mix(vC, vec3(1.) * dot(vC, vec3(.4)), exp(-d * 60.)); }
    }
    o = vec4(c * a, 1.);
  }`;

  /* the four levels of pain over time. sig: how strong the pain is at a moment, from steady (annoying) to short, rare bursts (excruciating). The star in the galaxy glows with it, and the ribbon carries the same signal to the right */
  const SIG = COMMON + `
  uniform vec4 uRow[4]; uniform vec3 uPain[5]; const float PACE = .3;   // uRow: a ribbon's left end, right end, height on screen, size. PACE: how fast the signal travels along it
  float crest(float x) { return pow(.5 + .5 * sin(x), 7.); }
  float sig(int l, float t) {
    if (l == 0) return .1 * sin(t * .5) + .05 * sin(t * 1.1 + 1.);
    if (l == 1) return .3 * sin(t * .85) + .1 * sin(t * 1.9 + 2.);
    if (l == 2) return .5 * sin(t * 1.5) + .28 * sin(t * 2.9 + 1.) + .08 * sin(t * 4.6);
    return 1.75 * crest(t * 2.35) * (.8 + .2 * sin(t * .83)) - .25;
  }
  float power(int l, float s) { return l == 0 ? .4 + s * .4 : l == 1 ? .58 + s * .6 : l == 2 ? .75 + s * .85 : .4 + 1.9 * smoothstep(-.25, 1.3, s); }`;   // how bright that is
  const VL = SIG + `
  uniform vec4 uSun[4]; out vec2 vQ; flat out vec3 vC;
  void main() { int k = gl_VertexID, l = gl_InstanceID; vec2 q = vec2(k == 1 || k == 3 || k == 4 ? 1. : -1., k == 2 || k == 4 || k == 5 ? 1. : -1.); vec4 S = uSun[l]; vQ = q; vC = uPain[l] * power(l, sig(l, uT * uCalm)) * step(.0001, S.w); gl_Position = lens(vec3(S.xy + q * S.w, S.z)); }`;
  const FL = `#version 300 es
  precision highp float; in vec2 vQ; flat in vec3 vC; out vec4 o;
  void main() { float d = length(vQ); if (d > 1.) discard; float f = 1. - d; vec2 k = abs(vQ); float s = (exp(-k.x * 30.) * exp(-k.y * 4.) + exp(-k.y * 30.) * exp(-k.x * 4.)) * f; o = vec4((vC * (.05 / (d + .04) * f * f + s * .8) + vec3(1., .95, .9) * dot(vC, vec3(.5)) * exp(-d * d * 260.) * 1.6) * 1.5, 1.); }`;
  /* a ribbon: a fine cloth with threads and small lights running along them */
  const VR = SIG + `
  uniform vec4 uGrow; out vec3 vC; out vec2 vQ; out float vL; flat out float vN; out float vF;
  vec3 rib(int l, float x, float v, float t) { vec4 b = uRow[l]; float s = sig(l, t - (x - b.x) / PACE - v * (l == 3 ? .2 : .42)); return vec3(x, b.z + (s + v * .34) * b.w, ${Z0.toFixed(2)} + v * .3); }
  void main() {
    int q = gl_VertexID / 6, k = gl_VertexID % 6, i = q % 260, j = q / 260, l = gl_InstanceID; if (k == 1 || k == 3 || k == 4) i++; if (k == 2 || k == 4 || k == 5) j++;
    vec4 b = uRow[l]; float u = float(i) / 260., v = float(j) / 4. - 1., t = uT * uCalm, x = mix(b.x, b.y, u); vec3 p = rib(l, x, v, t), a = rib(l, x + .015, v, t) - p, c = rib(l, x, v + .04, t) - p, n = normalize(cross(a, c)); if (n.y < 0.) n = -n;
    float s = sig(l, t - (x - b.x) / PACE - v * (l == 3 ? .2 : .42)); vL = power(l, s) * (.55 + .7 * pow(max(0., dot(n, normalize(vec3(-.35, .8, .5)))), 5.));
    vF = smoothstep(0., .05, u) * smoothstep(1., .72, u) * smoothstep(0., .18, uGrow[l] * 1.2 - u); vC = uPain[l]; vQ = vec2(x, v); vN = float(l); gl_Position = lens(p);
  }`;
  const FR = `#version 300 es
  precision highp float; in vec3 vC; in vec2 vQ; in float vL; flat in float vN; in float vF; uniform float uT, uCalm; out vec4 o;
  void main() {
    float k = (vQ.y * .5 + .5) * 9., id = floor(k), f = abs(fract(k) - .5), w = max(fwidth(k), .04), line = smoothstep(w * 1.2, w * .15, f) * min(1., .9 / (w * 2.));
    float h = fract(sin(id * 12.99 + vN * 78.2) * 43758.5), run = pow(.5 + .5 * sin(vQ.x * 7. - uT * uCalm * 2.1 + h * 40.), 20.);
    o = vec4(vC * vF * vL * (.4 + line * (.75 + 1.3 * run)), 1.);
  }`;

  /* the balance: thin lines of light, drawn from distances. Everything is measured in the same units as the galaxies */
  const FB = `#version 300 es
  precision highp float; in vec2 v; uniform vec2 uHalf, uL, uR; uniform vec4 uPv, uPan; uniform float uA, uT; out vec4 o;   // uL, uR: the two ends of the beam. uPv: pivot, foot, scale. uPan: how low the pans hang, their radius, their flatness, size of a pixel
  float seg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
  float ell(vec2 p, vec2 r) { float a = length(p / r), b = length(p / (r * r)); return a * (a - 1.) / max(b, 1e-4); }
  float ln(float d, float w) { d = abs(d); float x = uPan.w; return smoothstep(w + x, w - x * .4, d) * min(1., (w + x * .3) / x) + .1 * exp(-d * 26. / uPv.w); }
  vec3 pan(vec2 p, vec2 e, vec3 tint) {
    vec2 c = e - vec2(0., uPan.x), r = vec2(uPan.y, uPan.y * uPan.z), q = p - c; float k = uPv.w, s = 0.;
    s += .5 * (ln(seg(p, e, c - vec2(r.x, 0.)), .003 * k) + ln(seg(p, e, c + vec2(r.x, 0.)), .003 * k)) + .32 * ln(seg(p, e, c + vec2(r.x * .18, -r.y * .98)), .003 * k);   // the threads
    float rim = ell(q, r); s += ln(rim, .005 * k) * mix(.35, .9, smoothstep(r.y, -r.y, q.y));   // a thin ring around the galaxy: the pan is made of light
    return tint * (s * .75 + .05 * smoothstep(0., -.4 * r.y, rim)) + vec3(.8) * s * .16;
  }
  void main() {
    vec2 p = (v * 2. - 1.) * uHalf, P = uPv.xy; float k = uPv.w, L = length(uR - uL) * .5; vec2 dir = normalize(uR - uL), q = p - P; float x = dot(q, dir), y = dot(q, vec2(-dir.y, dir.x)), n = clamp(x / L, -1., 1.);
    vec3 gold = vec3(1., .84, .62), warm = vec3(1., .62, .36), cool = vec3(.42, .7, 1.), c = vec3(0.);
    float beam = length(vec2(max(0., abs(x) - L), y - .1 * k * (1. - n * n))); c += mix(mix(gold, warm, max(0., -n)), cool, max(0., n)) * ln(beam, mix(.017, .007, abs(n)) * k);
    float hy = p.y - P.y - .1 * k, sx = abs(p.x - P.x) / (.03 * k + max(0., hy) * .16); c += gold * step(0., hy) * (exp(-sx * sx * 2.2) * .2 + exp(-abs(p.x - P.x) * 90.) * .24) * smoothstep(0., .12, hy);   // it hangs from a shaft of light, nothing holds it up from below
    float j = length(p - P - vec2(0., .1 * k)); c += gold * (ln(j - .045 * k, .006 * k) + smoothstep(.02 * k, 0., j) + ln(length(p - uL) - .018 * k, .004 * k) + ln(length(p - uR) - .018 * k, .004 * k));
    c += pan(p, uL, warm) + pan(p, uR, cool); o = vec4(c * uA * .8, 1.);
  }`;

  /* the fabric under the last two galaxies: threads that bend where something heavy rests */
  const NG = 130;
  const VF = COMMON + `
  uniform vec4 uCA, uCP;             // where something heavy rests: place (x, z), weight, size
  float well(vec2 q, vec4 c) { vec2 d = (q - c.xy) / (c.w * .85); return -c.z / (1. + 1.3 * dot(d, d)); }
  float sag(vec2 q) { return well(q, uCA) + well(q, uCP); }
  uniform vec3 uMid; uniform float uIncl, uWide; out vec2 vQ; out float vH;
  void main() {
    int q = gl_VertexID / 6, k = gl_VertexID % 6, i = q % ${NG}, j = q / ${NG}; if (k == 1 || k == 3 || k == 4) i++; if (k == 2 || k == 4 || k == 5) j++;
    vQ = (vec2(float(i), float(j)) / ${NG / 2}. - 1.) * uWide; vH = sag(vQ);
    vec3 p = vec3(vQ.x, vH + .012 * sin(vQ.x * 3. + uT * .8) * uCalm + .012 * sin(vQ.y * 2.6 - uT * .7) * uCalm, vQ.y); p.yz = rot(-uIncl) * p.yz; gl_Position = lens(p + uMid);
  }`;
  const FF = `#version 300 es
  precision highp float; in vec2 vQ; in float vH; uniform float uA, uT, uWide, uStep; uniform vec4 uCA, uCP; out vec4 o;
  float ln(float x) { float w = max(fwidth(x), .02), f = abs(fract(x) - .5); return smoothstep(w * 1.15, w * .1, f) * min(1., .7 / (w * 2.)); }
  void main() {
    vec2 g = vQ / uStep; float d = length(vQ) / uWide, a = exp(-dot(vQ - uCA.xy, vQ - uCA.xy) / (uCA.w * uCA.w * 1.9)), b = exp(-dot(vQ - uCP.xy, vQ - uCP.xy) / (uCP.w * uCP.w * 1.9));
    vec3 c = vec3(.26, .32, .5) * .8 + vec3(1., .62, .3) * a + vec3(.35, .62, 1.) * b;
    vec2 id = floor(g); float rx = pow(.5 + .5 * sin(vQ.y * 1.6 + uT * .5 + id.x * 2.4), 30.), ry = pow(.5 + .5 * sin(vQ.x * 1.6 - uT * .45 + id.y * 1.7), 30.);
    float l = ln(g.x) * (.42 + 1.3 * rx) + ln(g.y) * (.42 + 1.3 * ry);
    o = vec4(c * (l * .95 + .035 * (a + b)) * smoothstep(1., .35, d) * smoothstep(2.3, .7, abs(vQ.y)) * uA, 1.);
  }`;

  /* screen 4: the right side of the picture goes dark, to leave room for the drawing */
  const FD = `#version 300 es
  precision highp float; in vec2 v; uniform vec3 uDark; out vec4 o; void main() { o = vec4(vec3(1. - .93 * uDark.z * smoothstep(uDark.x, uDark.y, v.x)), 1.); }`;
  const VQ = `#version 300 es
  out vec2 v; void main() { v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(v * 2. - 1., 0., 1.); }`;
  const FT = `#version 300 es
  precision highp float; in vec2 v; uniform sampler2D uTex, uOld; uniform float uKeep; out vec4 o;
  void main() { o = vec4(max(texture(uTex, v).rgb, texture(uOld, v).rgb * uKeep - .0015), 1.); }`;   // short trails: what was just there fades instead of vanishing
  const FBL = `#version 300 es
  precision highp float; in vec2 v; uniform sampler2D uTex; uniform vec2 uD; out vec4 o;
  void main() { vec3 c = texture(uTex, v).rgb * .2270270; c += (texture(uTex, v + uD * 1.3846).rgb + texture(uTex, v - uD * 1.3846).rgb) * .3162162; c += (texture(uTex, v + uD * 3.2308).rgb + texture(uTex, v - uD * 3.2308).rgb) * .0702703; o = vec4(c, 1.); }`;
  const FC = `#version 300 es
  precision highp float; in vec2 v; uniform sampler2D uTex, uB1, uB2; uniform vec3 uSky; uniform vec2 uGlow; uniform float uAsp, uGrain, uBloom; out vec4 o;
  float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uGrain) * 43758.5453); }
  void main() {
    vec2 q = (v - uGlow) * vec2(uAsp, 1.); vec3 bg = vec3(.010, .013, .025) + uSky * exp(-dot(q, q) * 2.6);
    float sum = 0.; for (int i = 0; i < 24; i++) sum += dot(textureLod(uB2, (vec2(float(i % 6), float(i / 6)) + .5) / vec2(6., 4.), 0.).rgb, vec3(.3, .5, .2));
    float dim = min(1., .13 / (sum / 24. + 1e-4));   // calm light: when the whole picture gets bright, it is turned down as a whole, like an eye closing a little
    vec3 sharp = texture(uTex, v).rgb;
    vec3 c = (sharp + (texture(uB1, v).rgb * .42 + texture(uB2, v).rgb * .5) * uBloom) * mix(1., dim, .85);
    c = 1. - exp(-c * 1.3); c = bg + c * (1. - bg);
    c *= 1. - .42 * smoothstep(.55, 1.25, length((v - .5) * vec2(1.25, 1.)) * 1.45); c += (h(gl_FragCoord.xy) - .5) / 110.;
    o = vec4(c, 1.);
  }`;

  function program(gl, vs, fs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k.replace('[0]', '')] = gl.getUniformLocation(p, k); }
    return { p, u };
  }

  /* ---------- the opening ---------- */
  window.drawIntroSky = function (h) {
    const O = window.OUR_STORY, IN = O.introSky, N = IN.length;
    const canvas = h('canvas', { class: 'os-canvas', 'aria-hidden': 'true' });
    let gl = null; try { gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
    if (!gl) return null;

    /* ---- words, buttons and labels ---- */
    const words = (t, k0) => t.split(' ').map((w, k) => h('span', { class: 'w', style: '--d:' + (k + (k0 || 0)) }, w + ' '));
    const texts = IN.map((t) => h('div', { class: 'os-line' + (t.brand ? ' brand' : '') }, t.brand ? h('div', { class: 'os-brand' }, 'PAIN', h('i', {}, '.compare')) : null, h('h2', {}, ...words(t.text)), h('p', {}, ...words(t.sub, t.text.split(' ').length + 3))));
    const bandLab = LVN.map((n, k) => h('span', { class: 'os-band', style: '--c: var(--pi' + (k + 1) + ')' }, h('b', {}, n)));
    /* the pointer lines of screen 4: a ring around a star, a line with one bend, the star enlarged at its end */
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), ptr = LVN.map((n, k) => ['path', 'circle'].map((x) => { const e = document.createElementNS(NS, x); e.style.stroke = 'var(--pi' + (k + 1) + ')'; svg.append(e); return e; })); svg.setAttribute('class', 'os-ptr');
    const grpLab = [h('span', { class: 'os-grp' }, h('b', {}, 'Farmed animals'), 'measured in SADs'), h('span', { class: 'os-grp' }, h('b', {}, 'People'), 'measured in DALYs')];
    const galLab = O.introSpecies.map((x) => h('span', { class: 'os-gal', style: '--c:' + x.color }, x.label));
    const auto = h('button', { type: 'button', class: 'os-ctl', 'aria-pressed': 'false' }, 'Auto-play'), skip = h('button', { type: 'button', class: 'os-ctl' }, 'Skip intro');
    const cue = h('button', { type: 'button', class: 'os-cue' }, h('span', {}, 'Scroll to start'), h('i', {}));
    const rail = h('div', { class: 'os-rail', role: 'group', 'aria-label': 'Introduction screens' }, ...IN.map((t, i) => h('button', { type: 'button', 'aria-label': 'Screen ' + (i + 1) + ': ' + t.text, onclick: () => goTo(i) })));
    const notes = IN.map((t) => h('span', { class: 'os-illus' + (t.note ? ' src' : '') }, t.note || 'Illustration, not data'));
    const stage = h('div', { class: 'os-stage os-dark os-sky' }, canvas, h('div', { class: 'os-overlay', 'aria-hidden': 'true' }, svg, ...bandLab, ...grpLab, ...galLab), h('div', { class: 'os-scrim' }),
      h('div', { class: 'os-ctls' }, auto, skip), rail, h('div', { class: 'os-lines' }, ...texts), cue, ...notes);
    const el = h('section', { class: 'os-hero', 'aria-label': 'Introduction', style: 'height:' + (N * 190 + 100) + 'vh' }, stage);

    /* ---- the stars ---- */
    const small = Math.min(innerWidth, innerHeight) < 600, NA = small ? 20000 : 52000, NH = small ? 8000 : 18000, ND = small ? 500 : 1300;
    let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const R = new Float32Array(NA * 4).map(rnd), Q = new Float32Array(NA * 4);
    const SHARE = [0.44, 0.49, 0.54, 0.7, 0.9, 1], LEVEL = [0.48, 0.73, 0.84, 0.862, 1];   // how the kinds and the levels are mixed in the picture (looks only, not data)
    for (let i = 0; i < NA; i++) { const a = rnd(), b = rnd(); Q[i * 4] = LEVEL.findIndex((x) => a <= x); Q[i * 4 + 1] = SHARE.findIndex((x) => b <= x); Q[i * 4 + 2] = rnd(); Q[i * 4 + 3] = rnd(); }

    let G = null, PAL = null;
    const hex = (c) => { c = c.trim(); if (c[0] !== '#') return [1, 1, 1]; const a = parseInt(c.slice(1), 16); return [(a >> 16) & 255, (a >> 8) & 255, a & 255].map((x) => Math.pow(x / 255, 1.8)); };
    const palette = () => { const st = getComputedStyle(stage); PAL = { pain: [1, 2, 3, 4].map((k) => hex(st.getPropertyValue('--pi' + k) || '#939238')).concat([[0.8, 0.8, 0.85]]).flat(), kind: O.introSpecies.map((x) => hex(x.color)).flat() }; };   // the colours of the levels come from css (.os-dark)
    function setup() {
      G = { main: program(gl, VS, FS), suns: program(gl, VL, FL), rib: program(gl, VR, FR), bal: program(gl, VQ, FB), dark: program(gl, VQ, FD), fab: program(gl, VF, FF), trail: program(gl, VQ, FT), blur: program(gl, VQ, FBL), comp: program(gl, VQ, FC) };
      G.pts = gl.createVertexArray(); gl.bindVertexArray(G.pts); [R, Q].forEach((a, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0); });
      G.none = gl.createVertexArray(); G.float = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); G.max = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]; G.w = 0;
    }

    /* ---- size of the picture, and a lighter picture on slower machines ---- */
    let W = 0, H = 0, quality = 1, share = 1, tbar = 52;
    const resize = () => {
      const tb = document.getElementById('topbar'); tbar = tb ? tb.offsetHeight : 52; stage.style.setProperty('--tb', tbar + 'px'); W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
      const d = Math.min(small ? 2 : 1.75, devicePixelRatio || 1) * quality, w = Math.max(2, Math.round(W * d)), k = Math.max(2, Math.round(H * d)); if (w === G.w && k === G.h) return;
      canvas.width = w; canvas.height = k; G.w = w; G.h = k; (G.fb || []).forEach((b) => { gl.deleteTexture(b.t); gl.deleteFramebuffer(b.f); });
      const make = (a, b) => {
        a = Math.max(2, Math.round(a)); b = Math.max(2, Math.round(b)); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([x, v]) => gl.texParameteri(gl.TEXTURE_2D, x, v));
        if (G.float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, a, b, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, a, b, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w: a, h: b };
      };
      G.fb = [make(w, k), make(w, k), make(w, k), make(w / 3, k / 3), make(w / 3, k / 3), make(w / 9, k / 9), make(w / 9, k / 9)]; G.flip = 0;
      if (G.float && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { G.float = false; G.w = 0; resize(); }
    };

    let p = 0, target = 0, last = 0, running = false, visible = false, autoOn = false, autoS = null, active = -1, T = 0, slow = 0, seen = 0, dead = false, dive1 = 0, ann = 0, spin = 0, started = false, marks = null, seat = 0, first = true, speed = 0, wake = 0;
    const span = () => el.offsetHeight - stage.clientHeight;
    /* pace: the scroll is cut in N equal parts, one per screen. In the middle of each part (STILL of it) nothing changes, so there is time to look and read; the rest is the move to the next screen */
    const STILL = 0.56, raw = () => { const sp = span(); return sp <= 0 ? 0 : N * Math.max(0, Math.min(1, (tbar - el.getBoundingClientRect().top) / sp)); };
    const progress = () => { const x = Math.max(0, Math.min(N - 1, raw() - 0.5)), i = Math.floor(x), f = Math.max(0, Math.min(1, (x - i - STILL / 2) / (1 - STILL))); return (i + f) / (N - 1); };
    /* the air of each screen: a faint glow behind the stars */
    const SKY = [[0.03, 0.035, 0.07], [0.03, 0.04, 0.08], [0.07, 0.025, 0.045], [0.04, 0.022, 0.07], [0.035, 0.04, 0.08], [0.04, 0.045, 0.075]];
    /* the camera at screens 1, 2 and 3: what it looks at, how far, how high, from which side */

    function draw(dt) {
      const s = p * (N - 1), red = reduced(), calm = red ? 0 : 1, t = T, asp = W / H, wide = asp >= 1, K = Math.max(0.5, Math.min(1, asp * 0.68)), hw = -Z0 * asp / F;
      /* the drawing, the pull-out and the balance run on the clock, not on the scroll: each starts when the scroll is half way between two screens */
      const PULL = 2.6, run = (x, to2, sec) => red ? to2 : x + Math.max(-dt / sec, Math.min(dt / sec, to2 - x)); if (first) { dive1 = s > 3.5 ? 1 : 0; ann = s > 2.5 && s < 3.5 ? 1 : 0; seat = ss(4.25, 4.95, s); first = false; }
      const draw4 = s > 2.5 && s < 3.5 && dive1 <= 0;
      ann = run(ann, draw4 ? 1 : 0, draw4 ? 2.6 : 0.6); dive1 = run(dive1, s > 3.5 && ann < 0.3 ? 1 : s > 3.5 ? dive1 : 0, PULL); seat = run(seat, dive1 >= 1 ? ss(4.25, 4.95, s) : 0, 0.7);
      spin = dive1 > 0 ? spin + dt * calm * 0.1 * dive1 : 0; if (dive1 >= 1 && spin > Math.PI) spin -= 2 * Math.PI;
      const M = [ss(0.05, 0.95, s), 0, dive1, 1, seat];
      /* the camera; the third view turns along with the galaxy, so that it always finds the same place */
      const turn = 1 + 0.45 * Math.sin(t * 0.1) * calm, HOME = home(turn), mid = [-HOME[0], 0, -HOME[2]], sw = 0.13 * Math.sin(t * 0.17) * calm, az2 = 1.75 - turn + sw;   // the galaxy swings slowly, it never makes a full turn: the camera would have to follow it all the way round
      const CAM = [{ to: [0, 0, 0], d: 0.03, el: 0.5, az: -0.5 + sw }, { to: [mid[0], 0, mid[2] - 1.9], d: 13.4, el: 0.5, az: 0.1 + sw }, { to: mid.map((x) => x * 1.58), d: 3.1, el: 0.36, az: az2 }];
      const e1 = ss(0.02, 0.98, s), e2 = ss(1.12, 1.98, s), a = s < 1.05 ? CAM[0] : CAM[1], b = s < 1.05 ? CAM[1] : CAM[2], e = s < 1.05 ? e1 : e2, far = 1 / Math.min(1, asp * 0.72);
      const D = Math.exp(lerp(Math.log(a.d * (a === CAM[1] ? far : 1)), Math.log(b.d * (b === CAM[1] ? far : 1)), e)), to = mix3(a.to, b.to, s < 1.05 ? Math.min(1, D / (b.d * far)) : e);
      const elv = lerp(a.el, b.el, e) + 0.05 * Math.sin(t * 0.13) * calm, az = lerp(a.az, b.az, e), dir = [Math.cos(elv) * Math.sin(az), Math.sin(elv), Math.cos(elv) * Math.cos(az)], right = [Math.cos(az), 0, -Math.sin(az)], up = [-Math.sin(elv) * Math.sin(az), Math.cos(elv), -Math.sin(elv) * Math.cos(az)], shift = 0.34 / F;
      const dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], see = (w) => { const d = w.map((x, i) => x - to[i]), z = dot(dir, d) - D; return [dot(right, d), dot(up, d) - shift * z, z]; };
      const persp = (q) => ({ x: W / 2 * (1 + q[0] * F / asp / -q[2]), y: H / 2 * (1 - q[1] * F / -q[2]) });


      /* fit, rise: in a low window everything is smaller and higher, to leave room for the words */
      const hh = -Z0 / F, fit = wide ? Math.max(0.6, Math.min(1, (H - 60) / 580)) : 1, rise = (y) => 1.55 - (1.55 - y) * fit, gx = Math.min(1.75 * fit, hw * 0.53), gy = rise(wide ? 0.52 : 0.62), sy = rise(wide ? 0.66 : 0.78), sk = Math.min(1, hw / 3.2);
      /* screen 4: the names and the ribbons, one above the other on the dark side */
      const low4 = wide && H < 640 ? 0.32 : 0, SY = (wide ? [1.25, 0.93, 0.52, -0.1] : [1.1, 0.8, 0.44, -0.04]).map((y) => (wide ? rise(y) - low4 : y)), LX = hw * (wide ? 0.13 : 0.14), RX = wide ? LX + Math.max(0.7 * sk, 150 / (H / 2) * hh) : LX, rows = SY.map((y, l) => [RX, hw * (wide ? 0.97 : 1.05), y, (wide ? fit : 0.5) * [0.14, 0.17, 0.23, 0.265][l]]), RING = [0.075, 0.085, 0.1, 0.12].map((x) => x * (wide ? sk * fit : 0.75));
      const ease = (x) => x * x * x * (x * (6 * x - 15) + 10), kz = ease(dive1);
      /* the last two galaxies: each on its side of the screen, then each in a pan of the balance, which tips slowly from one side to the other */
      const inc = lerp(1.0, 0.44, M[4]), kb = Math.max(0.45, Math.min(1, gx / 1.75)), tip = (0.075 * Math.sin(t * 0.42) + 0.025 * Math.sin(t * 0.23 + 1)) * calm, pivot = [0, rise(wide ? 1.28 : 1.2)], Lb = gx, eL = [-Lb * Math.cos(tip), pivot[1] - Lb * Math.sin(tip)], eR = [Lb * Math.cos(tip), pivot[1] + Lb * Math.sin(tip)], low = 0.84 * kb, rp = Math.min(0.78 * kb, gx * 0.86);
      const gs = lerp(0.94 * K * fit, rp * 0.8, M[4]), EA = mix3([-gx, gy, Z0], [eL[0], eL[1] - low + 0.05 * kb, Z0], M[4]), EP = mix3([gx, gy, Z0], [eR[0], eR[1] - low + 0.05 * kb, Z0], M[4]), roll = [lerp(0.42, 0, M[4]), lerp(-0.5, 0, M[4])];

      /* the pull-back from screen 4 to 5: one and the same galaxy, first as the camera sees it on screen 4, then further away on the left. Only the camera moves, no star changes place in it */
      const c3 = see(mid), near = c3.map((x) => x * gs / 3), vz = -Math.exp(lerp(Math.log(Math.max(0.05, -near[2])), Math.log(-Z0), kz)), at = [0, 1].map((i) => lerp(near[i] / -near[2], EA[i] / -Z0, kz) * -vz), pose = [-az + spin * kz, lerp(0, roll[0], kz), lerp(elv, inc, kz), lerp(shift, 0, kz)];
      /* the stars the lines point at: chosen on screen (x, y from -1 to 1), then tied to the galaxy, so that they turn and drift with it */
      if (!marks || ann <= 0) marks = (wide ? [[-0.27, 0.42], [-0.13, 0.27], [-0.2, 0.02], [-0.42, -0.24]] : [[-0.5, 0.3], [-0.3, 0.19], [-0.42, 0.03], [-0.62, -0.12]]).map(([x, y]) => { const z = -3, a = x * asp * -z / F, b = (y + low4 * 0.4) * -z / F + shift * z, w = to.map((o, i) => o + right[i] * a + up[i] * b + dir[i] * (z + D) - mid[i]); return [Math.atan2(w[2], w[0]) - turn, Math.hypot(w[0], w[2]), w[1]]; });
      const from = marks.map(([a, r, y]) => { const q = see([mid[0] + Math.cos(a + turn) * r, y, mid[2] + Math.sin(a + turn) * r]); return [q[0] * Z0 / q[2], q[1] * Z0 / q[2], Z0]; }), part = (l, a, b) => ss(l * 0.16 + a, l * 0.16 + b, ann);
      const suns = from.map((c, l) => [...c, RING[l] * (1.4 + 0.5 * l) * part(l, 0, 0.12)]);

      const hen = see([0, 0, 0]);   // our star, on the first screen only: it melts into its galaxy as the camera pulls back
      const px = G.h / 2 * F, breathe = 1 + 0.07 * Math.sin(t * 1.5) * calm, size = 330, i0 = Math.min(N - 2, Math.floor(s)), k0 = ss(0.1, 0.9, s - i0), hs = size * Math.exp(-1.6 * s) * breathe * (G.h / H) * (wide ? 1 : 0.8) * Math.min(1, H / 700 + 0.1);

      const [f0, ta, tc, f1, f2, f3, f4] = G.fb, old = G.flip ? ta : tc, now = G.flip ? tc : ta; G.flip = 1 - G.flip;
      gl.bindFramebuffer(gl.FRAMEBUFFER, f0.f); gl.viewport(0, 0, G.w, G.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      const base = (P) => { const u = P.u; gl.useProgram(P.p); gl.uniform1f(u.uAsp, asp); gl.uniform1f(u.uPx, px); gl.uniform1f(u.uMax, Math.min(G.max, 420)); gl.uniform1f(u.uS, s); gl.uniform1f(u.uT, t); gl.uniform1f(u.uCalm, calm); return u; };
      if (M[4] > 0.02) {   // the fabric of space-time, just under the pans: the lower a pan hangs, the deeper the fabric bends
        const u = base(G.fab), fl = pivot[1] - low - 0.3 * kb, dip = (e) => (0.5 * kb + (pivot[1] - e[1]) * 1.1) * M[4]; gl.bindVertexArray(G.none); gl.uniform4f(u.uCA, eL[0], 0, dip(eL), rp * 0.95); gl.uniform4f(u.uCP, eR[0], 0, dip(eR), rp * 0.95);
        gl.uniform3f(u.uMid, 0, fl, Z0); gl.uniform1f(u.uIncl, 0.4); gl.uniform1f(u.uWide, wide ? 4.4 : 2.2); gl.uniform1f(u.uStep, wide ? 0.2 : 0.13); gl.uniform1f(u.uA, 0.8 * ss(0.05, 0.9, M[4])); gl.drawArrays(gl.TRIANGLES, 0, NG * NG * 6);
      }
      if (M[4] > 0.2) { const u = base(G.bal); gl.bindVertexArray(G.none); gl.uniform2f(u.uHalf, hw, hh); gl.uniform2f(u.uL, ...eL); gl.uniform2f(u.uR, ...eR); gl.uniform4f(u.uPv, ...pivot, rise(wide ? -0.66 : -0.3), kb); gl.uniform4f(u.uPan, low, rp, Math.sin(inc) * 0.62, 2 * hh / G.h); gl.uniform1f(u.uA, ss(0.25, 0.95, M[4])); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      const u = base(G.main); gl.bindVertexArray(G.pts); gl.uniform1fv(u.uM, M); gl.uniform1f(u.uWave, 11 * Math.pow(ss(1.35, 2.15, s), 1.6)); gl.uniform1f(u.uAz, az); gl.uniform1f(u.uGain, 0.45 + 0.55 * ss(0.35, 0.7, s) + 1.3 * ss(0.6, 0.95, s) * (1 - ss(1.1, 1.7, s))); gl.uniform1f(u.uWake, lerp(0.1, 1, ss(0.03, 0.3, s)) * wake);
      gl.uniform3f(u.uTo, ...to); gl.uniform3f(u.uRight, ...right); gl.uniform3f(u.uUp, ...up); gl.uniform3f(u.uDir, ...dir); gl.uniform1f(u.uDist, D); gl.uniform1f(u.uShift, shift);
      gl.uniform4fv(u.uGc, GAL.flatMap((g) => [...g.c.map((x, i) => x - HOME[i]), g.r])); gl.uniform4fv(u.uGt, GAL.flatMap((g) => [...g.t, g.arms, g.w])); gl.uniform3fv(u.uPain, PAL.pain); gl.uniform3fv(u.uKind, PAL.kind);
      gl.uniform4f(u.uEA, ...EA, gs); gl.uniform4f(u.uEP, ...EP, gs); gl.uniform2f(u.uRoll, ...roll); gl.uniform1f(u.uIncl, inc); gl.uniform1f(u.uTurn, turn); gl.uniform1f(u.uPull, kz); gl.uniform4f(u.uView, ...at, vz, gs); gl.uniform4f(u.uPose, ...pose); gl.uniform4f(u.uStar, ...hen, hs); gl.uniform1f(u.uStarA, wake * (hen[2] < -0.001 ? 1 : 0) * (1 - ss(0.3, 0.75, s)));
      const pass = (m, n) => { gl.uniform1i(u.uMode, m); gl.drawArrays(gl.POINTS, 0, Math.round(n)); };
      pass(2, ND); pass(0, NA * share); if (kz > 0.1) pass(1, NH * share); if (s < 0.8) pass(3, 1);
      if (ann > 0) {
        gl.bindVertexArray(G.none); gl.useProgram(G.dark.p); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.uniform3f(G.dark.u.uDark, wide ? 0.4 : 0.34, wide ? 0.64 : 0.62, ss(0, 0.22, ann)); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.blendFunc(gl.ONE, gl.ONE);
        let u4 = base(G.suns); gl.uniform4fv(u4.uSun, suns.flat()); gl.uniform3fv(u4.uPain, PAL.pain); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, 4);
        u4 = base(G.rib); gl.uniform4fv(u4.uRow, rows.flat()); gl.uniform4f(u4.uGrow, ...rows.map((x, l) => part(l, 0.28, 0.52))); gl.uniform3fv(u4.uPain, PAL.pain); gl.drawArraysInstanced(gl.TRIANGLES, 0, 260 * 8 * 6, 4);
      }

      /* a very short trail when the scroll is slow, none when it is fast; then a small and a wide glow, lower while things move, then everything together */
      gl.disable(gl.BLEND); gl.bindVertexArray(G.none);
      const use = (P, list) => { gl.useProgram(P.p); list.forEach(([x, n], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform1i(P.u[n], i); }); }, tri = (b2) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b2 ? b2.f : null); gl.viewport(0, 0, b2 ? b2.w : G.w, b2 ? b2.h : G.h); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      use(G.trail, [[f0, 'uTex'], [old, 'uOld']]); gl.uniform1f(G.trail.u.uKeep, red ? 0 : Math.pow(lerp(0.6, 0.02, Math.min(1, speed * 5)), Math.max(dt, 0.001) * 60)); tri(now);
      const blur = (x, y, dx, dy) => { use(G.blur, [[x, 'uTex']]); gl.uniform2f(G.blur.u.uD, dx / y.w, dy / y.h); tri(y); };
      blur(now, f2, 1, 0); blur(f2, f1, 0, 1); blur(f1, f4, 1, 0); blur(f4, f3, 0, 1); blur(f3, f4, 2, 0); blur(f4, f3, 0, 2);
      use(G.comp, [[now, 'uTex'], [f1, 'uB1'], [f3, 'uB2']]); const C = G.comp.u; gl.uniform3f(C.uSky, ...mix3(SKY[i0], SKY[i0 + 1], k0)); gl.uniform2f(C.uGlow, 0.5, 0.64); gl.uniform1f(C.uAsp, asp); gl.uniform1f(C.uBloom, 1 - 0.65 * Math.max(Math.min(1, speed * 1.5), ...[M[2], M[3], M[4]].map((x) => 4 * x * (1 - x) * 0.8))); gl.uniform1f(C.uGrain, red ? 0 : (t * 7) % 10); tri(null);

      /* labels and words */
      const set = (n, o, q2, dy) => { n.style.opacity = o.toFixed(3); if (o > 0.004) { n.style.left = q2.x + 'px'; n.style.top = (q2.y + (dy || 0)) + 'px'; } };
      const gA = ss(0.78, 0.98, s) * (1 - ss(1.12, 1.4, s)); GAL.forEach((g, i) => { const v = see(g.c.map((x, j) => x - HOME[j])), q2 = persp(v); if (q2.x > -20 && q2.x < W + 20) q2.x = Math.max(34, Math.min(W - 34, q2.x)); set(galLab[i], v[2] < -0.1 ? gA : 0, q2, Math.min(150, g.r * 0.62 * F * H / 2 / Math.max(0.5, -v[2]) + 8)); });
      from.forEach((c, l) => { const A = persp(c), B = persp([LX - 0.07, SY[l], Z0]), rr = Math.max(8, RING[l] / hh * H / 2), k = part(l, 0.04, 0.3), dy = B.y - A.y, xm = Math.min(B.x - 12, A.x + Math.abs(dy) * 0.8 + rr), d1 = Math.hypot(xm - A.x, dy) || 1, x0 = A.x + (xm - A.x) / d1 * rr, y0 = A.y + dy / d1 * rr, len = d1 - rr + Math.max(0, B.x - xm);
        const [path, ring] = ptr[l]; path.setAttribute('d', `M${x0.toFixed(1)} ${y0.toFixed(1)}L${xm.toFixed(1)} ${B.y.toFixed(1)}L${B.x.toFixed(1)} ${B.y.toFixed(1)}`); path.style.strokeDasharray = `${(len * k).toFixed(1)} 9999`; path.style.opacity = k > 0 ? 0.85 : 0; ring.setAttribute('cx', A.x.toFixed(1)); ring.setAttribute('cy', A.y.toFixed(1)); ring.setAttribute('r', (rr * part(l, 0, 0.12)).toFixed(1));
        set(bandLab[l], part(l, 0.24, 0.42), persp([LX, SY[l] + (wide ? 0 : 0.19), Z0])); });
      svg.style.opacity = ss(0, 0.08, ann).toFixed(3);
      const drop = lerp(1.02 * 0.94 * K * fit, rp * 0.4 + 0.62 * kb, M[4]);   // the names sit under the galaxies, then under the pans
      [EA, EP].forEach((c, i) => { const q2 = persp([c[0], c[1] - drop, c[2]]); set(grpLab[i], ss(0.9, 1, M[2]), q2, 0); });
      const act = Math.max(0, Math.min(N - 1, Math.round(s))); if (act !== active) { active = act; [texts, notes].forEach((L) => L.forEach((e3, i) => e3.classList.toggle('on', i === act))); [...rail.children].forEach((b2, i) => b2.classList.toggle('on', i === act)); }
      cue.style.opacity = String(1 - ss(0, 0.03, p)); cue.style.pointerEvents = p < 0.03 ? 'auto' : 'none';
    }
    function frame(ts) {
      if (!visible || dead || !document.body.contains(el) || el.closest('[hidden]')) { running = false; return; }
      const gap = ts - (last || ts), dt = Math.min(50, gap) / 1000; last = ts; T += dt; wake = Math.min(1, wake + dt / 1.8);
      if (!started) { started = true; if (O.introAuto && !window.introPlayed && !reduced() && raw() < 0.1) setAuto(true); window.introPlayed = true; }   // plays by itself, once, when the page opens at the top
      if (autoOn) {   // Auto-play runs on the clock: a screen lasts T0 seconds (a bit more than half of it standing still), plus its 'hold' (extra seconds, set in the content file)
        const T0 = 9; if (autoS == null) autoS = raw();
        autoS = Math.min(N, autoS + dt / (T0 + (IN[Math.min(N - 1, Math.floor(autoS))].hold || 0)));
        window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - tbar + span() * autoS / N); if (autoS >= N) setAuto(false);
      }
      /* the picture follows the scroll softly, and never faster than about one screen every two and a half seconds, unless the reader jumps far ahead */
      target = progress(); const was = p, left = target - p, most = Math.max(0.42, Math.abs(left) * (N - 1) * 0.9) * dt / (N - 1), step = left * Math.min(1, dt / 0.3); p += Math.max(-most, Math.min(most, step)); speed = lerp(speed, dt ? Math.abs(p - was) * (N - 1) / dt : 0, 0.2);
      if (W && H) draw(dt); else resize();
      /* a machine that cannot keep up gets a slightly smaller picture first, then fewer stars */
      if (gap > 0 && gap < 400) { seen++; if (gap > 27) slow++; if (seen >= 50) { if (slow > 30) { if (quality > 0.6) { quality -= 0.2; resize(); } else if (share > 0.45) share -= 0.2; } seen = slow = 0; } }
      requestAnimationFrame(frame);
    }
    const start = () => { visible = true; if (running || dead) return; running = true; last = 0; palette(); resize(); requestAnimationFrame(frame); };
    const setAuto = (on) => { autoOn = on; autoS = null; auto.setAttribute('aria-pressed', String(on)); auto.textContent = on ? 'Pause' : 'Auto-play'; };
    const goTo = (i) => { setAuto(false); const top = window.scrollY + el.getBoundingClientRect().top - tbar + span() * (i === 0 ? 0 : i + 0.5) / N + (i === 0 ? 2 : 0); window.scrollTo({ top, behavior: reduced() ? 'auto' : 'smooth' }); };
    auto.onclick = () => setAuto(!autoOn); cue.onclick = () => goTo(1);
    skip.onclick = () => { setAuto(false); const r = el.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.bottom - tbar, behavior: reduced() ? 'auto' : 'smooth' }); };

    try { setup(); } catch (e) { console.warn('Night sky intro not available:', e.message); return null; }
    const ears = [], on = (t, ev, f, o) => { t.addEventListener(ev, f, o); ears.push(() => t.removeEventListener(ev, f, o)); };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((ev) => on(window, ev, (e) => { if (autoOn && !(e.target && e.target.closest && e.target.closest('.os-ctls, .os-rail'))) setAuto(false); }, { passive: true }));
    on(window, 'resize', () => { if (running) resize(); });
    on(canvas, 'webglcontextlost', (e) => { e.preventDefault(); visible = false; }); on(canvas, 'webglcontextrestored', () => { if (dead) return; setup(); start(); });
    const io = new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting) start(); else visible = false; }); io.observe(el);
    return { el, stop() { dead = true; ears.forEach((f) => f()); io.disconnect(); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
  };
})();
