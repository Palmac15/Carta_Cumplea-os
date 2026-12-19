import { useEffect, useRef } from "react";

export function LilyBackground() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current!;
    const gl = cv.getContext("webgl", { antialias: true, alpha: true, preserveDrawingBuffer: true });
    if (!gl) return;
    let seed = 20261110;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const rnd = (a: number, b: number) => a + rand() * (b - a);
    const points: number[] = [];
    const add = (x: number, y: number, z: number, r: number, g: number, b: number) => points.push(x, y, z, r, g, b, rand());
    const flowers: [number, number, number][] = [[-0.67, 0.94, 0.9], [0.5, 0.18, 1.06], [-0.57, -0.91, 0.94]];
    flowers.forEach(([cx, cy, size], flower) => {
      for (let p = 0; p < 6; p++) {
        const angle = p * Math.PI / 3 + flower * 0.4;
        for (let i = 0; i < 12000; i++) {
          const u = Math.pow(rand(), 0.85), v = rnd(-1, 1);
          const width = Math.pow(Math.sin(Math.PI * Math.pow(u, .78)), .72) * .29 * size;
          const length = u * 1.14 * size;
          const x = cx + Math.cos(angle) * length - Math.sin(angle) * v * width;
          const y = cy + Math.sin(angle) * length + Math.cos(angle) * v * width;
          const z = .3 * Math.sin(u * Math.PI) - .22 * v * v;
          const edge = Math.abs(v), light = rnd(.65, 1.15);
          const pale = Math.max(0, (edge - .7) / .3, (u - .88) / .12);
          const spot = rand() < .035 && u < .7 && edge < .8 ? .45 : 1;
          add(x, y, z, Math.min(1, (.66 + pale * .34) * light * spot), Math.min(1, (.08 + edge * .28 + pale * .49) * light * spot), Math.min(1, (.22 + edge * .22 + pale * .4) * light * spot));
        }
      }
      for (let i = 0; i < 3500; i++) {
        const a = rnd(0, Math.PI * 2), d = Math.sqrt(rand()) * .13 * size;
        add(cx + Math.cos(a) * d, cy + Math.sin(a) * d, .35, rnd(.65, 1), rnd(.52, .85), rnd(.1, .28));
      }
    });
    for (let leaf = 0; leaf < 7; leaf++) {
      const x = rnd(-.8, .8), y = rnd(-1.7, .9), a = rnd(-2.8, 2.8);
      for (let i = 0; i < 5000; i++) {
        const u = rand(), v = rnd(-1, 1), w = Math.sin(u * Math.PI) * .12;
        add(x + Math.cos(a) * u * .85 - Math.sin(a) * v * w, y + Math.sin(a) * u * .85 + Math.cos(a) * v * w, -.35, rnd(.08, .23), rnd(.2, .4), rnd(.05, .13));
      }
    }
    const vs = `attribute vec3 aPos,aCol;attribute float aSeed;uniform float uT,uAsp,uF,uPs;varying vec4 vC;vec3 flow(vec3 p,float t){return vec3(sin(p.y*1.9+t*.55)+.6*sin(p.z*3.1+p.x*1.3+t*.37),sin(p.x*2.2+t*.47+1.7)+.6*sin(p.z*2.7-t*.41+p.y*.9),sin(p.x*2.9+p.y*1.1+t*.43)+.6*sin(p.y*2.5-t*.52));}void main(){vec3 p=aPos;p+=.045*flow(p,uT);p+=.012*flow(p*3.7+4.,uT*1.9);p+=.0035*vec3(sin(uT*2.3+aSeed*90.),cos(uT*2.9+aSeed*70.),sin(uT*1.7+aSeed*50.));float w=6.-p.z;gl_Position=vec4(p.x*uF/uAsp,(p.y+.22)*uF,-p.z*.15*w,w);gl_PointSize=uPs*6./w;vC=vec4(aCol,1.);}`;
    const fs = `precision mediump float;varying vec4 vC;void main(){gl_FragColor=vC;}`;
    const shader = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const vert = shader(gl.VERTEX_SHADER, vs), frag = shader(gl.FRAGMENT_SHADER, fs), program = gl.createProgram()!;
    gl.attachShader(program, vert); gl.attachShader(program, frag); gl.linkProgram(program); gl.useProgram(program);
    const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    [["aPos", 3, 0], ["aCol", 3, 12], ["aSeed", 1, 24]].forEach(([name, n, offset]) => { const loc = gl.getAttribLocation(program, name as string); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n as number, gl.FLOAT, false, 28, offset as number); });
    const resize = () => { const dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = window.innerWidth * dpr; cv.height = window.innerHeight * dpr; gl.viewport(0, 0, cv.width, cv.height); };
    window.addEventListener("resize", resize); resize();
    let frame = 0, start = performance.now();
    const render = (now: number) => { const asp = cv.width / cv.height; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.uniform1f(gl.getUniformLocation(program, "uT"), (now - start) / 1000); gl.uniform1f(gl.getUniformLocation(program, "uAsp"), asp); gl.uniform1f(gl.getUniformLocation(program, "uF"), Math.min(3, 6 * asp / 1.8)); gl.uniform1f(gl.getUniformLocation(program, "uPs"), Math.max(1.6, Math.min(cv.height, cv.width * 1.2) / 900 * 2.5)); gl.drawArrays(gl.POINTS, 0, points.length / 7); frame = requestAnimationFrame(render); };
    frame = requestAnimationFrame(render);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", resize); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vert); gl.deleteShader(frag); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
  }, []);
  return <div className="lily-background" aria-hidden="true">
    
    <canvas ref={canvas} />
  </div>;
}
