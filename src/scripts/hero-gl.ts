// Full-screen "liquid ink" shader for the home hero. Raw WebGL, no library.
// Pauses offscreen or in a hidden tab, renders a single still frame for reduced motion,
// and falls back to the CSS gradient behind the canvas if WebGL is unavailable.

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uGlow;
// Brand colours. Yellow is left to the headline accent, so the field stays ink and purple.
const vec3 INK = vec3(0.055,0.039,0.078);
const vec3 INK3 = vec3(0.145,0.114,0.200);
const vec3 PURPLE = vec3(0.482,0.306,0.624);
const vec3 PURPLE2 = vec3(0.663,0.522,0.800);

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<3;i++){v+=a*noise(p);p=r*p*2.02;a*=.5;}return v;}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes.xy;
  vec2 p=(gl_FragCoord.xy-.5*uRes.xy)/uRes.y;
  vec2 m=(uMouse-.5*uRes.xy)/uRes.y;
  float t=uTime*.035;
  // Cursor gently pushes the fluid
  float md=length(p-m);
  p+=(p-m)*.1*exp(-md*3.5);
  // One level of domain warp: three fbm calls a pixel
  vec2 q=vec2(fbm(p*1.5+vec2(0.,t)),fbm(p*1.5+vec2(5.2,1.3)-t));
  float f=fbm(p*1.3+3.2*q+vec2(1.7,9.2)+t*1.2);
  // Soft folds of lighter purple instead of yellow streaks
  float folds=smoothstep(.4,.95,sin(f*6.+q.x*4.+t*2.5)*.5+.5);
  vec3 col=mix(INK,INK3,smoothstep(.2,.8,f));
  col=mix(col,PURPLE,smoothstep(.4,.95,f*q.y*2.)*.8);
  col+=PURPLE2*pow(folds*smoothstep(.5,.95,f+q.x*.3),3.)*.3;
  // Motion lives top right; the bottom band and left edge, where the text sits, stay near ink
  float calm=smoothstep(.05,.85,uv.y*.75+uv.x*.45)*smoothstep(1.35,.35,length(uv-vec2(.72,.62)));
  // Cursor light: brightens the ink folds under the pointer instead of painting a flat blob.
  // Purple only, and held back over the calm text area.
  float g=exp(-md*md*6.)*uGlow;
  vec3 lit=col*1.6+PURPLE*.24;
  vec3 base=mix(INK,col,calm);
  vec3 litArea=mix(INK,lit,max(calm,.45));
  gl_FragColor=vec4(mix(base,litArea,g*.7),1.);
}`;

export function init(reduced: boolean) {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-hero-gl]');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uMouse = gl.getUniformLocation(prog, 'uMouse');
  const uGlow = gl.getUniformLocation(prog, 'uGlow');

  // Render below native resolution: the image is soft by design, and it keeps phones cool.
  const scale = Math.min(devicePixelRatio, 1.5) * (innerWidth < 760 ? 0.5 : 0.6);
  // glow fades in while a mouse moves and out after it rests or leaves; touch never lights it
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, glow: 0, glowTo: 0, last: 0 };
  const resize = () => {
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
  };
  resize();
  // Rest point for the cursor push, set once so a resize doesn't snap it back
  mouse.x = mouse.tx = canvas.width * 0.7;
  mouse.y = mouse.ty = canvas.height * 0.5;
  // Resizing clears the canvas. With reduced motion there is no loop to repaint it, so draw the still again.
  new ResizeObserver(() => { resize(); if (reduced) frame(start + 8000); }).observe(canvas);

  addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    if (e.pointerType === 'mouse') { mouse.glowTo = 1; mouse.last = performance.now(); }
    mouse.tx = (e.clientX - r.left) * scale;
    mouse.ty = (r.bottom - e.clientY) * scale;
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { mouse.glowTo = 0; });

  let onScreen = true, raf = 0, lost = false;
  const running = () => onScreen && !document.hidden && !reduced && !lost;
  const restart = () => { cancelAnimationFrame(raf); if (running()) raf = requestAnimationFrame(frame); };
  const start = performance.now() - 20000 * Math.random();
  const frame = (now: number) => {
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    if (now - mouse.last > 3000) mouse.glowTo = 0;
    mouse.glow += (mouse.glowTo - mouse.glow) * 0.03;
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.uniform1f(uGlow, mouse.glow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (running()) raf = requestAnimationFrame(frame);
  };

  // If the GPU drops the context, fade back to the CSS gradient rather than show a black box
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    canvas.classList.remove('is-ready');
  });

  if (reduced) {
    frame(start + 8000);
    canvas.classList.add('is-ready');
    return;
  }
  frame(performance.now());
  canvas.classList.add('is-ready');
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; restart(); }).observe(canvas);
  document.addEventListener('visibilitychange', restart);
}
