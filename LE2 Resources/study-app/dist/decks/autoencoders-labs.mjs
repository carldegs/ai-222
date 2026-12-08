export function autoencoderLabMarkup() {
  return `<section class="tutor-lab" data-ae-lab aria-labelledby="ae-bottleneck-title">
    <h4 id="ae-bottleneck-title">What survives a one-number code?</h4>
    <p>The encoder keeps the average of two coordinates. The decoder repeats that average, so every reconstruction lies on the diagonal. The dashed segment shows what is lost.</p>
    <div class="lab-controls"><label for="ae-first-coordinate">First input coordinate</label>
      <input id="ae-first-coordinate" type="range" min="0" max="6" step="1" value="2">
    </div>
    <div class="lab-controls"><label for="ae-second-coordinate">Second input coordinate</label>
      <input id="ae-second-coordinate" type="range" min="0" max="6" step="1" value="4">
    </div>
    <div class="lab-plot"><canvas width="350" height="320" aria-hidden="true" style="display:block;max-width:100%;height:auto;margin:auto"></canvas></div>
    <p><output data-ae-bottleneck for="ae-first-coordinate ae-second-coordinate"></output></p>
    <p>Start at (2, 4). Predict what will move if you swap the coordinates to (4, 2). Then try (3, 3). Which input goes through this bottleneck exactly?</p>
  </section>`;
}

function plotProjection(canvas, first, second, code) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const x = value => 48 + 39 * value;
  const y = value => 255 - 39 * value;
  function segment(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x(x1), y(y1));
    ctx.lineTo(x(x2), y(y2));
    ctx.stroke();
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineWidth = 1;
  ctx.font = '14px system-ui';
  ctx.fillStyle = '#374b42';
  ctx.textAlign = 'center';
  for (let tick = 0; tick <= 6; tick++) {
    ctx.strokeStyle = '#d2dbd6';
    segment(tick, 0, tick, 6);
    segment(0, tick, 6, tick);
    ctx.fillText(tick, x(tick), y(0) + 17);
    ctx.fillText(tick, x(0) - 15, y(tick) + 5);
  }
  ctx.fillText('First coordinate', x(3), y(0) + 40);
  ctx.save();
  ctx.translate(15, y(3));
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('Second coordinate', 0, 0);
  ctx.restore();
  ctx.strokeStyle = '#487764';
  ctx.lineWidth = 2;
  segment(0, 0, 6, 6);
  ctx.strokeStyle = '#80512b';
  ctx.setLineDash([4, 3]);
  segment(first, second, code, code);
  ctx.setLineDash([]);
  ctx.strokeRect(x(code) - 7, y(code) - 7, 14, 14);
  ctx.fillStyle = '#284e64';
  ctx.beginPath();
  ctx.arc(x(first), y(second), 4, 0, 2 * Math.PI);
  ctx.fill();
}

export function mountAutoencoderLabs(root) {
  const lab = root.querySelector('[data-ae-lab]');
  if (!lab) return;
  const first = lab.querySelector('#ae-first-coordinate');
  const second = lab.querySelector('#ae-second-coordinate');
  const readout = lab.querySelector('output');
  const canvas = lab.querySelector('canvas');
  function update() {
    const a = first.valueAsNumber;
    const b = second.valueAsNumber;
    const code = (a + b) / 2;
    const mse = ((a - code) ** 2 + (b - code) ** 2) / 2;
    readout.value = `Input (dot): (${a}, ${b}) · Code ${code} · Reconstruction (square): (${code}, ${code}) · MSE ${mse}`;
    plotProjection(canvas, a, b, code);
  }
  lab.addEventListener('input', update);
  update();
}
