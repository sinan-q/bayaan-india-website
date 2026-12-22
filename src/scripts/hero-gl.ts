// Full-screen "liquid ink" shader for the home hero. Raw WebGL, no library.
// Pauses offscreen or in a hidden tab, renders a single still frame for reduced motion,
// and falls back to the CSS gradient behind the canvas if WebGL is unavailable.

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;
// Brand colours
const vec3 INK = vec3(0.055,0.039,0.078);
const vec3 INK2 = vec3(0.102,0.078,0.141);
const vec3 PURPLE = vec3(0.482,0.306,0.624);
const vec3 YELLOW = vec3(0.996,0.874,0.133);

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
// Five octaves: the fine marbling comes from the last two, so cutting them flattens the ink to near black
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*noise(p);p=r*p*2.02;a*=.5;}return v;}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes.xy;
  vec2 p=(gl_FragCoord.xy-.5*uRes.xy)/uRes.y;
  vec2 m=(uMouse-.5*uRes.xy)/uRes.y;
  float t=uTime*.06;
  // Cursor pushes the fluid
  float md=length(p-m);
  p+= (p-m)*.18*exp(-md*3.5);
  // Sample a lively patch of the noise: around the origin the left half stays near black at any time
  p+=vec2(3.,2.);
  // Domain-warped flow
  vec2 q=vec2(fbm(p*1.6+vec2(0.,t)),fbm(p*1.6+vec2(5.2,1.3)-t));
  vec2 r=vec2(fbm(p*1.4+3.*q+vec2(1.7,9.2)+t*1.4),fbm(p*1.4+3.*q+vec2(8.3,2.8)-t));
  float f=fbm(p*1.2+3.5*r);
  // Silk bands
  float bands=smoothstep(.35,.95,sin((f*6.+r.x*4.)+t*3.)*.5+.5);
  vec3 col=mix(INK,INK2,smoothstep(.2,.8,f));
  col=mix(col,PURPLE,smoothstep(.45,1.,f*r.y*1.9)*.85);
  // Yellow stays faint behind the headline: on the left on wide screens, evenly on phones where text spans the width
  float wide=smoothstep(.8,1.3,uRes.x/uRes.y);
  float side=mix(.6,smoothstep(.1,.75,uv.x),wide);
  col+=YELLOW*pow(bands*smoothstep(.55,.95,f+q.x*.3),3.)*mix(.12,.32,side);
  // Glow that follows the cursor
  col+=mix(PURPLE,YELLOW,.35)*exp(-md*5.)*.22;
  // Wide, centred vignette so the ink reaches both edges, slightly calmer on the left
  float vig=smoothstep(1.35,.3,length(uv-.5)*1.2);
  col=mix(INK,col,vig*mix(.8,1.,side));
  // Soft fade behind the lead text and buttons, strongest at the bottom left on wide screens
  float fade=smoothstep(.5,.05,uv.y)*mix(1.,mix(.75,1.,smoothstep(.75,.1,uv.x)),wide);
  col=mix(col,INK,fade*.7);
  // Film grain
  col+=(hash(gl_FragCoord.xy+fract(uTime))-.5)*.035;
  gl_FragColor=vec4(col,1.);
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

  // Render below native resolution: the image is soft by design, and it keeps phones cool.
  const scale = Math.min(devicePixelRatio, 1.5) * (innerWidth < 760 ? 0.5 : 0.6);
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const resize = () => {
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
  };
  resize();
  // Rest point for the cursor push and glow, set once so a resize doesn't snap it back
  mouse.x = mouse.tx = canvas.width * 0.7;
  mouse.y = mouse.ty = canvas.height * 0.5;
  // Resizing clears the canvas. With reduced motion there is no loop to repaint it, so draw the still again.
  new ResizeObserver(() => { resize(); if (reduced) frame(start + 8000); }).observe(canvas);

  addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.tx = (e.clientX - r.left) * scale;
    mouse.ty = (r.bottom - e.clientY) * scale;
  }, { passive: true });

  let onScreen = true, raf = 0, lost = false;
  const running = () => onScreen && !document.hidden && !reduced && !lost;
  const restart = () => { cancelAnimationFrame(raf); if (running()) raf = requestAnimationFrame(frame); };
  const start = performance.now() - 20000 * Math.random();
  const frame = (now: number) => {
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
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
