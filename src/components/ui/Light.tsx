"use client";

import { useEffect, useRef } from "react";
import { useMoving } from "@/lib/motion";

/*
 * A ring of light with folds of light behind it, drawn from scratch each frame.
 * The haze is soft, so it is drawn small and enlarged. The line is drawn on top
 * at the full resolution of the screen, as a thin strip, so it stays sharp.
 */
const SHARED = `
precision highp float;
uniform vec2 size; uniform float t; uniform vec2 at; uniform float radius; uniform vec2 lean;
float edgeAt(float a){return radius*(1.+.010*sin(a*2.+t*.5)+.006*sin(a*3.-t*.4));}
float sweepAt(float a){
  float glide=.5+.5*cos(a-1.57-.75*sin(t*.3));
  return (.16+.84*pow(glide,2.))*smoothstep(-.6,.0,sin(a));
}
vec2 centre(){return vec2(size.x/size.y*at.x,at.y)+lean*.012;}
`;

export const FULL = "attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}";

const HAZE = `${SHARED}
varying vec2 uv; uniform float dawn; uniform float soft;
vec3 ember(float v){
  vec3 c=mix(vec3(0.),vec3(.19,.09,.05),smoothstep(0.,.35,v));
  return mix(c,vec3(.70,.41,.27),smoothstep(.25,.95,v));
}
/** Mostly dark: two golden folds from the upper left, embers behind them, violet at the right edge. */
vec3 daybreak(float g){
  vec2 u=uv;
  float drop=1.-u.y;
  float f=u.x-(.43-.46*drop-.30*drop*drop+.014*sin(u.y*5.+t*.32)+.010*sin(t*.21));
  float fold=(f>0.?exp(-f*19.):exp(f*8.5))*smoothstep(.30,.95,u.y);
  float thread=exp(-f*f*mix(2600.,500.,soft))*mix(1.,.45,soft)*smoothstep(.34,.80,u.y);
  float h=u.y-(.33+.34*u.x+.03*sin(u.x*5.-t*.27));
  float low=(h>0.?exp(-h*17.):exp(h*6.5))*smoothstep(.62,.05,u.x);
  vec2 o=(u-vec2(.10,1.02))/vec2(.42,.55);
  vec2 v=(u-vec2(1.05,1.0))/vec2(.24,.46);
  vec3 c=vec3(.25,.085,.022)*exp(-dot(o,o))+vec3(.52,.25,.085)*fold+vec3(.30,.19,.09)*thread+vec3(.21,.13,.085)*low+vec3(.44,.36,.55)*exp(-dot(v,v));
  return c*mix(.08,1.,smoothstep(-.14,.05,g));
}
void main(){
  float w=size.x/size.y; vec2 q=vec2(uv.x*w,uv.y);
  vec2 d=q-centre();
  float a=atan(d.y,d.x), g=length(d)-edgeAt(a);
  float halo=exp(-abs(g)*30.)*.42+.2*(g<0.?exp(g*7.):exp(-g*4.2));
  float v=halo*sweepAt(a);
  float side=smoothstep(0.,.42,abs(d.x)-radius*.86);
  float folds=0.;
  for(int i=0;i<4;i++){
    float k=float(i);
    float y=at.y-.26+.15*k+(.15+.04*k)*sin(q.x*(1.5+.3*k)+t*(.34+.07*k)+k*1.9)+.03*sin(q.x*4.-t*.5+k)+lean.y*.012*k;
    float f=q.y-y;
    float pulse=.62+.38*sin(q.x*2.6-t*(.55+.1*k)+k*2.3);
    folds+=(f>0.?exp(-f*46.):exp(f*5.5))*(.47-.05*k)*pulse;
  }
  v+=side*min(folds,.72);
  vec3 c=ember(v*smoothstep(0.,.30,q.y));
  if(dawn>0.)c+=dawn*daybreak(g)*smoothstep(.04,.46,q.y);
  gl_FragColor=vec4(c,1.);
}`;

const ENLARGE = `
precision highp float; varying vec2 uv; uniform sampler2D haze; uniform float t;
float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){gl_FragColor=vec4(texture2D(haze,uv).rgb+(hash(gl_FragCoord.xy+fract(t))-.5)/150.,1.);}`;

/** Each point of the strip is an angle and a side, -1 or 1. */
const STRIP = `${SHARED}
attribute vec2 p; varying float a; varying float off;
const float BAND=.034;
void main(){
  a=p.x; off=p.y*BAND;
  vec2 q=centre()+(edgeAt(a)+off)*vec2(cos(a),sin(a));
  gl_Position=vec4(q.x*size.y/size.x*2.-1.,q.y*2.-1.,0.,1.);
}`;

const LINE = `${SHARED}
varying float a; varying float off; uniform float density; uniform float soft;
void main(){
  float px=abs(off)*size.y/density;
  float light=sweepAt(a);
  float glint=pow(.5+.5*cos(a-t*.55),90.)*smoothstep(-.3,.2,sin(a));
  float core=exp(-px*px/(1.5+1.6*light));
  float glow=exp(-px*.34)*.55*(1.-smoothstep(.55,1.,abs(off)/.034));
  vec3 c=mix(vec3(.93,.56,.36),vec3(1.,.95,.90),smoothstep(.25,.85,light))*core*min(1.,light*1.5+.1*step(.02,light));
  c+=vec3(.86,.47,.28)*glow*light+vec3(1.,.88,.78)*(core+glow)*glint*.6;
  // Out of focus, the line spreads into a wide, faint band of the same colour.
  if(soft>0.){
    float r=1.4+soft*size.y/density*.0085;
    vec3 wide=mix(vec3(.93,.56,.36),vec3(1.,.90,.80),light*.6)*exp(-px*px/(2.*r*r))*min(1.,light*1.5)*mix(1.,.34,soft);
    wide*=1.-smoothstep(.6,1.,abs(off)/.034);
    c=mix(c,wide,smoothstep(0.,.35,soft));
  }
  gl_FragColor=vec4(c*smoothstep(0.,.26,gl_FragCoord.y/size.y),1.);
}`;

const STEPS = 400;
/** The haze is drawn at this share of the page's own resolution. */
const HAZE_SCALE = 0.4;

export function compile(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "p");
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

interface Ring {
  at: [x: number, y: number];
  /** In canvas heights. For `narrow` screens, in canvas widths. */
  radius: number;
}

/** Pass constants: a new object restarts the drawing. `dawn` adds an orange sky, from 0 to 1. A `data-soft` of 0 to 1 on the parent puts it out of focus. */
export default function Light({ wide, narrow, dawn = 0 }: { wide: Ring; narrow: Ring; dawn?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const moving = useMoving();

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;

    const haze = compile(gl, FULL, HAZE);
    const enlarge = compile(gl, FULL, ENLARGE);
    const line = compile(gl, STRIP, LINE);
    if (!haze || !enlarge || !line) return;
    const programs = [haze, enlarge, line];
    const each = (name: string, set: (at: WebGLUniformLocation | null) => void) => {
      for (const program of programs) {
        gl.useProgram(program);
        set(gl.getUniformLocation(program, name));
      }
    };
    const clocks = programs.map((p) => gl.getUniformLocation(p, "t"));
    const focus = programs.map((p) => gl.getUniformLocation(p, "soft"));
    const leans = programs.map((p) => gl.getUniformLocation(p, "lean"));

    const fill = (points: Float32Array) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
      return buffer;
    };
    const sheet = fill(new Float32Array([-1, -1, 3, -1, -1, 3]));
    const strip = fill(Float32Array.from({ length: (STEPS + 1) * 4 }, (_, i) => (i % 2 ? (i % 4 === 1 ? -1 : 1) : (Math.floor(i / 4) / STEPS) * Math.PI * 2 - Math.PI)));
    gl.enableVertexAttribArray(0);
    gl.blendFunc(gl.ONE, gl.ONE);

    const small = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, small);
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, key, value);
    const buffer = gl.createFramebuffer();
    const soft = [1, 1];

    let frame = 0;
    let timer = 0;
    let last = 0;
    let clock = 1;
    let visible = true;
    let late = 0;
    let quality = 1;
    const to = [0, 0];
    const now = [0, 0];

    const draw = () => {
      const pass = (index: number, points: WebGLBuffer | null) => {
        gl.useProgram(programs[index]!);
        gl.uniform1f(clocks[index]!, clock);
        gl.uniform1f(focus[index]!, Number(canvas.parentElement?.dataset.soft ?? 0));
        gl.uniform2f(leans[index]!, now[0]!, now[1]!);
        gl.bindBuffer(gl.ARRAY_BUFFER, points);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      };
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.viewport(0, 0, soft[0]!, soft[1]!);
      pass(0, sheet);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      pass(1, sheet);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND);
      pass(2, strip);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, (STEPS + 1) * 2);
      canvas.dataset.ready = "";
    };
    // About 30 frames a second is enough for light this soft. Waiting on a timer
    // between frames lets the browser rest, which matters on 120 Hz screens.
    const loop = (ms: number) => {
      timer = window.setTimeout(() => (frame = requestAnimationFrame(loop)), 27);
      const gap = ms - last;
      clock += Math.min(gap, 100) / 1000;
      // A computer that keeps falling behind gets a coarser picture, once.
      if (gap < 1000) late = gap > 85 ? late + 1 : 0;
      if (late > 20 && quality === 1) {
        quality = 0.5;
        fit();
      }
      last = ms;
      for (const i of [0, 1]) now[i]! += (to[i]! - now[i]!) * 0.06;
      draw();
    };
    const stop = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
    const sync = () => {
      stop();
      if (visible && moving) frame = requestAnimationFrame(loop);
    };
    const fit = () => {
      const density = Math.min(window.devicePixelRatio || 1, 2) * quality;
      canvas.width = Math.max(1, Math.round(canvas.offsetWidth * density));
      canvas.height = Math.max(1, Math.round(canvas.offsetHeight * density));
      soft[0] = Math.max(1, Math.round(canvas.offsetWidth * HAZE_SCALE));
      soft[1] = Math.max(1, Math.round(canvas.offsetHeight * HAZE_SCALE));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, soft[0], soft[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, small, 0);
      const aspect = canvas.width / canvas.height;
      const { at: [x, y], radius } = aspect < 0.9 ? narrow : wide;
      each("size", (u) => gl.uniform2f(u, canvas.width, canvas.height));
      each("at", (u) => gl.uniform2f(u, x, y));
      each("radius", (u) => gl.uniform1f(u, aspect < 0.9 ? radius * aspect : radius));
      each("dawn", (u) => gl.uniform1f(u, dawn));
      each("density", (u) => gl.uniform1f(u, density));
      draw();
    };
    const resize = new ResizeObserver(fit);
    const seen = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      sync();
    });
    const point = (e: PointerEvent) => {
      to[0] = (e.clientX / window.innerWidth) * 2 - 1;
      to[1] = 1 - (e.clientY / window.innerHeight) * 2;
    };
    resize.observe(canvas);
    seen.observe(canvas);
    window.addEventListener("pointermove", point, { passive: true });
    return () => {
      stop();
      resize.disconnect();
      seen.disconnect();
      window.removeEventListener("pointermove", point);
    };
  }, [moving, wide, narrow, dawn]);

  return <canvas ref={ref} className="glow" aria-hidden />;
}
