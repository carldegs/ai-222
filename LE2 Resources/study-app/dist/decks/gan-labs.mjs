export function ganLabMarkup(name) {
  if (name !== 'alternation') return '';
  return `<section class="tutor-lab" data-gan-lab aria-labelledby="gan-lab-title">
    <h4 id="gan-lab-title">Follow one fake image through both updates</h4>
    <p>Use one real image and one fake image with the scores below. Switch phases to see which parameters receive an update. The scores stay fixed until you change a slider.</p>
    <div class="lab-controls"><label for="gan-phase">Update phase</label>
      <select id="gan-phase">
        <option value="discriminator">Train discriminator</option>
        <option value="generator">Train generator</option>
      </select>
    </div>
    <div class="lab-controls"><label for="gan-real">Real image’s D score</label>
      <input id="gan-real" type="range" min="0.125" max="0.875" step="0.125" value="0.75">
    </div>
    <div class="lab-controls"><label for="gan-fake">Fake image’s D score</label>
      <input id="gan-fake" type="range" min="0.125" max="0.875" step="0.125" value="0.25">
    </div>
    <p><output for="gan-phase gan-real gan-fake"></output></p>
    <p data-gan-gradient></p>
  </section>`;
}

export function mountGanLabs(root) {
  const lab = root.querySelector('[data-gan-lab]');
  if (!lab) return;
  const phase = lab.querySelector('#gan-phase');
  const real = lab.querySelector('#gan-real');
  const fake = lab.querySelector('#gan-fake');
  const output = lab.querySelector('output');
  const gradient = lab.querySelector('[data-gan-gradient]');

  function update() {
    const trainDiscriminator = phase.value === 'discriminator';
    const realScore = real.valueAsNumber;
    const fakeScore = fake.valueAsNumber;

    real.disabled = !trainDiscriminator;
    if (trainDiscriminator) {
      const loss = -Math.log(realScore) - Math.log(1 - fakeScore);
      output.value = `D(real) = ${realScore}, target 1 · D(fake) = ${fakeScore}, target 0 · D loss ≈ ${loss.toFixed(3)}`;
      gradient.textContent = 'The loss updates D on both images. Treat the generated image as fixed and stop the gradient before G.';
    } else {
      const loss = -Math.log(fakeScore);
      output.value = `D(fake) = ${fakeScore}, target 1 · G loss ≈ ${loss.toFixed(3)}`;
      gradient.textContent = 'The loss passes through D and the generated image into G. D’s parameters stay fixed. Lower the fake score to see how the penalty increases.';
    }
  }

  lab.addEventListener('input', update);
  update();
}
