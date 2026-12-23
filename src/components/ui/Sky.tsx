"use client";

import { useEffect, useRef } from "react";
import { useMoving } from "@/lib/motion";
import { compile, FULL } from "./Light";

/*
 * Blue lights on black, fixed to the page rather than the screen, so scrolling
 * brings them in: first from the right, then from the left, and so on down.
 * Lengths are in 1/1920 of the width. See docs/background-transition.md.
 */
const LIGHTS = `
precision highp float;
uniform vec2 size; uniform float unit; uniform float top; uniform float depth; uniform float t;
const float EVERY=2000.;
const vec3 NAVY=vec3(.075,.137,.408), AZURE=vec3(.243,.549,.835);
float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
/** A blurred, tilted ellipse, repeated down the page. */
float glow(vec2 p,vec2 at,vec2 spread,float tilt){
  float s=0.;
  float near=floor((p.y-at.y)/EVERY+.5);
  for(int i=-1;i<=1;i++){
    float k=near+float(i);
    if(k<0.)continue;
    vec2 d=p-at-vec2(0.,k*EVERY);
    d=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*d/spread;
    s+=exp(-.5*dot(d,d));
  }
  return min(s,1.15);
}
float sway(float seconds,float offset){return -cos((t+offset)*3.14159/seconds);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
  float y=top+px.y;
  float right=1920.-(size.x-px.x)/unit, left=px.x/unit;
  vec2 r=vec2(right,y/unit), l=vec2(left,y/unit);
  float a=sway(9.,2.5), b=sway(7.,4.5), c=sway(10.,6.), d=sway(8.,3.5);
  vec3 col=vec3(0.);
  col=mix(col,NAVY,.53*.86*glow(r,vec2(1820.+100.*a,1480.+150.*a),vec2(517.,750.),-.30+.03*a));
  col=mix(col,AZURE,.52*.70*glow(r,vec2(2145.-150.*b,1185.+165.*b),vec2(285.,509.),-.26+.05*b));
  col=mix(col,NAVY,.44*.86*glow(l,vec2(265.-90.*c,1990.-190.*c),vec2(517.,750.),-.42+.08*c));
  col=mix(col,AZURE,.35*.70*glow(l,vec2(-185.+140.*d,2000.-175.*d),vec2(285.,509.),-.38+.08*d));
  float mid=(px.x-size.x*.5)/unit/585.;
  col*=1.-.26*exp(-.5*mid*mid);
  float edge=160.*unit;
  col*=smoothstep(0.,edge,y)*smoothstep(0.,edge*2.,depth-y);
  gl_FragColor=vec4(col+(hash(gl_FragCoord.xy)-.5)/170.,1.);
}`;

/** The light is soft, so it is drawn small and enlarged. */
const SCALE = 0.5;

export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  const moving = useMoving();

  useEffect(() => {
    const canvas = ref.current;
    const field = canvas?.parentElement;
    const gl = canvas?.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    const program = gl && compile(gl, FULL, LIGHTS);
    if (!canvas || !field || !gl || !program) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const at = Object.fromEntries(["size", "unit", "top", "depth", "t"].map((n) => [n, gl.getUniformLocation(program, n)]));

    let frame = 0;
    let timer = 0;
    let visible = false;
    let began = 0;
    let clock = 0;

    const draw = () => {
      const { top, height } = field.getBoundingClientRect();
      gl.uniform1f(at.top!, (canvas.getBoundingClientRect().top - top) * SCALE);
      gl.uniform1f(at.depth!, height * SCALE);
      gl.uniform1f(at.t!, clock);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const step = (ms: number) => {
      frame = 0;
      if (moving) clock += began ? Math.min(ms - began, 100) / 1000 : 0;
      began = ms;
      draw();
      clearTimeout(timer);
      if (visible && moving) timer = window.setTimeout(wake, 40);
    };
    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(step);
    };
    const fit = () => {
      canvas.width = Math.max(1, Math.round(canvas.offsetWidth * SCALE));
      canvas.height = Math.max(1, Math.round(canvas.offsetHeight * SCALE));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.size!, canvas.width, canvas.height);
      // On tall, narrow screens the lights keep some width of their own.
      gl.uniform1f(at.unit!, Math.max(canvas.width / 1920, canvas.height / 2600));
      draw();
    };
    const resize = new ResizeObserver(fit);
    const seen = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      began = 0;
      wake();
    }, { rootMargin: "20% 0px" });
    resize.observe(canvas);
    seen.observe(field);
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      window.removeEventListener("scroll", wake);
    };
  }, [moving]);

  return <div className="sky" aria-hidden><canvas ref={ref} /></div>;
}
