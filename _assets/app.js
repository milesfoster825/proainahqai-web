const levels = [{"name": "First Light", "start": [0, 4], "end": [9, 2], "mirrors": [[3, 4, 0], [3, 1, 0], [7, 1, 1], [7, 5, 0], [9, 5, 1]], "blocks": [[1, 3], [5, 2], [6, 3], [8, 1]], "color": "#32dfff"},
{"name": "Double Back", "start": [0, 2], "end": [2, 4], "mirrors": [[5, 2, 0], [5, 5, 1], [8, 5, 1], [8, 1, 1], [2, 1, 1]], "blocks": [[1, 4], [3, 3], [7, 3], [9, 3]], "color": "#a889ff"},
{"name": "Split Decision", "start": [0, 5], "end": [9, 2], "mirrors": [[2, 5, 0], [2, 1, 1], [6, 1, 0], [6, 4, 1], [9, 4, 1]], "blocks": [[4, 2], [5, 3], [7, 3], [8, 2]], "color": "#ff9860"},
{"name": "High Wire", "start": [0, 3], "end": [9, 3], "mirrors": [[3, 3, 0], [3, 5, 0], [8, 5, 0], [8, 1, 0], [5, 1, 0], [5, 3, 0]], "blocks": [[1, 1], [4, 2], [7, 4], [6, 2]], "color": "#44efbd"},
{"name": "Inside Out", "start": [0, 1], "end": [6, 2], "mirrors": [[8, 1, 0], [8, 5, 1], [2, 5, 0], [2, 3, 0], [6, 3, 1]], "blocks": [[1, 2], [4, 4], [7, 2], [9, 4]], "color": "#ff74b5"},
{"name": "Switchback", "start": [0, 5], "end": [5, 2], "mirrors": [[9, 5, 1], [9, 1, 1], [3, 1, 1], [3, 4, 1], [7, 4, 1], [7, 2, 0]], "blocks": [[1, 3], [4, 3], [6, 3], [8, 2]], "color": "#64aeff"},
{"name": "Side Step", "start": [0, 2], "end": [3, 1], "mirrors": [[2, 2, 0], [2, 5, 0], [5, 5, 1], [5, 1, 0], [8, 1, 0], [8, 4, 0], [3, 4, 0]], "blocks": [[1, 4], [6, 2], [7, 3], [9, 3]], "color": "#ffca52"},
{"name": "Folded Path", "start": [0, 4], "end": [4, 3], "mirrors": [[8, 4, 1], [8, 1, 1], [2, 1, 1], [2, 5, 0], [6, 5, 0], [6, 2, 0], [4, 2, 1]], "blocks": [[1, 3], [3, 3], [5, 3], [7, 3]], "color": "#85e763"},
{"name": "Last Signal", "start": [0, 3], "end": [6, 2], "mirrors": [[9, 3, 0], [9, 5, 1], [1, 5, 1], [1, 1, 1], [7, 1, 1], [7, 4, 1], [4, 4, 0], [4, 2, 1]], "blocks": [[2, 2], [3, 2], [5, 6], [8, 2]], "color": "#fa7777"}];
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const read = key => { try { return localStorage.getItem('pa.'+key); } catch { return null; } };
function save(key,value) { try { localStorage.setItem('pa.'+key,value); } catch {} }
const scores = levels.map((_,i)=>Number(read(i)) || 0);
function record(){ $('#record').textContent = scores.filter(Boolean).length+' / 9'; }
record();
let audio, sound = read('sound')==='true';
function tone(hz){
  if (!sound || !window.AudioContext) return;
  try {
    audio ||= new AudioContext();
    const osc=audio.createOscillator(), gain=audio.createGain();
    osc.frequency.value=hz;
    gain.gain.value=.06;
    gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.19);
    osc.connect(gain).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime+.2);
  } catch {}
}
$('#sound').setAttribute('aria-pressed',sound);
$('#sound').onclick=e=>{
  sound=!sound; save('sound',sound);
  e.currentTarget.setAttribute('aria-pressed',sound); tone(660);
};
$('#menu').onclick=e=>e.currentTarget.setAttribute('aria-expanded',$('#nav').classList.toggle('open'));
$('#nav').onclick=()=>{ $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded',false); };

function trace(l, mirrors){
  let [x,y]=l.start, dx=1,dy=0;
  const path=[[x,y]], hit=[];
  for(let n=0;n<200;n++){
    x+=dx; y+=dy;
    if(x<0||x>10||y<0||y>6||l.blocks.some(([a,b])=>x===a&&y===b)){
      path.push([x-dx*.4,y-dy*.4]); break;
    }
    if(x===l.end[0]&&y===l.end[1]) return {path:[...path,[x,y]],hit,won:true};
    const i=mirrors.findIndex(([a,b])=>x===a&&y===b);
    if(i>=0){
      hit.push(i); path.push([x,y]);
      [dx,dy]=mirrors[i][2]?[dy,dx]:[-dy,-dx];
    }
  }
  return {path,hit,won:false};
}

function draw(canvas,l,mirrors,result){
  const c=canvas.getContext('2d'), scale=canvas.width/1100;
  c.setTransform(scale,0,0,scale,0,0);
  const bg=c.createRadialGradient(520,320,0,520,320,680);
  bg.addColorStop(0,'#12294a'); bg.addColorStop(1,'#061329');
  c.fillStyle=bg;c.fillRect(0,0,1100,700);
  function line(points,color,width,blur=0){
    c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));
    c.lineWidth=width;c.strokeStyle=color;c.shadowColor=l.color;c.shadowBlur=blur*scale;c.stroke();c.shadowBlur=0;
  }
  for(let x=0;x<=1100;x+=100)line([[x,0],[x,700]],'#203652',1);
  for(let y=0;y<=700;y+=100)line([[0,y],[1100,y]],'#203652',1);
  c.fillStyle='#49607b';
  for(let x=100;x<1100;x+=100)for(let y=100;y<700;y+=100)c.fillRect(x-2,y-2,4,4);
  function at([x,y],paint){c.save();c.translate(x*100+50,y*100+50);paint();c.restore();}
  function box(w,h,r,fill,border){
    c.beginPath();c.roundRect(-w/2,-h/2,w,h,r);c.fillStyle=fill;c.fill();
    if(border){c.strokeStyle=border;c.lineWidth=2;c.stroke();}
  }
  function ring(r,color,width){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function glow(color,r){
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color+'99');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);
  }
  l.blocks.forEach(p=>at(p,()=>{
    box(78,78,10,'#223753','#435873');c.clip();
    for(let i=-80;i<=80;i+=19)line([[i-45,45],[i+45,-45]],'#324965',8);
  }));
  const beam=result.path.map(([x,y])=>[x*100+50,y*100+50]);
  c.lineJoin='round'; c.lineCap='round';
  line(beam,l.color+'45',23,30);line(beam,l.color,9,16);line(beam,'#ffffff',3);
  mirrors.forEach((p,i)=>at(p,()=>{
    const lit=result.hit.includes(i);
    box(79,79,16,'#172d4799',lit?l.color+'99':'#455c79');
    c.rotate(p[2]?Math.PI/4:-Math.PI/4);
    box(91,19,6,'#526e90','#92adcc');
    box(88,11,4,'#e1efff');line([[-40,-4],[40,-4]],'white',3);
    if(lit){glow(l.color,50);ring(5,'white',7);}
  }));
  at(l.start,()=>{
    glow(l.color,84);box(62,66,12,'#102038',l.color);box(45,48,7,l.color+'40');
    c.fillStyle='white';c.beginPath();c.moveTo(-7,-13);c.lineTo(12,0);c.lineTo(-7,13);c.fill();
    line([[30,-13],[30,13]],'white',5,10);
  });
  at(l.end,()=>{
    glow('#ffaa15',88);ring(35,'#ffc635',5);ring(23,'#ffb115',3);ring(7,'#ffda56',13);
    if(result.won)ring(44,'white',4);
  });
}

if($('#board')){
  let id=0,l,mirrors,history,result,page=0;
  const cards=all('.card'), buttons=all('.options button'), home=document.body.classList.contains('index');
  const label=i=>['Easy','Medium','Hard'][Math.floor(i/3)];
  function gallery(){
    cards.forEach((card,i)=>{
      card.hidden=home && Math.floor(i/3)!==page;
      card.setAttribute('aria-pressed',i===id);
      $('em' + '[data-level="'+i+'"]').textContent=scores[i]?'✓ '+scores[i]+' moves':label(i);
    });
  }
  cards.forEach((card,i)=>{
    const level=levels[i];
    card.querySelector('em').dataset.level=i;
    draw(card.querySelector('canvas'),level,level.mirrors,trace(level,level.mirrors));
    card.onclick=()=>{
      load(i); $('#studio').scrollIntoView({block:'start'});
      $('#mirrors button').focus({preventScroll:true});
    };
  });
  if(home){
    $('#prev').onclick=()=>{page=(page+2)%3;gallery();};
    $('#more').onclick=()=>{page=(page+1)%3;gallery();};
  }
  function render(){
    result=trace(l,mirrors);
    draw($('#board'),l,mirrors,result);
    $('#moves').textContent=history.length;
    $('#undo').disabled=!history.length;
    $('#win').hidden=!result.won;
    $('#hint').disabled=result.won;
    all('#mirrors button').forEach((b,i)=>{
      b.classList.remove('hint');
      b.disabled=result.won;
      b.setAttribute('aria-label','Mirror '+(i+1)+', '+(mirrors[i][2]?'descending':'ascending')+(result.hit.includes(i)?', lit':''));
    });
    $('#status').textContent=history.length+' moves. '+result.hit.length+' reflections.';
    if(result.won){
      scores[id]=Math.min(scores[id]||Infinity,history.length); save(id,scores[id]);
      record();gallery();tone(880);
      $('#win span').textContent=history.length+' moves · Best '+scores[id];
      $('#status').textContent='Circuit complete in '+history.length+' moves.';
      $('#win button').focus({preventScroll:true});
    }
    $('#best').textContent=scores[id]||'—';
  }
  function load(i){
    id=i;l=levels[id];page=Math.floor(i/3);
    mirrors=l.mirrors.map(p=>[...p]);history=[];
    $('#name').textContent=l.name;$('#number').textContent='LEVEL 0'+(i+1)+' / 09';
    $('#badge').textContent=label(i);
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===page));
    $('#mirrors').replaceChildren();
    mirrors.forEach(([x,y],j)=>{
      const b=document.createElement('button');
      b.style.left=x*100/11+'%';b.style.top=y*100/7+'%';
      b.onclick=()=>{history.push(j);mirrors[j][2]^=1;tone(420);render();};
      $('#mirrors').append(b);
    });
    gallery();render();
  }
  buttons.forEach((b,i)=>b.onclick=()=>load(i*3));
  all('.advance').forEach(b=>b.onclick=()=>load((id+1)%9));
  $('#reset').onclick=()=>load(id);
  $('#undo').onclick=()=>{if(history.length){mirrors[history.pop()][2]^=1;render();}};
  $('#hint').onclick=()=>{
    let best=[];
    for(let bits=1;bits<2**mirrors.length;bits++){
      const changed=[];
      const test=mirrors.map(([x,y,d],j)=>{
        const flip=(bits>>j)&1;
        if(flip)changed.push(j);
        return [x,y,d^flip];
      });
      if((!best.length||changed.length<best.length)&&trace(l,test).won)best=changed;
    }
    const i=best.find(j=>result.hit.includes(j))??best[0];
    all('#mirrors button')[i].classList.add('hint');
    $('#status').textContent='Turn mirror '+(i+1);
  };
  const studio=$('#studio');
  $('#expand').onclick=async()=>{
    if(document.fullscreenElement){await document.exitFullscreen().catch(()=>{});return;}
    if(!studio.classList.contains('wide')&&studio.requestFullscreen){
      try{await studio.requestFullscreen();return;}catch{}
    }
    studio.classList.toggle('wide');
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape')studio.classList.remove('wide');});
  load(0);
}
