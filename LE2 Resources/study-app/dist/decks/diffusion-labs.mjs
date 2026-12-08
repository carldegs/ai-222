export function diffusionLabMarkup(name) {
  if (name === 'dynamics') {
    return `<section class="tutor-lab" data-diffusion-lab="dynamics" aria-labelledby="diffusion-dynamics-title">
      <h4 id="diffusion-dynamics-title">Start together and compare the paths</h4>
      <p>The two runs start at X₀ = 0 and use the same constant drift, u = 1. Set σ to zero to recover the ODE. Increase it to see two reproducible Brownian trajectories separate.</p>
      <div class="lab-controls">
        <label for="diffusion-sigma">Diffusion coefficient σ</label>
        <select id="diffusion-sigma"><option value="0">0</option><option value="0.5">1/2</option><option value="1" selected>1</option><option value="1.5">3/2</option></select>
        <label for="diffusion-draws">Noise draws</label>
        <select id="diffusion-draws"><option value="0">Pair 1</option><option value="1">Pair 2</option></select>
      </div>
      <div class="lab-plot"><canvas width="640" height="270" aria-hidden="true" style="display:block;width:100%;height:auto"></canvas></div>
      <p><output for="diffusion-sigma diffusion-draws"></output></p>
      <p>The dashed line is Euler with no added noise. Green and ochre show the two stochastic runs. Each step uses h = 1/16.</p>
    </section>`;
  }
  if (name === 'conditional') {
    return `<section class="tutor-lab" data-diffusion-lab="conditional" aria-labelledby="diffusion-conditional-title">
      <h4 id="diffusion-conditional-title">See two velocity targets at a shared position</h4>
      <p>Path A goes from −2 to 2. Path B goes from 2 to −2. Move t to their intersection, then compare the target slopes. For this toy crossing, give both paths equal posterior weight.</p>
      <div class="lab-controls">
        <label for="diffusion-time">Path time t</label>
        <input id="diffusion-time" type="range" min="0" max="1" step="0.25" value="0.5">
      </div>
      <div class="lab-plot"><canvas width="640" height="270" aria-hidden="true" style="display:block;width:100%;height:auto"></canvas></div>
      <p><output for="diffusion-time"></output></p>
      <p>Path A is green and path B is ochre. The conditional target is the slope of the chosen path. At the shared state, squared regression returns the posterior-weighted mean.</p>
    </section>`;
  }
  return '';
}

const green = '#295d4e';
const ochre = '#a2652c';

function plot(canvas, series, limits, markerTime) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const [low,high] = limits;
  const left = 55;
  const right = canvas.width - 25;
  const top = 24;
  const bottom = canvas.height - 42;
  const x = t => left + t * (right-left);
  const y = value => bottom - (value-low)/(high-low)*(bottom-top);

  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#455a50';
  ctx.strokeStyle = '#b5c0b5';
  ctx.textAlign = 'right';
  for (let tick=Math.ceil(low); tick<=Math.floor(high); tick++) {
    ctx.beginPath();
    ctx.moveTo(left,y(tick));
    ctx.lineTo(right,y(tick));
    ctx.stroke();
    ctx.fillText(tick,left-8,y(tick)+5);
  }
  ctx.textAlign = 'center';
  for (const tick of [0,0.25,0.5,0.75,1]) ctx.fillText(tick,x(tick),bottom+19);
  ctx.fillText('Time',x(0.5),bottom+37);

  if (markerTime !== undefined) {
    ctx.beginPath();
    ctx.moveTo(x(markerTime),top);
    ctx.lineTo(x(markerTime),bottom);
    ctx.stroke();
  }

  for (const {values,color,dashed} of series) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = dashed ? 2 : 3;
    if (dashed) ctx.setLineDash([6,5]);
    ctx.beginPath();
    ctx.moveTo(x(0),y(values[0]));
    values.slice(1).forEach((value,index)=>ctx.lineTo(x((index+1)/(values.length-1)),y(value)));
    ctx.stroke();
    if (markerTime !== undefined) {
      const value = values[0] + markerTime * (values[1]-values[0]);
      ctx.beginPath();
      ctx.arc(x(markerTime),y(value),5,0,2*Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }
}

function gaussianDraws(seed) {
  let state = seed;
  function uniform() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0)+0.5)/2**32;
  }
  return Array.from({length:16},()=>Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform()));
}

function samples(draws, sigma) {
  const path = [0];
  for (const draw of draws) path.push(path.at(-1)+1/16+sigma*draw/4);
  return path;
}

export function mountDiffusionLabs(root) {
  const dynamics = root.querySelector('[data-diffusion-lab="dynamics"]');
  if (dynamics) {
    const sigma = dynamics.querySelector('#diffusion-sigma');
    const pairs = dynamics.querySelector('#diffusion-draws');
    const output = dynamics.querySelector('output');
    const canvas = dynamics.querySelector('canvas');
    const steady = Array.from({length:17},(_,i)=>i/16);
    const drawPairs = [[113,293],[172,531]].map(pair=>pair.map(gaussianDraws));
    const envelope = drawPairs.flatMap(pair=>pair.flatMap(draws=>samples(draws,1.5)));
    const limits = [Math.floor(Math.min(...envelope,0))-0.15,Math.ceil(Math.max(...envelope,1))+0.15];
    function updateDynamics() {
      const scale = Number(sigma.value);
      const [a,b] = drawPairs[Number(pairs.value)].map(draws=>samples(draws,scale));
      plot(canvas,[{values:b,color:ochre},{values:a,color:green},{values:steady,color:'#53665b',dashed:true}],limits);
      output.value = `Euler endpoint = 1.00 · Run A = ${a.at(-1).toFixed(2)} · Run B = ${b.at(-1).toFixed(2)}`;
    }
    dynamics.addEventListener('change',updateDynamics);
    updateDynamics();
  }

  const conditional = root.querySelector('[data-diffusion-lab="conditional"]');
  if (conditional) {
    const time = conditional.querySelector('#diffusion-time');
    const output = conditional.querySelector('output');
    const canvas = conditional.querySelector('canvas');
    function updateConditional() {
      const t = time.valueAsNumber;
      plot(canvas,[{values:[-2,2],color:green},{values:[2,-2],color:ochre}],[-2.25,2.25],t);
      const crossing = t === 0.5 ? ' · Shared state: mean target = 0' : ' · The paths are at different states';
      output.value = `t = ${t} · A: x = ${-2+4*t}, velocity = 4 · B: x = ${2-4*t}, velocity = −4${crossing}`;
    }
    time.addEventListener('input',updateConditional);
    updateConditional();
  }
}
