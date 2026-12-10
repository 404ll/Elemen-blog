/**
 * Pixel artwork from demos/pixel-turntable, kept on its native 192 × 144 grid.
 * React owns playback; this renderer only draws the current player state.
 * @param {HTMLCanvasElement} canvas
 * @param {Partial<{playing: boolean, loading: boolean, volume: number, playbackTime: number}>} [initial]
 * @returns {{ update: (next: Partial<{playing: boolean, loading: boolean, volume: number, hover: boolean, volumeActive: boolean, accent: string}>) => void, dispose: () => void }}
 */
export function createTurntableRenderer(canvas, initial = {}) {
  const W = 192, H = 144, K = 0.56;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { update() {}, dispose() {} };
    const C = { rec:'#17161e',groove:'#22212c',gap:'#34334a',sheen:'#5b5a78',sheen2:'#3d3c55',edge:'#2e2d3a',run:'#0f0e14',
      label:'#f0a94a',labelD:'#b8702a',hole:'#0c0b10',arm:'#d9d6e0',armD:'#8f8b9c',armH:'#fff3c4' };
    const P = { x:152,y:40 }, L = 52, REST = 1.74, PLAY = 2.36, CX = 84, CY = 64, R = 46;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let playing = initial.playing ?? false, loading = initial.loading ?? false;
    const elapsed = Math.max(0, initial.playbackTime ?? 0);
    let a = playing ? PLAY : REST, h = playing ? 2 : 4, rot = elapsed * 3.5, omega = playing ? 3.5 : 0, hover = false, notes = [], noteT = 0;
    let volume = initial.volume ?? .56, volumeActive = false, accent = '#b57035';
    let visible = true;
    let labelAmount = playing ? 1 : 0, monsterTime = elapsed;
    const NOTE = ['..##.','..#.#','..#..','..#..','###..','###..'];
    ctx.imageSmoothingEnabled = false;

    function rect(c,x,y,w,h,col) { c.fillStyle=col;c.fillRect(x|0,y|0,w,h); }
    function mixColor(from,to,amount) {
      const a=parseInt(from.slice(1),16),b=parseInt(to.slice(1),16);
      return `rgb(${Math.round((a>>16)+((b>>16)-(a>>16))*amount)},${Math.round(((a>>8)&255)+(((b>>8)&255)-((a>>8)&255))*amount)},${Math.round((a&255)+((b&255)-(a&255))*amount)})`;
    }
    function ell(c,cx,cy,rx,ry,col) { c.fillStyle=col;for(let y=-ry;y<=ry;y++){const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(y/ry)*(y/ry))));c.fillRect(cx-half,cy+y,half*2+1,1);} }
    function line(c,x0,y0,x1,y1,col,w=1) {
      x0|=0;y0|=0;x1|=0;y1|=0;c.fillStyle=col;
      const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;
      for(;;){c.fillRect(x0,y0,w,w);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}
    }

    // The original pixel artwork is pre-rendered once; moving parts are drawn below.
    const deck = document.createElement('canvas'); deck.width=W;deck.height=H;
    const d=deck.getContext('2d');
    (() => {
      rect(d,18,118,160,3,'rgba(0,0,0,.35)');
      rect(d,22,114,10,5,'#2a2833');rect(d,164,114,10,5,'#2a2833');
      rect(d,14,103,168,13,'#6b3f28');rect(d,14,115,168,1,'#3a2014');rect(d,14,103,168,1,'#4e2d1c');
      rect(d,14,20,168,83,'#9a6240');rect(d,15,20,166,1,'#c07f52');
      let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;
      for(let i=0;i<70;i++){const y=21+Math.floor(r()*81),x=15+Math.floor(r()*150),w=6+Math.floor(r()*24);rect(d,x,y,Math.min(w,181-x),1,r()<.6?'#8a5536':'#a96d48');}
      d.clearRect(14,20,1,1);d.clearRect(181,20,1,1);d.clearRect(14,115,1,1);d.clearRect(181,115,1,1);
      rect(d,13,21,1,94,'#3a2014');rect(d,182,21,1,94,'#3a2014');rect(d,15,19,166,1,'#3a2014');
      rect(d,40,107,5,5,'#2a2833');rect(d,41,108,3,2,'#7d7a8a');
      rect(d,52,108,14,2,'#4e2d1c');rect(d,70,108,14,2,'#4e2d1c');
      rect(d,150,107,22,5,'#2a2833');rect(d,152,108,4,3,'#f0a94a');rect(d,158,108,4,3,'#5c5a68');rect(d,164,108,4,3,'#5c5a68');
      ell(d,CX,CY+4,51,29,'#24232c');ell(d,CX,CY+2,51,29,'#3a3946');ell(d,CX,CY,51,29,'#7a7888');ell(d,CX,CY,49,28,'#4a4858');
      for(let k=0;k<40;k++){const angle=k/40*Math.PI*2;const x=Math.round(CX+Math.cos(angle)*50),y=Math.round(CY+Math.sin(angle)*28.5);if(Math.sin(angle)>0.1)rect(d,x,y+2,1,1,'#9a98a8');}
      ell(d,P.x,P.y+3,8,5,'#24232c');ell(d,P.x,P.y,8,5,'#5c5a68');ell(d,P.x,P.y,6,4,'#8f8b9c');
      const rx=Math.round(P.x+L*Math.cos(REST)),ry=Math.round(P.y+L*Math.sin(REST)*K);
      rect(d,rx-1,ry-3,3,5,'#2a2833');rect(d,rx-1,ry-3,3,1,'#7d7a8a');
      rect(d,166,60,3,30,'#5e3826');
      for(let y=60;y<=90;y+=6)rect(d,172,y,2,1,'#bb8055');
    })();

    // Native-resolution sprites share the turntable's pixel grid; no image assets or filters.
    function createDemogorgonFrame(frame) {
      const sprite=document.createElement('canvas');sprite.width=24;sprite.height=32;
      const s=sprite.getContext('2d'),phase=frame/8*Math.PI*2,stride=Math.sin(phase);
      const bob=frame===1||frame===2||frame===5||frame===6?1:0;
      const skin='#a18b92',shade='#685969',edge='#342b3e',light='#c4adb0';
      const footL={x:10+Math.round(stride*3),y:29-Math.round(Math.max(0,-Math.cos(phase))*2)};
      const footR={x:13-Math.round(stride*3),y:29-Math.round(Math.max(0,Math.cos(phase))*2)};
      function limb(x0,y0,x1,y1,x2,y2,color) {
        line(s,x0,y0,x1,y1,edge,3);line(s,x1,y1,x2,y2,edge,3);
        line(s,x0,y0,x1,y1,color,2);line(s,x1,y1,x2,y2,color,2);
      }
      // Long arms and bent knees keep the silhouette recognizable at 24 × 32 pixels.
      limb(13,20+bob,14,25,footR.x,footR.y,shade);rect(s,footR.x,footR.y+1,4,1,shade);
      limb(10,14+bob,7,18+bob,6-Math.round(stride*2),23+bob,shade);
      rect(s,5-Math.round(stride*2),24+bob,3,1,light);
      rect(s,10,12+bob,5,3,edge);rect(s,9,14+bob,7,3,edge);rect(s,10,17+bob,5,4,edge);
      rect(s,10,14+bob,5,3,skin);rect(s,11,17+bob,3,4,skin);
      rect(s,11,14+bob,1,6,light);rect(s,13,15+bob,2,1,shade);rect(s,13,17+bob,1,1,shade);
      limb(10,20+bob,9,25,footL.x,footL.y,skin);rect(s,footL.x,footL.y+1,4,1,light);
      limb(14,14+bob,17,18+bob,17+Math.round(stride*2),22+bob,skin);
      rect(s,17+Math.round(stride*2),23+bob,3,1,light);rect(s,19+Math.round(stride*2),22+bob,1,2,light);
      // Five fleshy petals, a dark mouth, and a ring of tiny ivory teeth.
      const hx=5,hy=1+bob;
      for(const [x,y,rx,ry] of [[6,3,2,3],[2,5,2,2],[10,5,2,2],[4,9,2,2],[8,9,2,2]]) {
        ell(s,hx+x,hy+y,rx,ry,'#522d45');
        ell(s,hx+x,hy+y,Math.max(1,rx-1),Math.max(1,ry-1),'#bd737f');
      }
      rect(s,hx+6,hy+1,1,3,'#e0a0a0');rect(s,hx+1,hy+5,2,1,'#d99496');
      rect(s,hx+10,hy+5,2,1,'#d99496');rect(s,hx+3,hy+9,1,2,'#d99496');rect(s,hx+9,hy+9,1,2,'#d99496');
      ell(s,hx+6,hy+6,3,3,'#863d58');ell(s,hx+6,hy+6,2,2,'#211926');
      for(const [x,y] of [[5,4],[7,4],[4,6],[8,6],[5,8],[7,8]])rect(s,hx+x,hy+y,1,1,'#f0dcc6');
      rect(s,hx+6,hy+7,1,1,'#ad526b');
      return sprite;
    }
    const demonFrames=Array.from({length:8},(_,i)=>createDemogorgonFrame(i));
    function drawDemogorgon(min,max,speed,offset,ground,small=false) {
      if(labelAmount<.001)return;
      const length=max-min,distance=(monsterTime*speed+offset)%(length*2);
      const direction=distance<length?1:-1,x=Math.round(min+(direction===1?distance:length*2-distance));
      const frame=motion.matches?0:Math.floor(monsterTime*7+offset)%demonFrames.length;
      const width=small?17:24,height=small?23:32;
      ctx.save();ctx.globalAlpha=labelAmount;
      ell(ctx,x,ground+1,small?6:8,1,'rgba(15,10,22,.4)');
      ctx.translate(x,ground-height+1);ctx.scale(direction,1);
      ctx.drawImage(demonFrames[frame],-Math.floor(width/2),0,width,height);ctx.restore();
    }

    function tip() { return {x:P.x+L*Math.cos(a),y:P.y+L*Math.sin(a)*K}; }
    function drawRecord() {
      const ry=Math.ceil(R*K);
      const label=mixColor(C.label,'#c91f36',labelAmount),labelD=mixColor(C.labelD,'#700e22',labelAmount);
      for(let y=-ry;y<=ry;y++)for(let x=-R;x<=R;x++){
        const dy=y/K,r=Math.hypot(x,dy);if(r>R+.4)continue;
        const ang=Math.atan2(dy,x);let col;
        if(r<2)col=C.hole;
        else if(r<13.5){const loc=((ang-rot)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
          col=(r>11.8&&r<12.8)?labelD:((loc<.55&&r>4.5)||(loc>Math.PI&&loc<Math.PI+.25&&r>7&&r<10))?labelD:label;}
        else if(r<16)col=C.run;
        else if(r>R-1)col=C.edge;
        else{const fr=Math.floor(r);col=(fr===25||fr===33||fr===40)?C.gap:(fr%2?C.rec:C.groove);
          const sheen=Math.cos(2*ang+0.9);if(sheen>.965)col=C.sheen;else if(sheen>.88&&((x+y)&1))col=C.sheen2;}
        rect(ctx,CX+x,CY+y,1,1,col);
      }
    }
    function drawArm() {
      const t=tip(),c=hover?accent:C.arm,top={x:P.x,y:P.y-6};
      line(ctx,P.x+1,P.y+1,t.x+2,t.y+2+h*.6,'rgba(0,0,0,.35)',2);
      rect(ctx,P.x-1,P.y-6,3,6,'#8f8b9c');rect(ctx,P.x-1,P.y-6,1,6,'#c9c6d2');
      const cwx=top.x-7*Math.cos(a),cwy=top.y-7*Math.sin(a)*K;
      rect(ctx,cwx-2,cwy-2,5,4,'#4a4858');rect(ctx,cwx-2,cwy-2,5,1,'#7d7a8a');
      line(ctx,top.x,top.y+1,t.x,t.y-h+1,C.armD);line(ctx,top.x,top.y,t.x,t.y-h,c);
      rect(ctx,t.x-2,t.y-h-1,5,3,c);rect(ctx,t.x,t.y-h+1,1,Math.max(1,h-1),'#f0a94a');rect(ctx,P.x,P.y-7,1,1,'#fff');
    }
    function drawNotes(dt) {
      if(playing&&volume>0&&omega>2){noteT+=dt;if(noteT>.75){noteT=0;notes.push({x:110+Math.random()*30,y:34,t:0,c:Math.random()<.5?accent:'#e9dcc4'});}}
      notes=notes.filter(n=>n.t<3);
      notes.forEach(n=>{n.t+=dt;const x=Math.round(n.x+Math.sin(n.t*3)*3),y=Math.round(n.y-n.t*9);
        if(n.t>2.2&&((Math.floor(n.t*10))&1))return;
        NOTE.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='#')rect(ctx,x+i,y+j,1,1,n.c);}));});
    }
    function drawVolume() {
      const y=60+Math.round((1-volume)*27);
      if(volumeActive)rect(ctx,164,y-1,7,5,accent);
      rect(ctx,165,y,5,3,volume===0?'#8f8b9c':'#d9d6e0');rect(ctx,166,y,3,1,'#fff3c4');
    }
    let frame=0,prev=0;
    function draw(now) {
      const dt=prev?Math.min(.05,(now-prev)/1000):0;prev=now;
      const target=playing?PLAY:REST;
      if(motion.matches)labelAmount=playing?1:0;
      else {
        if(playing)monsterTime+=dt;
        labelAmount+=((playing?1:0)-labelAmount)*(1-Math.exp(-dt*(playing?.7:1.2)));
        if(Math.abs((playing?1:0)-labelAmount)<.001)labelAmount=playing?1:0;
      }
      if(motion.matches){a=target;h=playing?2:4;omega=0;notes=[];}
      else{
        a+=(target-a)*Math.min(1,dt*3);
        const moving=Math.abs(target-a)>.02;
        h+=((moving?7:playing?2:4)-h)*Math.min(1,dt*6);
        omega+=((playing?3.5:0)-omega)*Math.min(1,dt*(playing?1.5:3));rot+=omega*dt;
      }
      ctx.clearRect(0,0,W,H);ctx.drawImage(deck,0,0);
      drawDemogorgon(42,130,5,56,30,true);
      drawRecord();
      rect(ctx,24,108,3,3,playing||loading?accent:'#3a4a3c');
      if(playing)rect(ctx,24,108,1,1,'#e8ffe9');
      drawArm();drawVolume();
      drawDemogorgon(37,139,8,17,102);
      if(!motion.matches)drawNotes(dt);
      // Let the motor settle, then stop rendering when paused or offscreen.
      if(visible&&!document.hidden&&!motion.matches&&(playing||Math.abs(target-a)>.001||omega>.001||notes.length||labelAmount>.001))frame=requestAnimationFrame(draw);
      else{frame=0;prev=0;}
    }
    function redraw() { if(!frame)frame=requestAnimationFrame(draw); }


    function suspend() {
      cancelAnimationFrame(frame); frame = 0; prev = 0;
    }
    function onVisibilityChange() {
      if (document.hidden) suspend();
      else redraw();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) redraw();
      else suspend();
    });
    observer.observe(canvas);
    motion.addEventListener('change', redraw);
    document.addEventListener('visibilitychange', onVisibilityChange);
    // A mounted deck starts in the shared player's current pose, without replaying the needle drop.
    draw(0);
    return {
      update(next) {
        if (next.playing !== undefined) playing = next.playing;
        if (next.loading !== undefined) loading = next.loading;
        if (next.volume !== undefined) volume = next.volume;
        if (next.hover !== undefined) hover = next.hover;
        if (next.volumeActive !== undefined) volumeActive = next.volumeActive;
        if (next.accent !== undefined) accent = next.accent;
        if (visible && !document.hidden) redraw();
      },
      dispose() {
        suspend();
        observer.disconnect();
        motion.removeEventListener('change', redraw);
        document.removeEventListener('visibilitychange', onVisibilityChange);
      },
    };
}
