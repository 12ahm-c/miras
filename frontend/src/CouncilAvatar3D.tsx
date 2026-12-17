import { useEffect, useRef, useState } from "react";
import { currentLanguage } from "./i18n";

type Mood = "waiting" | "speaking" | "objecting" | "considering" | "convinced" | "unconvinced" | "finished";
type Props = { characterKey: string; name: string; mood: Mood; speaking?: boolean; speechStep?: number; compact?: boolean };

type Part = { center: [number, number, number]; radii: [number, number, number]; color: [number, number, number]; rotZ?: number; feature?: number; cap?: boolean };
const skinTones: [number, number, number][] = [[.70,.40,.28],[.48,.27,.19],[.82,.57,.40],[.59,.36,.27],[.76,.50,.37],[.40,.24,.19]];
const hairTones: [number, number, number][] = [[.10,.14,.19],[.16,.12,.11],[.20,.15,.12],[.11,.17,.20],[.20,.11,.12],[.09,.11,.13]];
const backdrops = ["#102b35", "#282437", "#30271d", "#1b2b35", "#302329", "#202d24"];
const faceProfiles: Record<string, { skin: number; hair: number; backdrop: number; style: number; form: number }> = {
  president: { skin: 1, hair: 0, backdrop: 0, style: 0, form: 0 },
  treasurer: { skin: 4, hair: 1, backdrop: 4, style: 1, form: 1 },
  event_lead: { skin: 2, hair: 3, backdrop: 2, style: 2, form: 2 },
  training_coordinator: { skin: 0, hair: 4, backdrop: 1, style: 0, form: 3 },
  volunteer_lead: { skin: 5, hair: 2, backdrop: 5, style: 1, form: 4 },
  membership_lead: { skin: 3, hair: 5, backdrop: 3, style: 2, form: 5 },
  member_rep: { skin: 2, hair: 0, backdrop: 4, style: 1, form: 6 },
};
const faceForms = [
  { width: .66, height: .91, eyeGap: .24, eyeSize: .12, noseWidth: .105 },
  { width: .71, height: .86, eyeGap: .27, eyeSize: .13, noseWidth: .12 },
  { width: .63, height: .94, eyeGap: .22, eyeSize: .11, noseWidth: .095 },
  { width: .69, height: .89, eyeGap: .25, eyeSize: .12, noseWidth: .11 },
  { width: .73, height: .84, eyeGap: .26, eyeSize: .135, noseWidth: .12 },
  { width: .65, height: .92, eyeGap: .23, eyeSize: .115, noseWidth: .10 },
  { width: .70, height: .88, eyeGap: .28, eyeSize: .125, noseWidth: .115 },
];

function hash(value: string) { let h = 2166136261; for (const char of value) h = Math.imul(h ^ char.charCodeAt(0), 16777619); return h >>> 0; }
function mesh(parts: Part[], segments = 18, rings = 13) {
  const data: number[] = [];
  for (const part of parts) {
    const points: Array<Array<[number, number, number, number, number, number] | null>> = [];
    for (let r = 0; r <= rings; r++) {
      const row: Array<[number, number, number, number, number, number] | null> = [];
      const v = r / rings;
      for (let s = 0; s <= segments; s++) {
        const u = s / segments;
        const phi = v * Math.PI;
        const theta = u * Math.PI * 2;
        let nx = Math.sin(phi) * Math.cos(theta), ny = Math.cos(phi), nz = Math.sin(phi) * Math.sin(theta);
        if (part.cap && ny < .25) { row.push(null); continue; }
        const c = Math.cos(part.rotZ ?? 0), q = Math.sin(part.rotZ ?? 0);
        const x = part.center[0] + (nx * part.radii[0] * c - ny * part.radii[1] * q);
        const y = part.center[1] + (nx * part.radii[0] * q + ny * part.radii[1] * c);
        const z = part.center[2] + nz * part.radii[2];
        const normalLen = Math.hypot(nx / part.radii[0], ny / part.radii[1], nz / part.radii[2]) || 1;
        row.push([x, y, z, nx / part.radii[0] / normalLen, ny / part.radii[1] / normalLen, nz / part.radii[2] / normalLen]);
      }
      points.push(row);
    }
    const emit = (p: number[], feature = part.feature ?? 0) => data.push(...p, ...part.color, feature);
    for (let r = 0; r < rings; r++) for (let s = 0; s < segments; s++) {
      const a = points[r][s], b = points[r][s + 1], c = points[r + 1][s], d = points[r + 1][s + 1];
      if (a && c && b) { emit(a); emit(b); emit(c); }
      if (b && c && d) { emit(b); emit(d); emit(c); }
    }
  }
  return new Float32Array(data);
}

const vertexShader = `attribute vec3 aPosition; attribute vec3 aNormal; attribute vec3 aColor; attribute float aFeature; uniform float uAspect; uniform float uYaw; uniform float uBob; uniform float uMouth; varying vec3 vColor; varying vec3 vNormal; varying float vFeature; void main(){ vec3 p=aPosition; if(aFeature>.5){p.y+=(p.y+.40)*uMouth;} float c=cos(uYaw),s=sin(uYaw); vec3 q=vec3(p.x*c+p.z*s,p.y+uBob,-p.x*s+p.z*c); gl_Position=vec4(q.x/uAspect,q.y,-q.z*.62,1.0); vNormal=normalize(vec3(aNormal.x*c+aNormal.z*s,aNormal.y,-aNormal.x*s+aNormal.z*c)); vColor=aColor; vFeature=aFeature; }`;
const fragmentShader = `precision mediump float; varying vec3 vColor; varying vec3 vNormal; varying float vFeature; void main(){ vec3 n=normalize(vNormal); vec3 light=normalize(vec3(-.48,.62,1.0)); float diffuse=max(dot(n,light),0.0); float rim=pow(1.0-max(dot(n,vec3(0.0,0.0,1.0)),0.0),2.0)*.18; vec3 color=vColor*(.55+.58*diffuse)+rim; gl_FragColor=vec4(color,1.0); }`;
function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type); if (!shader) return null;
  gl.shaderSource(shader, source); gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
  return shader;
}

export function CouncilAvatar3D({ characterKey, name, mood, speaking = false, speechStep = 0, compact = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const redrawRef = useRef<() => void>(() => undefined);
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const id = hash(characterKey);
  const profile = faceProfiles[characterKey] ?? { skin: id % skinTones.length, hair: (id >>> 3) % hairTones.length, backdrop: id % backdrops.length, style: id % 3, form: id % faceForms.length };
  const skin = skinTones[profile.skin];
  const hair = hairTones[profile.hair];
  const backdrop = backdrops[profile.backdrop];
  const palette = useRef({ skin, hair, backdrop, mood, speaking, speechStep, id, style: profile.style, form: profile.form });
  palette.current = { skin, hair, backdrop, mood, speaking, speechStep, id, style: profile.style, form: profile.form };

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power" });
    if (!gl) { setWebglReady(false); return; }
    const vs = compile(gl, gl.VERTEX_SHADER, vertexShader), fs = compile(gl, gl.FRAGMENT_SHADER, fragmentShader);
    if (!vs || !fs) { setWebglReady(false); if (vs) gl.deleteShader(vs); if (fs) gl.deleteShader(fs); return; }
    const program = gl.createProgram(); if (!program) { setWebglReady(false); gl.deleteShader(vs); gl.deleteShader(fs); return; }
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { setWebglReady(false); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); return; }
    gl.useProgram(program); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    const buffer = gl.createBuffer(); if (!buffer) { setWebglReady(false); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); return; }
    setWebglReady(true);
    const bind = (name: string, size: number, offset: number) => { const loc = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 40, offset); };
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer); bind("aPosition", 3, 0); bind("aNormal", 3, 12); bind("aColor", 3, 24); bind("aFeature", 1, 36);
    const aspectLoc = gl.getUniformLocation(program, "uAspect"), yawLoc = gl.getUniformLocation(program, "uYaw"), bobLoc = gl.getUniformLocation(program, "uBob"), mouthLoc = gl.getUniformLocation(program, "uMouth");
    let frame = 0, raf = 0, disposed = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const draw = (now: number) => {
      if (disposed) return;
      const state = palette.current;
      const skinNow = state.skin, hairNow = state.hair;
      const considering = state.mood === "considering";
      const objecting = state.mood === "objecting" || state.mood === "unconvinced";
      const convinced = state.mood === "convinced";
      const browY = objecting ? .31 : considering ? .40 : convinced ? .34 : .36;
      const browTilt = objecting ? .18 : considering ? .02 : convinced ? -.05 : .10;
      const mouthY = convinced ? -.39 : objecting ? -.43 : -.405;
      const mouthHeight = convinced ? .026 : objecting ? .052 : .042;
      const eyeHeight = convinced ? .052 : .075;
      const shade = (rgb: [number, number, number], k: number): [number, number, number] => rgb.map((v) => Math.min(1, v * k)) as [number, number, number];
      const hairStyle = state.style;
      const face = faceForms[state.form];
      const eyeGap = face.eyeGap;
      const parts: Part[] = [
        { center: [0,0,0], radii: [face.width,face.height,.50], color: skinNow },
        { center: [-face.width*.96,-.02,.02], radii: [.16,.24,.17], color: skinNow },
        { center: [face.width*.96,-.02,.02], radii: [.16,.24,.17], color: skinNow },
        { center: [0,hairStyle === 2 ? .58 : .53,.04], radii: hairStyle === 1 ? [.74,.52,.54] : hairStyle === 2 ? [.66,.47,.56] : [.70,.42,.54], color: hairNow, cap: true },
        { center: [-eyeGap,.16,.45], radii: [face.eyeSize,eyeHeight,.07], color: [.94,.88,.78] },
        { center: [eyeGap,.16,.45], radii: [face.eyeSize,eyeHeight,.07], color: [.94,.88,.78] },
        { center: [-eyeGap,.16,.515], radii: [.045,.052,.034], color: [.12,.18,.20] },
        { center: [eyeGap,.16,.515], radii: [.045,.052,.034], color: [.12,.18,.20] },
        { center: [-eyeGap,browY,.46], radii: [.15,.035,.05], color: hairNow, rotZ: browTilt },
        { center: [eyeGap,browY,.46], radii: [.15,.035,.05], color: hairNow, rotZ: -browTilt },
        { center: [0,-.05,.51], radii: [face.noseWidth,.22,.12], color: shade(skinNow,.88) },
        { center: [0,mouthY,.475], radii: [.205,mouthHeight,.035], color: [.22,.08,.08], feature: 1 },
        { center: [0,mouthY-.045,.49], radii: [.16,.018,.026], color: shade(skinNow,.78) },
      ];
      const vertices = mesh(parts, compact ? 13 : 22, compact ? 9 : 16);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
      const elapsed = now / 1000;
      const animating = state.speaking && !reduce.matches;
      const yaw = reduce.matches ? 0 : Math.sin(elapsed * .72 + (state.id % 9)) * (animating ? .085 : .035);
      const bob = reduce.matches ? 0 : Math.sin(elapsed * 1.4) * (animating ? .012 : .004);
      const mouth = animating ? .48 + .42 * Math.max(0, Math.sin(elapsed * (7.2 + (state.id % 4)) + state.speechStep * .31)) : 0;
      gl.uniform1f(aspectLoc, canvas.width / Math.max(1,canvas.height)); gl.uniform1f(yawLoc, yaw); gl.uniform1f(bobLoc, bob); gl.uniform1f(mouthLoc, mouth);
      gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 10);
      frame += 1;
      if (!reduce.matches && (state.speaking || frame < 2)) raf = requestAnimationFrame(draw);
    };
    redrawRef.current = () => { if (!disposed) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } };
    raf = requestAnimationFrame(draw);
    const observer = new ResizeObserver(() => { const rect = canvas.getBoundingClientRect(); const ratio = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2); canvas.width = Math.max(1, Math.round(rect.width * ratio)); canvas.height = Math.max(1, Math.round(rect.height * ratio)); requestAnimationFrame(draw); });
    observer.observe(canvas);
    return () => { disposed = true; redrawRef.current = () => undefined; cancelAnimationFrame(raf); observer.disconnect(); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
  }, [characterKey, compact]);
  useEffect(() => { redrawRef.current(); }, [mood, speaking, speechStep]);

  const moodLabel = currentLanguage() === "en"
    ? (mood === "objecting" || mood === "unconvinced" ? "unconvinced" : mood === "convinced" ? "convinced" : mood === "considering" ? "thinking" : mood === "finished" ? "turn complete" : speaking ? "speaking" : "waiting")
    : (mood === "objecting" || mood === "unconvinced" ? "غير مقتنع" : mood === "convinced" ? "مقتنع" : mood === "considering" ? "يفكر" : mood === "finished" ? "انتهت مداخلته" : speaking ? "يتحدث" : "ينتظر");
  return <span className={`council-avatar3d${compact ? " is-compact" : ""} mood-${mood}${speaking ? " is-speaking" : ""}`} style={{ "--avatar-backdrop": backdrop } as React.CSSProperties} role="img" aria-label={`${name}: ${moodLabel}`}>
    <canvas ref={canvasRef} aria-hidden="true"/>
    {webglReady === false && <span className="council-avatar-fallback" aria-hidden="true"><span/><i/><b/></span>}
  </span>;
}
