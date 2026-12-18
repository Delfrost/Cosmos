'use client';

import { useEffect, useRef, useState } from 'react';
import { Gamepad2 } from 'lucide-react';
import SceneLens from '@/components/layout/SceneLens';
import styles from '@/app/service-scenes.module.css';

export default function SpaceShooterGame() {
  const [playing, setPlaying] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const input = useRef<Record<string, boolean>>({});
  const fireQueued = useRef(false);

  useEffect(() => {
    if (!playing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const ctx = context;
    canvas.focus({ preventScroll: true });
    let W = canvas.width  = canvas.offsetWidth;
    let H = canvas.height = canvas.offsetHeight;

    /* ── State ── */
    const keys = input.current;
    let score = 0, lives = 3, level = 1, gameOver = false, scoreFlash = 0;
    let spawnTimer = 0, lastTime = performance.now(), raf = 0;

    const ship = { x: W/2, y: H/2, vx: 0, vy: 0, angle: -Math.PI/2, r: 13, cooldown: 0, invincible: 0 };

    interface Bullet   { x:number; y:number; vx:number; vy:number; life:number }
    interface Rock     { x:number; y:number; vx:number; vy:number; r:number; rot:number; drot:number; hp:number; pts:number; shape:number[] }
    interface Spark    { x:number; y:number; vx:number; vy:number; life:number; maxLife:number; color:string; r:number }

    const bullets: Bullet[] = [];
    const rocks:   Rock[]   = [];
    const sparks:  Spark[]  = [];

    /* Background stars */
    const stars = Array.from({ length: 140 }, () => ({
      x: Math.random()*W, y: Math.random()*H,
      r: Math.random()*1.2+0.2,
      a: Math.random()*0.5+0.08,
      t: Math.random()*Math.PI*2,
    }));


    /* ── Helpers ── */
    function makeRock(x:number, y:number, r:number): Rock {
      const cx = W/2, cy = H/2;
      const a  = Math.atan2(cy-y, cx-x) + (Math.random()-.5)*.8;
      const spd = .5 + Math.random()*.8 + level*.1;
      const n = 7+Math.floor(Math.random()*4);
      const shape = Array.from({length:n}, ()=> .62+Math.random()*.55);
      return { x, y, vx:Math.cos(a)*spd, vy:Math.sin(a)*spd, r, rot:0, drot:(Math.random()-.5)*.03, hp:r>30?2:1, pts:r>30?20:10, shape };
    }

    function spawnRock() {
      const side = Math.floor(Math.random()*4);
      let x=0,y=0;
      if      (side===0){x=Math.random()*W; y=-50;}
      else if (side===1){x=W+50; y=Math.random()*H;}
      else if (side===2){x=Math.random()*W; y=H+50;}
      else              {x=-50; y=Math.random()*H;}
      rocks.push(makeRock(x, y, 18+Math.random()*26));
    }

    function burst(x:number,y:number,n:number,color:string) {
      for(let i=0;i<n;i++){
        const a=Math.random()*Math.PI*2, s=.8+Math.random()*3.5;
        sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:30+Math.random()*40,maxLife:70,color,r:1+Math.random()*2});
      }
    }


    function resetGame() {
      score=0; lives=3; level=1; gameOver=false; spawnTimer=0;
      bullets.length=0; rocks.length=0; sparks.length=0;
      ship.x=W/2; ship.y=H/2; ship.vx=0; ship.vy=0;
      ship.angle=-Math.PI/2; ship.cooldown=0; ship.invincible=80;
    }

    function fire(angle: number) {
      if (ship.cooldown > 0) return;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      bullets.push({ x: ship.x + dx * 16, y: ship.y + dy * 16, vx: dx * 11, vy: dy * 11, life: 55 });
      ship.cooldown = 9;
    }

    /* ── Draw ship ── */
    function drawShip() {
      if(ship.invincible>0 && Math.floor(ship.invincible/5)%2===0) return;
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(ship.angle+Math.PI/2);

      const thrusting = keys['ArrowUp']||keys['KeyW'];

      if(thrusting){
        // Flame
        const flen=8+Math.random()*12;
        ctx.beginPath(); ctx.moveTo(-4,10); ctx.lineTo(0,10+flen); ctx.lineTo(4,10);
        ctx.strokeStyle=`rgba(101,195,248,${.6+Math.random()*.4})`; ctx.lineWidth=2;
        ctx.stroke();
      }

      // Hull
      ctx.beginPath();
      ctx.moveTo(0,-14); ctx.lineTo(-10,10); ctx.lineTo(-4,6); ctx.lineTo(0,8); ctx.lineTo(4,6); ctx.lineTo(10,10);
      ctx.closePath();
      ctx.strokeStyle='#a8c2ff'; ctx.lineWidth=2;
      ctx.stroke();

      // Cockpit
      ctx.beginPath(); ctx.arc(0,-4,3.5,0,Math.PI*2);
      ctx.fillStyle='rgba(139,206,250,.45)'; ctx.fill();
      ctx.restore();
    }

    /* ── Draw rock ── */
    function drawRock(r: Rock) {
      ctx.save(); ctx.translate(r.x,r.y); ctx.rotate(r.rot);
      ctx.beginPath();
      const n=r.shape.length;
      for(let i=0;i<n;i++){
        const a=(i/n)*Math.PI*2;
        const rv=r.r*r.shape[i];
        if(i===0) ctx.moveTo(Math.cos(a)*rv, Math.sin(a)*rv);
        else      ctx.lineTo(Math.cos(a)*rv, Math.sin(a)*rv);
      }
      ctx.closePath();
      ctx.fillStyle = r.hp>1 ? 'rgba(29,61,89,.65)' : 'rgba(12,35,55,.45)';
      ctx.strokeStyle= r.hp>1 ? 'rgba(129,195,248,.65)' : 'rgba(99,156,211,.56)';
      ctx.lineWidth=r.hp>1?1.8:1.2;
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    /* ── Input ── */
    const resetInput=()=>{
      for(const key of Object.keys(keys)) keys[key]=false;
      fireQueued.current = false;
    };
    const onKD=(e:KeyboardEvent)=>{
      if (!['ArrowLeft','ArrowRight','ArrowUp','KeyA','KeyD','KeyW','Space'].includes(e.code)) return;
      e.preventDefault();
      if (e.code === 'Space' && !e.repeat) fireQueued.current = true;
      keys[e.code]=true;
    };
    const onKU=(e:KeyboardEvent)=>{ keys[e.code]=false; };
    const onCK=(e:MouseEvent)=>{
      if(gameOver){ resetGame(); return; }
      const rect=canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * W / rect.width;
      const y = (e.clientY - rect.top) * H / rect.height;
      fire(Math.atan2(y - ship.y, x - ship.x));
    };

    canvas.addEventListener('keydown',onKD);
    canvas.addEventListener('blur',resetInput);
    canvas.addEventListener('keyup',onKU);
    canvas.addEventListener('click',onCK);

    /* ── Main loop ── */
    function loop(now:number){
      const dt=Math.min((now-lastTime)/16.67,2.5); lastTime=now;
      ctx.clearRect(0,0,W,H);
      if (gameOver && fireQueued.current) {
        fireQueued.current = false;
        resetGame();
      }


      /* Stars */
      stars.forEach(s=>{
        s.t+=.018;
        ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(255,255,255,${s.a*(0.7+0.3*Math.sin(s.t))})`; ctx.fill();
      });

      if(!gameOver){
        /* ── Ship movement ── */
        const left  = keys['ArrowLeft']||keys['KeyA'];
        const right = keys['ArrowRight']||keys['KeyD'];
        const fwd   = keys['ArrowUp']||keys['KeyW'];
        const shoot = keys['Space'] || fireQueued.current;

        if(left)  ship.angle-=.055*dt;
        if(right) ship.angle+=.055*dt;
        if(fwd){  ship.vx+=Math.cos(ship.angle)*.28*dt; ship.vy+=Math.sin(ship.angle)*.28*dt; }
        ship.vx*=.975; ship.vy*=.975;
        const spd=Math.hypot(ship.vx,ship.vy);
        if(spd>7){ ship.vx=ship.vx/spd*7; ship.vy=ship.vy/spd*7; }
        ship.x+=ship.vx*dt; ship.y+=ship.vy*dt;
        // Wrap
        if(ship.x<-20)ship.x=W+20; if(ship.x>W+20)ship.x=-20;
        if(ship.y<-20)ship.y=H+20; if(ship.y>H+20)ship.y=-20;

        if(ship.cooldown>0)  ship.cooldown  -=dt;
        if(ship.invincible>0) ship.invincible-=dt;

        if(shoot && ship.cooldown<=0){
          fire(ship.angle);
          fireQueued.current = false;
        }

        /* ── Bullets ── */
        for(let i=bullets.length-1;i>=0;i--){
          const b=bullets[i];
          b.x+=b.vx*dt; b.y+=b.vy*dt; b.life-=dt;
          if(b.life<=0||b.x<-10||b.x>W+10||b.y<-10||b.y>H+10){bullets.splice(i,1);continue;}
          ctx.beginPath();
          ctx.moveTo(b.x - b.vx * 1.5, b.y - b.vy * 1.5);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = '#63c9ff';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#ddf7ff';
          ctx.fill();
        }

        /* ── Rocks ── */
        spawnTimer+=dt;
        const spawnRate=Math.max(50,140-level*14);
        if(spawnTimer>=spawnRate){ spawnRock(); spawnTimer=0; }
        level=1+Math.floor(score/200);

        for(let i=rocks.length-1;i>=0;i--){
          const rock=rocks[i];
          rock.x+=rock.vx*dt; rock.y+=rock.vy*dt; rock.rot+=rock.drot*dt;
          // Cull far rocks
          if(Math.hypot(rock.x-W/2,rock.y-H/2)>Math.max(W,H)+120){rocks.splice(i,1);continue;}
          drawRock(rock);

          /* Bullet collision */
          let hit=false;
          for(let j=bullets.length-1;j>=0;j--){
            const b=bullets[j];
            if(Math.hypot(b.x-rock.x,b.y-rock.y)<rock.r){
              bullets.splice(j,1); hit=true; rock.hp--;
              burst(b.x,b.y,5,'rgba(139,222,250,.9)');
              if(rock.hp<=0){
                score+=rock.pts; scoreFlash=28;
                burst(rock.x,rock.y,20,'rgba(129,205,248,.85)');
                if(rock.r>28){
                  for(let k=0;k<2;k++){
                    const nr=rock.r*.55;
                    const offs=(Math.random()-.5)*20;
                    rocks.push(makeRock(rock.x+offs,rock.y+offs,nr));
                  }
                }
                rocks.splice(i,1);
              }
              break;
            }
          }
          if(hit) continue;

          /* Ship collision */
          if(ship.invincible<=0 && Math.hypot(ship.x-rock.x,ship.y-rock.y)<ship.r+rock.r-6){
            lives--;
            ship.invincible=130;
            ship.vx=-rock.vx*2; ship.vy=-rock.vy*2;
            burst(ship.x,ship.y,24,'rgba(99,181,241,.8)');
            if(lives<=0){ burst(ship.x,ship.y,42,'rgba(167,218,250,.95)'); gameOver=true; }
          }
        }

        drawShip();
      }

      /* ── Sparks ── */
      for(let i=sparks.length-1;i>=0;i--){
        const s=sparks[i];
        s.x+=s.vx; s.y+=s.vy; s.vx*=.92; s.vy*=.92; s.life--;
        if(s.life<=0){sparks.splice(i,1);continue;}
        const a=s.life/s.maxLife;
        ctx.beginPath(); ctx.arc(s.x,s.y,s.r*a,0,Math.PI*2);
        ctx.fillStyle=s.color; ctx.globalAlpha=a; ctx.fill(); ctx.globalAlpha=1;
      }

      /* ── HUD ── */
      ctx.font='bold 14px "Fira Code",monospace';
      ctx.fillStyle=scoreFlash>0?'#9de4ff':'#a8bbdc';
      ctx.fillText(`SCORE  ${String(score).padStart(6,'0')}`, 16, 30);
      ctx.fillText(`LV ${level}`, W-72, 30);
      if(scoreFlash>0) scoreFlash--;

      // Lives icons
      for(let i=0;i<lives;i++){
        ctx.save(); ctx.translate(16+i*24,52); ctx.rotate(-Math.PI/2);
        ctx.beginPath(); ctx.moveTo(0,-7); ctx.lineTo(-5,6); ctx.lineTo(0,3); ctx.lineTo(5,6); ctx.closePath();
        ctx.strokeStyle='rgba(129,195,248,.65)'; ctx.lineWidth=1.4; ctx.stroke();
        ctx.restore();
      }


      /* ── Game Over overlay ── */
      if(gameOver){
        ctx.fillStyle='rgba(7,7,10,.85)'; ctx.fillRect(0,0,W,H);
        ctx.textAlign='center';
        ctx.font='bold 42px "Unbounded",sans-serif';
        ctx.fillStyle='#a8c2ff';
        ctx.fillText('Game over', W/2, H/2-28);
        ctx.font='16px "Fira Code",monospace';
        ctx.fillStyle='rgba(129,195,248,.85)';
        ctx.fillText(`FINAL SCORE: ${score}`, W/2, H/2+18);
        ctx.font='11px "Fira Code",monospace';
        ctx.fillStyle='#a8bbdc';
        ctx.fillText('Press Space or tap the game to play again', W/2, H/2+52);
        ctx.textAlign='left';
      }

      raf=requestAnimationFrame(loop);
    }

    raf=requestAnimationFrame(loop);

    const resize=()=>{
      W=canvas.width=canvas.offsetWidth; H=canvas.height=canvas.offsetHeight;
    };
    window.addEventListener('resize',resize);

    return ()=>{
      cancelAnimationFrame(raf);
      canvas.removeEventListener('keydown',onKD);
      canvas.removeEventListener('blur',resetInput);
      resetInput();
      canvas.removeEventListener('keyup',onKU);
      canvas.removeEventListener('click',onCK);
      window.removeEventListener('resize',resize);
    };
  }, [playing]);

  return (
    <figure className={`preview liquid-glass ${styles.flightDeck}`}>
      <figcaption className="preview-header"><Gamepad2 size={18} aria-hidden="true" /> Playable demo · Space shooter</figcaption>
      <SceneLens />
      <div className="preview-game">
        {playing
          ? <canvas ref={canvasRef} tabIndex={0} aria-label="Space shooter game" aria-describedby="game-instructions" />
          : <button className="studio-button" type="button" onClick={() => setPlaying(true)}>Play demo</button>}
      </div>
      {playing && (
        <div className="preview-game-controls">
          {([['Turn left', 'ArrowLeft'], ['Thrust', 'ArrowUp'], ['Turn right', 'ArrowRight'], ['Fire', 'Space']] as const).map(([label, key]) => (
            <button key={key} type="button" onPointerDown={(event) => {
              event.preventDefault();
              event.currentTarget.setPointerCapture(event.pointerId);
              input.current[key] = true;
              if (key === 'Space') fireQueued.current = true;
            }} onPointerUp={() => { input.current[key] = false; }}
              onLostPointerCapture={() => { input.current[key] = false; }}
              onKeyDown={(event) => {
                if (event.key !== ' ' && event.key !== 'Enter') return;
                event.preventDefault();
                input.current[key] = true;
                if (key === 'Space' && !event.repeat) fireQueued.current = true;
              }}
              onKeyUp={() => { input.current[key] = false; }}
              onBlur={() => { input.current[key] = false; }}
              onClick={event => { if (key === 'Space' && event.detail === 0) fireQueued.current = true; }}
            >{label}</button>
          ))}
          <button type="button" onClick={() => setPlaying(false)}>Stop</button>
        </div>
      )}
      <p id="game-instructions" className="preview-caption">Arrow keys to steer and thrust, Space to fire. Click or tap the flight area to aim and fire.</p>
    </figure>
  );
}
