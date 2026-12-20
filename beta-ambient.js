(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!('HTMLCanvasElement' in window)) return;
  const surfaces = document.querySelectorAll('.hero, .contact, .tools-section');
  surfaces.forEach(surface => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'ambient-field';
    canvas.setAttribute('aria-hidden', 'true');
    surface.prepend(canvas);
    let width = 0, height = 0, stars = [], frame = 0, last = 0, elapsed = 0;
    let lastPaint = 0;
    let visible = true, pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;
    const random = (a,b) => a + Math.random()*(b-a);
    function resize() {
      const box = surface.getBoundingClientRect();
      width = box.width; height = box.height;
      const dpr = Math.min(window.devicePixelRatio || 1, window.matchMedia("(max-width: 650px)").matches ? 1 : 2);
      canvas.width = Math.round(width*dpr);
      canvas.height = Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      stars = Array.from({length:Math.min(190,Math.max(35,Math.round(width*height/5600)))}, () => ({
        x:Math.random(), y:Math.random(), r:random(.45,1.55),
        phase:random(0,Math.PI*2), speed:random(.35,1), depth:random(.3,1)
      }));
      if (reduced.matches) draw(0);
    }
    function glow(x,y,r,colour) {
      const g = ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,colour); g.addColorStop(1,'rgba(100,70,200,0)');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    function draw(t) {
      if (!width || !height) return;
      ctx.clearRect(0,0,width,height);
      pointerX += (targetX-pointerX)*.045;
      pointerY += (targetY-pointerY)*.045;
      ctx.save();
      ctx.globalCompositeOperation='screen';
      glow(width*(.72+.19*Math.sin(t*.17))+pointerX*18,
        height*(.48+.23*Math.cos(t*.19))+pointerY*12,
        Math.max(width,height)*.46,'rgba(140,72,235,.38)');
      glow(width*(.22+.17*Math.cos(t*.15))-pointerX*12,
        height*(.72+.19*Math.sin(t*.18)),Math.max(width,height)*.34,'rgba(53,105,235,.27)');
      ctx.restore();
      ctx.save();
      ctx.lineWidth=1;ctx.setLineDash([3,7]);
      for(let i=0;i<3;i++){
        const shift=Math.sin(t*.17+i)*width*.075;
        ctx.strokeStyle='rgba(179,151,255,'+(.22+i*.035)+')';
        ctx.beginPath();
        if(i===1){
          ctx.ellipse(width*.76+shift,height*.54,width*.42,height*.29,-.32+Math.sin(t*.09)*.04,0,Math.PI*2);
        } else {
          ctx.moveTo(-width*.18+shift,height*(i===0?-.3:1.2));
          ctx.bezierCurveTo(width*.24,height*(i===0?.12:.8),width*.56,height*(i===0?.84:.2),width*1.12+shift,height*(i===0?1.15:-.2));
        }
        ctx.stroke();
      }
      ctx.restore();
      // Soft light travelling along the curved paths.
      ctx.save();
      ctx.globalCompositeOperation='screen';
      for(let i=0;i<2;i++){
        const phase=(t*.045+i*.47)%1;
        const fade=Math.sin(Math.PI*phase);
        const x=width*(-.12+1.24*phase);
        const y=height*(i===0? .12+.65*phase : .82-.62*phase);
        glow(x,y,Math.max(28,Math.min(width,height)*.105),
          'rgba(161,120,255,'+(.32*fade)+')');
      }
      ctx.restore();
      stars.forEach(s => {
        const x=s.x*width+Math.sin(t*.24*s.speed+s.phase)*17*s.depth+pointerX*12*s.depth;
        const y=s.y*height+Math.cos(t*.19*s.speed+s.phase)*12*s.depth+pointerY*9*s.depth;
        const alpha=.29+.60*(.5+.5*Math.sin(t*s.speed*1.5+s.phase));
        ctx.beginPath();ctx.fillStyle='rgba(211,194,255,'+alpha+')';
        ctx.arc(x,y,s.r,0,Math.PI*2);ctx.fill();
        if(s.r>1.3){
          ctx.beginPath();ctx.fillStyle='rgba(177,145,255,'+(alpha*.12)+')';
          ctx.arc(x,y,s.r*3,0,Math.PI*2);ctx.fill();
        }
      });
    }
    function tick(now) {
      frame=0;
      if(!visible || document.hidden || reduced.matches) return;
      if(window.matchMedia("(max-width: 650px)").matches && now-lastPaint<33){frame=requestAnimationFrame(tick);return;}
      lastPaint=now;
      if(last) elapsed += Math.min((now-last)/1000,.05);
      last=now;draw(elapsed);frame=requestAnimationFrame(tick);
    }
    function sync(){
      if(frame)cancelAnimationFrame(frame);
      frame=0;last=0;
      if(reduced.matches){draw(0);return}
      if(visible&&!document.hidden)frame=requestAnimationFrame(tick);
    }
    const sizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    if(sizeObserver)sizeObserver.observe(surface);else window.addEventListener('resize',resize);
    if('IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        visible=entries[0].isIntersecting;sync();
      });
      observer.observe(surface);
    }
    surface.addEventListener('pointermove',e=>{
      const r=surface.getBoundingClientRect();
      targetX=(e.clientX-r.left)/r.width-.5;targetY=(e.clientY-r.top)/r.height-.5;
    });
    surface.addEventListener('pointerleave',()=>{targetX=0;targetY=0});
    document.addEventListener('visibilitychange',sync);
    if(reduced.addEventListener)reduced.addEventListener('change',sync);
    resize();sync();
  });
})();
