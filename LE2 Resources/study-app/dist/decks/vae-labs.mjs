export function vaeLabMarkup(name) {
  if (name !== 'reparameterization') return '';
  return `<section class="tutor-lab" data-vae-lab aria-labelledby="vae-lab-title">
    <h4 id="vae-lab-title">Move one reparameterized sample</h4>
    <p>The curve is the approximate posterior for one coordinate. The dot shows where a specific noise draw lands. Keep ε fixed while changing μ or σ to see how the sample moves.</p>
    <div class="lab-controls"><label for="vae-mean">Mean μ</label><input id="vae-mean" type="range" min="-2" max="2" step="0.5" value="1"></div>
    <div class="lab-controls"><label for="vae-scale">Standard deviation σ</label><input id="vae-scale" type="range" min="0.5" max="2" step="0.5" value="1"></div>
    <div class="lab-controls"><label for="vae-noise">Noise draw ε</label><input id="vae-noise" type="range" min="-2" max="2" step="0.5" value="-1"></div>
    <div class="lab-plot"><canvas width="600" height="190" aria-hidden="true" style="display:block;width:100%;height:auto"></canvas></div>
    <p><output for="vae-mean vae-scale vae-noise">μ = 1 · σ = 1 · ε = −1 · z = 0</output></p>
    <p>Try moving ε through zero. At zero, the sample stays at the mean even as you widen the curve.</p>
  </section>`;
}

function drawPosterior(canvas, mean, scale, sample) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const axisY = canvas.height - 30;
  const left = 25;
  const right = canvas.width - left;
  const position = value => left + ((value + 8) / 16) * (right - left);
  const densityY = value => axisY - (axisY - 15) *
    Math.exp(-0.5 * ((value - mean) / scale) ** 2) / (scale * Math.sqrt(2 * Math.PI));

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#7b897e';
  ctx.beginPath();
  ctx.moveTo(left, axisY);
  ctx.lineTo(right, axisY);
  ctx.stroke();

  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#455a50';
  ctx.textAlign = 'center';
  for (const tick of [-8, -4, 0, 4, 8]) {
    const x = position(tick);
    ctx.beginPath();
    ctx.moveTo(x, axisY - 4);
    ctx.lineTo(x, axisY + 4);
    ctx.stroke();
    ctx.fillText(tick, x, axisY + 20);
  }

  ctx.strokeStyle = '#295d4e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(position(-8), densityY(-8));
  for (let i = 1; i <= 160; i++) {
    const value = -8 + i / 10;
    ctx.lineTo(position(value), densityY(value));
  }
  ctx.stroke();

  const meanX = position(mean);
  ctx.save();
  ctx.strokeStyle = '#7b897e';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(meanX, axisY);
  ctx.lineTo(meanX, densityY(mean));
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#a2652c';
  ctx.beginPath();
  ctx.arc(position(sample), densityY(sample), 5, 0, 2 * Math.PI);
  ctx.fill();
  ctx.lineWidth = 1;
}

export function mountVaeLabs(root) {
  const lab = root.querySelector('[data-vae-lab]');
  if (!lab) return;
  const mean = lab.querySelector('#vae-mean');
  const scale = lab.querySelector('#vae-scale');
  const noise = lab.querySelector('#vae-noise');
  const canvas = lab.querySelector('canvas');
  const output = lab.querySelector('output');

  function update() {
    const mu = mean.valueAsNumber;
    const sigma = scale.valueAsNumber;
    const epsilon = noise.valueAsNumber;
    const z = mu + sigma * epsilon;
    output.value = `μ = ${mu} · σ = ${sigma} · ε = ${epsilon} · z = ${z}`;
    drawPosterior(canvas, mu, sigma, z);
  }

  lab.addEventListener('input', update);
  update();
}
