export const vertex = /* glsl */ `
precision highp float;
precision highp sampler2D;

uniform sampler2D uPos, uDir;
uniform int uWidth, uRows, uFrom, uTo;
uniform float uMix, uTime, uIntro, uLength, uPull, uScale;
uniform vec3 uPointer, uOffset;
uniform mat3 uRot;

in vec4 seed;
out vec3 vNormal;
out float vHeat, vDepth, vShade;

const float PI = 3.14159265;

// Filings creeping along the field lines of a dipole
void field(out vec4 p, out vec3 d) {
  float shell = floor(seed.x * 6.0);
  float L = 0.75 + shell * 0.42 + (seed.w - 0.5) * 0.05;
  float phi = floor(seed.y * 30.0) / 30.0 * 2.0 * PI + shell * 0.35 + (seed.w - 0.5) * 0.03;
  float th = PI * fract(seed.z + uTime * 0.012);
  float s = sin(th), c = cos(th);
  float r = L * s * s;
  vec2 rad = vec2(cos(phi), sin(phi));
  p = vec4(r * s * rad.x, r * c, r * s * rad.y, smoothstep(0.0, 0.5, s) * 1.05);
  // Derivative of the curve above
  float dr = 3.0 * s * s * c;
  float dy = 2.0 * s * c * c - s * s * s;
  d = normalize(vec3(dr * rad.x, dy, dr * rad.y) + 1e-5);
}

void load(int shape, out vec4 p, out vec3 d) {
  if (shape == 0) { field(p, d); return; }
  ivec2 at = ivec2(gl_InstanceID % uWidth, shape * uRows + gl_InstanceID / uWidth);
  p = texelFetch(uPos, at, 0);
  d = texelFetch(uDir, at, 0).xyz;
  if (shape == 1) {
    p.x = mod(p.x + uTime * 0.05 + 8.5, 17.0) - 8.5;
    p.y += sin(uTime * 0.25 + p.x * 0.7) * 0.12;
  }
  if (shape == 3) {
    vec2 cell = floor(p.xz * 5.806 + 9.0);
    p.y += 0.09 * sin(cell.x * 0.45 + uTime * 0.9) * cos(cell.y * 0.4 - uTime * 0.6);
  }
}

float pulse(float x, float width) { return exp(-x * x / (width * width)); }

// Each form carries a signal of its own: where the work is happening
float signal(int shape, vec3 p) {
  if (shape == 2) return step(-0.1, p.y) * pulse(fract(p.y * 0.35 + uTime * 0.14) - 0.5, 0.13) * 0.7;
  if (shape == 3) return smoothstep(-0.35, 0.75, p.y) * 0.8;
  if (shape == 4) return pulse(p.x + 2.6 - mod(uTime * 0.75, 5.6), 0.2);
  if (shape == 5) return pulse(length(p.xy) - 2.1 + mod(uTime * 0.5, 2.6), 0.16) * 0.9;
  if (shape == 6) return pulse(p.y - 1.9 * sin(uTime * 0.6), 0.1);
  if (shape == 7) return pulse(p.x + p.y * 0.4 + 3.0 - mod(uTime * 0.8, 9.0), 0.25) * 0.7;
  return 0.0;
}

void main() {
  vec4 a, b;
  vec3 da, db;
  load(uFrom, a, da);
  load(uTo, b, db);
  if (dot(da, db) < 0.0) db = -db;

  // Filings leave one after another, and swing on the way
  float t = clamp(uMix * 1.7 - seed.x * 0.7, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  float fly = 4.0 * t * (1.0 - t);
  vec3 p = mix(a.xyz, b.xyz, t);
  float swing = fly * (0.9 + seed.y * 0.9);
  float cs = cos(swing), sn = sin(swing);
  p.xz = mat2(cs, sn, -sn, cs) * p.xz;
  vec3 gust = vec3(sin(p.y * 1.7 + seed.w * 6.3), cos(p.x * 1.4 + seed.z * 6.3), sin(p.x * 1.9 + seed.y * 6.3));
  p += gust * fly * 0.42;
  vec3 dir = normalize(mix(da, db, t) + (b.xyz - a.xyz) * fly * 0.6 + 1e-4);
  float size = mix(a.w, b.w, t);
  float heat = mix(signal(uFrom, a.xyz), signal(uTo, b.xyz), t) + fly * 0.75 * seed.z;

  // First load: everything is swept in from outside the frame
  float in1 = clamp(uIntro * 1.6 - seed.w * 0.6, 0.0, 1.0);
  in1 = 1.0 - pow(1.0 - in1, 4.0);
  p = mix(p * (2.5 + seed.y * 2.5) + gust * 1.5, p, in1);
  heat += (1.0 - in1) * 0.9;
  dir = normalize(mix(gust, dir, in1) + 1e-4);

  p = uRot * p * uScale + uOffset;
  dir = uRot * dir;

  // The pointer is a magnet: filings turn to its field and lift towards it
  vec3 away = p - uPointer;
  float near = exp(-dot(away.xy, away.xy) / 0.42) * uPull;
  vec3 lines = normalize(vec3(away.xy, 0.35 - length(away.xy) * 0.5) + 1e-4);
  if (dot(lines, dir) < 0.0) lines = -lines;
  dir = normalize(mix(dir, lines, min(1.0, near * 1.4)));
  p.z += near * 0.55;
  p.xy -= away.xy * near * 0.22;
  heat += near * 0.55 * (0.4 + seed.y);

  // Stand the needle along its direction
  vec3 up = abs(dir.z) < 0.95 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
  vec3 side = normalize(cross(up, dir));
  vec3 front = cross(dir, side);
  mat3 basis = mat3(side, dir, front);
  float roll = seed.w * 6.283;
  mat3 spin = mat3(cos(roll), 0.0, -sin(roll), 0.0, 1.0, 0.0, sin(roll), 0.0, cos(roll));
  float len = uLength * size * (0.65 + seed.y * 0.7) * mix(1.0, uScale, 0.6);
  vec3 local = spin * (position * vec3(0.13, 1.0, 0.13)) * len;
  vNormal = basis * spin * normalize(normal / vec3(0.13, 1.0, 0.13));

  vec4 view = viewMatrix * vec4(p + basis * local, 1.0);
  vHeat = heat;
  vDepth = -view.z;
  vShade = 0.7 + seed.z * 0.45;
  gl_Position = projectionMatrix * view;
}
`

export const fragment = /* glsl */ `
precision highp float;

uniform float uLight, uCamera;
in vec3 vNormal;
in float vHeat, vDepth, vShade;
out vec4 color;

// Colours steel takes as it heats up: straw, purple, blue
vec3 temper(float t) {
  vec3 straw = vec3(1.0, 0.72, 0.36);
  vec3 purple = vec3(0.74, 0.36, 0.78);
  vec3 blue = vec3(0.24, 0.5, 1.0);
  return t < 0.5 ? mix(straw, purple, t * 2.0) : mix(purple, blue, t * 2.0 - 1.0);
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
  // A dark studio with one soft box above, a strip at the side and a faint floor
  float box = smoothstep(0.25, 0.85, dot(r, normalize(vec3(-0.35, 0.85, 0.45))));
  float strip = smoothstep(0.82, 0.97, dot(r, normalize(vec3(0.9, 0.05, 0.35))));
  float under = smoothstep(0.2, 1.0, -r.y) * 0.1;
  float env = 0.05 + box * 0.95 + strip * 0.75 + under;

  float heat = clamp(vHeat, 0.0, 1.0);
  vec3 steel = vec3(0.86, 0.89, 0.94);
  vec3 tint = mix(steel, temper(heat) * 1.35, smoothstep(0.08, 0.45, heat));
  vec3 c = tint * (env + heat * 0.28) * vShade;

  // Falls off into the dark behind
  float fog = 1.0 - smoothstep(uCamera - 1.2, uCamera + 3.6, vDepth) * 0.85;
  c *= fog * uLight;
  c = c / (1.0 + c * 0.25);
  color = vec4(pow(c, vec3(0.4545)), 1.0);
}
`
