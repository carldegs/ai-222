export function flowLabMarkup(name) {
  if (name !== 'density') return '';
  return `<section class="tutor-lab" data-flow-lab aria-labelledby="flow-lab-title">
    <h4 id="flow-lab-title">Stretch an interval without changing its probability</h4>
    <p>The base X is uniform on [0, 1]. Change the scale in Y = aX. The green region follows the base interval [0.25, 0.5] into the data space.</p>
    <div class="lab-controls"><label for="flow-scale">Generative scale a</label>
      <select id="flow-scale">
        <option value="-2">−2</option><option value="-1">−1</option><option value="-0.5">−1/2</option>
        <option value="0.5">1/2</option><option value="1">1</option><option value="2" selected>2</option>
      </select>
    </div>
    <div class="lab-plot"><canvas width="640" height="254" aria-hidden="true" style="display:block;width:100%;height:auto"></canvas></div>
    <p><output for="flow-scale">Y support [0, 2] · density 0.5 · mapped interval [0.5, 1] · probability 0.25</output></p>
    <p>Compare a = 2 and a = −2. The reflection reverses the interval endpoints and leaves the density height unchanged.</p>
  </section>`;
}

function drawDensities(canvas, scale) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const left = 26;
  const right = canvas.width - left;
  const position = value => left + ((value + 2.5) / 5) * (right - left);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '17px system-ui, sans-serif';

  function drawRow(title, axis, low, high, density, selectedLow, selectedHigh) {
    const height = density * 29;
    ctx.fillStyle = '#455a50';
    ctx.textAlign = 'left';
    ctx.fillText(title, left, axis - 68);

    ctx.fillStyle = '#c9d9cc';
    ctx.fillRect(position(low), axis - height, position(high) - position(low), height);
    ctx.fillStyle = '#538775';
    ctx.fillRect(position(selectedLow), axis - height, position(selectedHigh) - position(selectedLow), height);

    ctx.textAlign = 'center';
    ctx.strokeStyle = '#738078';
    ctx.beginPath();
    ctx.moveTo(left, axis);
    ctx.lineTo(right, axis);
    for (const tick of [-2,-1,0,1,2]) {
      const x = position(tick);
      ctx.moveTo(x, axis);
      ctx.lineTo(x, axis + 5);
      ctx.fillStyle = '#455a50';
      ctx.fillText(tick, x, axis + 23);
    }
    ctx.stroke();
  }

  drawRow('Base density', 98, 0, 1, 1, 0.25, 0.5);
  drawRow('Transformed density', 222, Math.min(0, scale), Math.max(0, scale), 1 / Math.abs(scale),
    Math.min(0.25 * scale, 0.5 * scale), Math.max(0.25 * scale, 0.5 * scale));
}

export function mountFlowLabs(root) {
  const lab = root.querySelector('[data-flow-lab]');
  if (!lab) return;
  const control = lab.querySelector('#flow-scale');
  const output = lab.querySelector('output');
  const canvas = lab.querySelector('canvas');

  function update() {
    const scale = Number(control.value);
    const lower = Math.min(0, scale);
    const upper = Math.max(0, scale);
    const lowMapped = Math.min(0.25 * scale, 0.5 * scale);
    const highMapped = Math.max(0.25 * scale, 0.5 * scale);
    const density = 1 / Math.abs(scale);
    const probability = (highMapped - lowMapped) * density;
    output.value = `Y support [${lower}, ${upper}] · density ${density} · mapped interval [${lowMapped}, ${highMapped}] · probability ${probability}`;
    drawDensities(canvas, scale);
  }

  control.addEventListener('change', update);
  update();
}
