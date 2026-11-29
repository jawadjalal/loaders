/* A tiny WebGL runner for the shader loaders: one full-screen triangle and one fragment shader.
   Uniforms: R (resolution px), T (seconds), D (density 0..1), Z (seed 0..1), I (ink rgb), C0..C3 (palette rgb).
   Without WebGL it falls back to a soft CSS orb in the first colour. */
import { pick, type Ctx, type LoaderDef } from './core';

export interface GS { gl: WebGLRenderingContext | null; u: Record<string, WebGLUniformLocation | null>; canvas: HTMLCanvasElement | null }

const rgb = (c: string): [number, number, number] => {
  let m = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(c.trim());
  if (m && m[1]) {
    const h = m[1].length === 3 ? m[1].replace(/./g, x => x + x) : m[1], n = parseInt(h, 16);
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  m = /rgba?\(([^)]+)\)/.exec(c);
  const v = m && m[1] ? m[1].split(/[\s,/]+/).map(Number) : [];
  return [(v[0] ?? 128) / 255, (v[1] ?? 128) / 255, (v[2] ?? 128) / 255];
};

export function shader(name: string, frag: string, opts: Partial<LoaderDef<GS>> = {}): LoaderDef<GS> {
  return {
    name, kind: 'dom', size: 48, still: 1, label: 'Loading', ...opts,
    setup({ el, p }: Ctx<GS>): GS {
      const canvas = document.createElement('canvas'), r = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(p.w * r); canvas.height = Math.round(p.h * r);
      el.appendChild(canvas);
      let gl: WebGLRenderingContext | null = null;
      try { gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false }); } catch { gl = null; }
      const fail = (): GS => {
        canvas.remove();
        el.style.background = `radial-gradient(closest-side, ${pick(p.palette, 0)}, transparent)`;
        el.style.borderRadius = '50%';
        return { gl: null, u: {}, canvas: null };
      };
      if (!gl) return fail();
      const sh = (type: number, src: string) => { const s = gl!.createShader(type)!; gl!.shaderSource(s, src); gl!.compileShader(s); return s; };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision highp float;uniform vec2 R;uniform float T,D,Z;uniform vec3 I,C0,C1,C2,C3;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}' + frag));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return fail();
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'a');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const u: GS['u'] = {};
      for (const k of ['R', 'T', 'D', 'Z', 'I', 'C0', 'C1', 'C2', 'C3']) u[k] = gl.getUniformLocation(prog, k);
      return { gl, u, canvas };
    },
    frame({ p, s }, t) {
      const { gl, u, canvas } = s;
      if (!gl || !canvas) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.R ?? null, canvas.width, canvas.height);
      gl.uniform1f(u.T ?? null, t);
      gl.uniform1f(u.D ?? null, p.density);
      gl.uniform1f(u.Z ?? null, (p.seed % 1000) / 1000);
      gl.uniform3fv(u.I ?? null, rgb(p.ink));
      ['C0', 'C1', 'C2', 'C3'].forEach((k, i) => gl.uniform3fv(u[k] ?? null, rgb(pick(p.palette, i))));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy({ s }) {
      s.gl?.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
