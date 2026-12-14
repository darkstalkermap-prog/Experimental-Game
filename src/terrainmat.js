// Materials for the ground, one per Q.terrain level: 0 and 1 the light shader (baked vertex colours and the detail texture: see LITE_COLOR), 2 the splat shader.
//   The splat shader lays the ground out from the data the geometry carries (terrain.js): the grass colour (aBase), masks for the trampled
//   earth round castles, the bare top of the hill and the practice sand (aMask.xyz), the forest canopy on the mountains' foot (aMask.w),
//   and the bare mountain above the trees and the snow (aAlt). Roads are worked out here from their lines, so they have ruts and pebbles.
//   Slopes steeper than about 60 degrees turn to rock with strata and cracks. Small detail also bumps the normal, and fades out with distance.
//   The colours it paints with are a palette of uniforms (uPal, set per biome by setBiomeLook: the meadow's are the colours it always had), so every biome
//   shares one program; ponds and ice (the third mask) are glossy.
import * as THREE from 'three';
import { detailTexture, noiseTexture } from './terraintex.js';
import { patchMaterial } from './shaderhook.js';

const cache = [];
const U = {
  uDetail: { value: null }, uNoise: { value: null }, uRoads: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uRoadExt: { value: 1e5 }, uRing: { value: 34 },
  uPal: { value: Array.from({ length: 17 }, () => new THREE.Vector3()) }, uBiomeK: { value: new THREE.Vector2(1, 0) },
};

// The look of the biome being built (biomes.js): the palette the shader paints with and two numbers. Uniforms, so every biome shares one program;
// the meadow's palette is the set of colours the shader always had.
export function setBiomeLook(def) {
  def.pal.forEach((c, i) => U.uPal.value[i].set(c[0], c[1], c[2]));
  U.uBiomeK.value.set(def.stroke, def.wet);
}

// the four roads from the castle gates to the middle (the ring road round the middle is built into the shader)
// (ring: the ring road's radius, or 0 for none: Stonecleft's four roads meet before the gorge, with no ring, roads.js)
export function setRoads(roads, none = false, ring = 34) {   // (none: War Mode's bowl has no roads, not even the ring)
  U.uRing.value = ring > 0 ? ring : -1e5;
  let ext = 34;
  for (let i = 0; i < 4; i++) {
    const r = roads[i];
    if (r) { U.uRoads.value[i].set(r.ax, r.az, r.bx, r.bz); ext = Math.max(ext, Math.abs(r.ax), Math.abs(r.az), Math.abs(r.bx), Math.abs(r.bz)); } else U.uRoads.value[i].set(0, 0, 0, 1);
  }
  U.uRoadExt.value = none ? -1 : ext + 9;   // (a road's edge, its wobble and the wet verge reach about 8 m from the line)
}

const VERT_DECL = `attribute vec3 aBase; attribute vec4 aMask; attribute vec2 aAlt;
varying vec3 vWPos; varying vec3 vWN; varying vec3 vBase; varying vec4 vMask; varying vec2 vAlt;`;
// MACRO_BIAS: the broad layers (the hillsides' tussocks, the mountains' plates and gullies, the canopy's crowns) bump the normal metres deep.
// Read at the mip a pixel would pick, their finest grain still changes from pixel to pixel, and metres of relief over a pixel turned the far
// slopes facing away from the sun into sunlit stripes and stair-steps that crawled as the view moved. Read this many mips softer, only their
// broad shapes are left to light (a bias on the read: no extra read).
const MACRO = '#define MACRO_BIAS 2.0\n';
const FRAG_DECL = `uniform sampler2D uDetail; uniform sampler2D uNoise; uniform vec4 uRoads[4]; uniform float uRoadExt; uniform float uRing;
uniform vec3 uPal[17]; uniform vec2 uBiomeK;   // the biome's palette, and x: how strongly the blade strokes show, y: how wet its ground patches are
#define P_CROWN_GAP uPal[0]
#define P_CROWN_TOP uPal[1]
#define P_EARTH_A uPal[2]
#define P_EARTH_B uPal[3]
#define P_EARTH_PEBBLE uPal[4]
#define P_HILL_A uPal[5]
#define P_HILL_B uPal[6]
#define P_PATCH_A uPal[7]
#define P_PATCH_B uPal[8]
#define P_ROAD_A uPal[9]
#define P_ROAD_B uPal[10]
#define P_ROAD_PEBBLE uPal[11]
#define P_ROCK_A uPal[12]
#define P_ROCK_B uPal[13]
#define P_ROCK_CRACK uPal[14]
#define P_SCREE uPal[15]
#define P_SNOW uPal[16]
varying vec3 vWPos; varying vec3 vWN; varying vec3 vBase; varying vec4 vMask; varying vec2 vAlt;
float gBump = 0.0;
float gWet = 0.0;
// the detail texture read from above (xz), and on slopes also along x and z, weighted by w (the normal's share of each axis, sharpened):
// flat ground reads it once, a slope twice; a weight too small to see skips its read. b is a mip bias: the broad layers that bump the normal
// strongly are read a few mips softer (MACRO_BIAS), so only their broad shapes reach the bump (see MACRO_BIAS)
vec4 triDetail(vec3 P, vec3 w, float s, mat2 r, vec2 o, float b) {
  vec4 c = vec4(0.0);
  if (w.y > 0.02) c += texture2D(uDetail, r * P.xz * s + o, b) * w.y;
  if (w.x > 0.02) c += texture2D(uDetail, r * P.zy * s + o, b) * w.x;
  if (w.z > 0.02) c += texture2D(uDetail, r * P.xy * s + o, b) * w.z;
  return c / max(w.x * step(0.02, w.x) + w.y * step(0.02, w.y) + w.z * step(0.02, w.z), 1e-3);
}`;

const FRAG_COLOR = `
{
  vec2 p = vWPos.xz;
  float y = vWPos.y;
  vec3 N = normalize(vWN);
  float dist = length(vViewPosition);
  float fine = 1.0 - smoothstep(25.0, 170.0, dist);           // small detail fades out with distance
  float strokes = 1.0 - smoothstep(14.0, 70.0, dist);         // the blade tufts repeat every 2.3 m: gone before the repeat can show as a grid
  float midK = 1.0 - smoothstep(60.0, 220.0, dist);           // the coarse layer (8.5 m) carries the texture of the middle distance
  float steep = 1.0 - N.y;
  // The bump is taken from screen derivatives, which see 2x2 pixels at a time: where a texel of the fine layer is smaller than a pixel the bump
  // of that layer turns to blocky, pixel-sized grain (gravel roads read as noise). It is given up as its texels shrink below a pixel.
  float texPx = length(fwidth(p)) * 220.0;                   // texels of the 2.3 m tile (512 texels) per pixel
  float bumpK = 1.0 - smoothstep(1.1, 3.4, texPx);
  float pebK = 1.0 - smoothstep(2.0, 6.0, texPx);              // (the pebbles are about twice as coarse: their relief reaches farther)
  // the ground layers are read from above, and on a slope also from the side (blended by the normal), so a bank is not smeared into streaks
  vec3 tw = pow(abs(N), vec3(4.0)); tw /= tw.x + tw.y + tw.z;
  vec4 n2 = texture2D(uNoise, p * 0.021 + vec2(0.57, 0.29));
  vec4 n3 = texture2D(uNoise, p * 0.083 + vec2(0.31, 0.93));
  float peb = texture2D(uNoise, p * 0.9).a;
  vec4 d1 = triDetail(vWPos, tw, 0.43, mat2(1.0, 0.0, 0.0, 1.0), vec2(0.0), 0.0);
  vec4 d2 = triDetail(vWPos, tw, 0.117, mat2(0.8, -0.6, 0.6, 0.8), vec2(0.37, 0.11), 0.0);

  // grass: the colour baked into the vertices, broken up by tufts of blades near by and by the coarse layer farther out
  float gv = d1.r * (0.55 + d2.r * 0.9) * 1.5;
  float macro = 0.72 + 0.56 * (n2.g * 0.55 + n3.g * 0.45);    // (the same average as the strokes, but it never repeats)
  float far = mix(macro, macro * (0.7 + 0.55 * d2.r), midK);
  // tussocks and hollows a few metres across (the soil channel's clods on a 28 m tile): what gives a hillside 40 to 400 m off its texture
  // and its relief, where the finer layers have averaged out to their mean
  float hillK = smoothstep(20.0, 70.0, dist) * (1.0 - smoothstep(350.0, 700.0, dist));
  vec4 dm = hillK > 0.0 ? texture2D(uDetail, mat2(0.6, -0.8, 0.8, 0.6) * p * 0.035 + vec2(0.71, 0.43), MACRO_BIAS) : vec4(0.5);
  far *= 1.0 + (dm.g - 0.5) * 0.5 * hillK * uBiomeK.x;
  vec3 col = vBase * mix(far, mix(far, 0.42 + 0.7 * gv, strokes), uBiomeK.x);
  float bump = ((d1.r - 0.5) * 0.06 * strokes * bumpK + (d2.r - 0.5) * 0.04 * midK + (dm.g - 0.5) * 0.7 * hillK) * uBiomeK.x;

  // the foot of the mountains: a canopy of round crowns, lit like real tree tops through the bump
  float canopy = vMask.w;
  if (canopy > 0.002) {   // (only on the foot of the mountains: everywhere else the two reads below would be thrown away)
    vec4 c1 = triDetail(vWPos, tw, 0.0278, mat2(1.0, 0.0, 0.0, 1.0), vec2(0.0), MACRO_BIAS * 0.5);
    vec4 c2 = triDetail(vWPos, tw, 0.0091, mat2(0.6, 0.8, -0.8, 0.6), vec2(0.21, 0.67), 0.0);
    float dome = c1.a * (0.5 + c2.a);
    vec3 canopyCol = mix(P_CROWN_GAP, P_CROWN_TOP, smoothstep(0.05, 0.8, dome)) * (0.7 + 0.6 * n2.g);
    col = mix(col, canopyCol, canopy);
    bump = mix(bump, dome * 2.6, canopy);
  }

  // trampled earth round the castles, the bare hill, the practice yard's sand
  float soil = d1.g * (0.6 + d2.g * 0.8);
  float soilC = smoothstep(0.2, 0.8, soil);                  // (the albedo carries the grain where the bump has to let it go: a little more contrast)
  vec3 earth = mix(P_EARTH_A, P_EARTH_B, soilC);
  earth = mix(earth, P_EARTH_PEBBLE, smoothstep(0.55, 0.9, peb) * 0.6 * fine);
  float mc = smoothstep(0.3, 0.7, vMask.x + (n3.r - 0.5) * 0.5);
  col = mix(col, earth, mc);
  float mh = smoothstep(0.25, 0.7, vMask.y + (n3.g - 0.5) * 0.5);
  col = mix(col, mix(P_HILL_A, P_HILL_B, soil), mh);
  float ms = smoothstep(0.3, 0.7, vMask.z + (n3.b - 0.5) * 0.4);
  col = mix(col, mix(P_PATCH_A, P_PATCH_B, soil), ms);
  gWet = ms * uBiomeK.y;
  float soilBump = ((soil - 0.5) * 0.05 * bumpK + (d2.g - 0.5) * 0.09) * fine;   // (the coarse layer's clods keep their relief where the fine grain has to go)
  bump = bump * (1.0 - max(mc, max(mh, ms))) + (mc + mh + ms) * soilBump;   // (bare ground has no blades)

  // the roads: worked out from their lines, with an irregular edge, wheel ruts, a worn strip between them and pebbles
  float rd = 1e5, rs = 0.0;
  if (max(abs(p.x), abs(p.y)) < uRoadExt) {   // (the roads, and the wet verge beside them, all lie inside this square: the mountains skip the lot)
    for (int i = 0; i < 4; i++) {
      vec2 a = uRoads[i].xy, ab = uRoads[i].zw - a;
      float len = max(length(ab), 0.001);
      float t = clamp(dot(p - a, ab) / (len * len), 0.0, 1.0);
      vec2 dv = p - (a + ab * t);
      float dd = length(dv);
      if (dd < rd) { rd = dd; rs = dot(dv, vec2(-ab.y, ab.x)) / len; }
    }
    float rr = length(p) - uRing;
    if (abs(rr) < rd) { rd = abs(rr); rs = rr; }
  }
  float edge = rd + (n3.g - 0.5) * 1.8 + (d1.g - 0.5) * 0.6;
  float road = 1.0 - smoothstep(2.0, 3.5, edge);
  float rut = (1.0 - smoothstep(0.12, 0.42, abs(abs(rs) - 0.85))) * road;
  float worn = (1.0 - smoothstep(0.1, 0.55, abs(rs))) * road;
  vec3 roadCol = mix(P_ROAD_A, P_ROAD_B, soilC);
  roadCol = mix(roadCol, P_ROAD_PEBBLE, smoothstep(0.55, 0.88, peb) * 0.75 * fine);
  roadCol *= 1.0 - 0.45 * rut;
  roadCol = mix(roadCol, roadCol * 1.18 + 0.01, worn * 0.5);
  col = mix(col, roadCol, road * 0.95);
  bump = mix(bump, (peb * 0.05 * pebK - rut * 0.07) * fine + soilBump, road);
  // wetter, darker ground along the road
  col *= 1.0 - 0.22 * (1.0 - smoothstep(3.0, 7.0, rd)) * (1.0 - road);

  // rock: cliffs where it is steeper than about 60 degrees, and bare mountain above the trees; strata run in bands, cracks in plates
  float rockW = max(smoothstep(0.56, 0.74, steep + (n2.g - 0.5) * 0.3), vAlt.x * (0.6 + 0.4 * n2.r)) * (1.0 - 0.92 * canopy);
  if (rockW > 0.003) {   // (flat ground has none: the four reads and the strata are only for cliffs and the bare mountain)
    vec4 n1 = texture2D(uNoise, p * 0.0047 + vec2(0.13, 0.71));
    float wx = N.x * N.x / (N.x * N.x + N.z * N.z + 1e-4);
    float topW = smoothstep(0.35, 0.8, N.y);
    vec4 rS = vec4(0.5), rU = vec4(0.5);
    if (topW < 0.999) rS = mix(texture2D(uDetail, vec2(p.x, y) * 0.23), texture2D(uDetail, vec2(vWPos.z, y) * 0.23), wx);
    if (topW > 0.001) rU = texture2D(uDetail, p * 0.23);
    vec4 rk = mix(rS, rU, topW);
    // the mountain's own scale: plates, gullies and ridges 80 m across, so a far face is not a flat grey (its texels are metres wide: no grain)
    vec4 rL = triDetail(vWPos, tw, 0.012, mat2(0.8, 0.6, -0.6, 0.8), vec2(0.53, 0.19), MACRO_BIAS);
    float farK = smoothstep(30.0, 180.0, dist);
    rk.b = mix(rk.b, rL.b, farK * 0.6);
    float band = smoothstep(-0.6, 0.6, sin(y * 0.41 + n1.r * 11.0 + n2.g * 4.0 + dot(p, vec2(0.03, 0.02))));
    vec3 rockCol = mix(P_ROCK_A, P_ROCK_B, band * (0.5 + 0.5 * n2.b));
    rockCol = mix(rockCol, P_ROCK_CRACK, smoothstep(0.6, 0.95, rk.b) * 0.6);
    rockCol = mix(rockCol, P_ROCK_CRACK, smoothstep(0.55, 0.9, rL.b) * 0.45);
    rockCol *= (0.65 + 0.7 * mix(rk.g, 0.5, farK * 0.7)) * (0.72 + 0.56 * rL.g);
    col = mix(col, rockCol, rockW);
    float rockK = 1.0 - smoothstep(1.5, 4.5, texPx);         // (the rock tile has half the texels per metre of the grass's)
    bump = mix(bump, ((rk.b - 0.5) * 0.5 + (rk.g - 0.5) * 0.3) * (0.4 + 0.6 * fine) * rockK + (rL.b - 0.5) * 3.5 + (rL.g - 0.5) * 2.0, rockW);
  }
  // scree at the foot of the bare slopes
  float scree = smoothstep(0.16, 0.3, steep) * (1.0 - rockW) * vAlt.x;
  col = mix(col, P_SCREE * (0.7 + 0.6 * peb), scree * 0.8);

  // snow on the highest, flattest ground
  float snowW = vAlt.y * smoothstep(0.40, 0.16, steep) * smoothstep(0.3, 0.6, n2.b + vAlt.y * 0.4);
  col = mix(col, P_SNOW, snowW);

  diffuseColor.rgb = col;
  gBump = bump * (1.0 - gWet);   // (water is flat)
}
`;

const FRAG_NORMAL = `
{
  vec3 dpdx = dFdx(-vViewPosition), dpdy = dFdy(-vViewPosition);
  float dhx = dFdx(gBump), dhy = dFdy(gBump);
  vec3 r1 = cross(dpdy, normal), r2 = cross(normal, dpdx);
  float det = dot(dpdx, r1);
  vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
#if NUM_DIR_LIGHTS > 0
  // A slope turned away from the sun gets no relief: there the bump could only tip odd pixels toward the sun, and a far mountainside in its
  // own shade lit up in sunny stripes that crawled as the view moved (the sky's light there is soft and gains nothing from the bump).
  grad *= smoothstep(-0.08, 0.3, dot(normal, directionalLights[0].direction));
#endif
  normal = normalize(abs(det) * normal - grad * 0.8);
}
`;

// The light ground shader of Low and Medium: the baked vertex colour (terrain.js: every layer, the roads and the rock already mixed in) with the
// same detail texture as the splat shader on top. Which of its channels a spot takes is read from the colour itself: green ground gets the
// tufts of blades, brown and grey ground the soil grain, steep ground the cracks of the rock, white ground (snow) only a faint grain. Without it
// the ground of a 2 m vertex grid was a smooth wash of colour (Low) or a smear of streaks (Medium). Low reads the texture once; Medium twice
// (a coarse layer that breaks the tiling and carries the middle distance) and bumps the normal with it.
const LITE_DECL = `uniform sampler2D uDetail; uniform vec2 uBiomeK;
varying vec3 vWPos; varying vec3 vWN; varying vec2 vAlt;
float gBump = 0.0;`;
const LITE_COLOR = `
{
  vec2 p = vWPos.xz;
  vec3 N = normalize(vWN);
  float dist = length(vViewPosition);
  float near = 1.0 - smoothstep(14.0, 80.0, dist);
  vec3 c = vColor;
  float lum = dot(c, vec3(0.3, 0.55, 0.15));
  float green = clamp((c.g - max(c.r, c.b)) / max(lum, 0.03) * 3.0, 0.0, 1.0);   // grass, 0 for earth, sand, rock and snow
  float snow = smoothstep(0.55, 0.75, min(c.r, min(c.g, c.b)));
  float rock = max(smoothstep(0.42, 0.62, 1.0 - N.y) * (1.0 - green), vAlt.x) * (1.0 - snow);   // (the forest floor on the mountains is steep too, but green)
  vec4 d1 = texture2D(uDetail, p * 0.43);
#ifdef LITE_TWO
  vec4 d2 = texture2D(uDetail, mat2(0.8, -0.6, 0.6, 0.8) * p * 0.117 + vec2(0.37, 0.11));
  float midK = 1.0 - smoothstep(60.0, 220.0, dist);
#else
  vec4 d2 = vec4(0.56);
  float midK = 0.0;
#endif
  float gm = mix(1.0, 0.45 + 0.68 * d1.r * (0.55 + d2.r * 0.9) * 1.5, near * uBiomeK.x);
  gm *= mix(1.0, 0.72 + 0.5 * d2.r, midK * (1.0 - near) * uBiomeK.x);
#ifdef LITE_TWO
  // tussocks and hollows a few metres across, for the hillsides of the middle distance (see the splat shader)
  float hillK = smoothstep(20.0, 70.0, dist) * (1.0 - smoothstep(350.0, 700.0, dist));
  vec4 dm = hillK > 0.0 ? texture2D(uDetail, mat2(0.6, -0.8, 0.8, 0.6) * p * 0.035 + vec2(0.71, 0.43), MACRO_BIAS) : vec4(0.5);
  gm *= 1.0 + (dm.g - 0.5) * 0.5 * hillK * uBiomeK.x;
#endif
  float sm = mix(1.0, (0.7 + 0.6 * d1.g) * (0.85 + 0.3 * d2.g), max(near, 0.6 * midK));
  float rm = mix(1.0, (0.75 + 0.5 * d1.g) * (1.0 - 0.22 * smoothstep(0.7, 0.95, d1.b)), max(near, 0.6 * midK));
  float m = mix(mix(sm, gm, green), rm, rock);
  m = mix(m, 1.0 + (d1.g - 0.5) * 0.12 * near, snow);
  diffuseColor.rgb *= c * m;
  float bumpK = 1.0 - smoothstep(0.8, 2.6, length(fwidth(p)) * 220.0);   // (see the splat shader: no pixel-sized grain)
  gBump = (mix(mix(d1.g, d1.r, green), d1.b, rock) - 0.5) * 0.05 * near * bumpK * (1.0 - snow * 0.7);
#ifdef LITE_TWO
  gBump += (dm.g - 0.5) * 0.7 * hillK * green * uBiomeK.x;
  gBump += (d2.g - 0.5) * 0.09 * near * (1.0 - green) * (1.0 - snow);
#endif
#ifdef LITE_TWO
  if (rock > 0.01) {   // the mountain's own scale on bare rock: plates and gullies 80 m across (see the splat shader)
    vec4 rL = texture2D(uDetail, mat2(0.8, 0.6, -0.6, 0.8) * p * 0.012 + vec2(0.53, 0.19), MACRO_BIAS);
    diffuseColor.rgb *= mix(1.0, (0.6 + 0.8 * rL.g) * (1.0 - 0.4 * smoothstep(0.55, 0.9, rL.b)), rock);
    gBump += ((rL.b - 0.5) * 4.5 + (rL.g - 0.5) * 2.5) * rock;
  }
#endif
}
`;
const LITE_NORMAL = FRAG_NORMAL;

export function terrainMaterial(level) {
  if (cache[level]) return cache[level];
  let m;
  if (level < 2) {
    U.uDetail.value = detailTexture();
    m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0 });
    if (level === 1) m.defines = { LITE_TWO: '' };
    patchMaterial(m, 'terrain-lite' + level, (shader) => {
      shader.uniforms.uDetail = U.uDetail; shader.uniforms.uBiomeK = U.uBiomeK;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 aAlt; varying vec3 vWPos; varying vec3 vWN; varying vec2 vAlt;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vWPos = position; vWN = normal; vAlt = aAlt;   // (x: the bare mountain above the trees)');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\n' + MACRO + LITE_DECL)
        .replace('#include <color_fragment>', LITE_COLOR);
      if (level === 1) shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + LITE_NORMAL);
    });
  } else {
    U.uDetail.value = detailTexture();
    U.uNoise.value = noiseTexture();
    m = new THREE.MeshStandardMaterial({ roughness: 0.97, metalness: 0 });
    patchMaterial(m, 'terrain-splat', (shader) => {
      shader.uniforms.uDetail = U.uDetail; shader.uniforms.uNoise = U.uNoise; shader.uniforms.uRoads = U.uRoads; shader.uniforms.uRoadExt = U.uRoadExt; shader.uniforms.uRing = U.uRing; shader.uniforms.uPal = U.uPal; shader.uniforms.uBiomeK = U.uBiomeK;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\n' + VERT_DECL)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vWPos = position; vWN = normal; vBase = aBase; vMask = aMask; vAlt = aAlt;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\n' + MACRO + FRAG_DECL)
        .replace('#include <color_fragment>', FRAG_COLOR)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, 0.1, gWet);   // (ponds and ice shine)')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + FRAG_NORMAL);
    });
  }
  cache[level] = m;
  return m;
}
