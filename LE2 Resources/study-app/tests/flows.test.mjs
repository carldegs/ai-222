import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import test from 'node:test';
import {decks, getDeck} from '../dist/decks.mjs';
import katex from '../dist/vendor/katex/katex.mjs';

const deck = decks.flows;

test('Normalizing Flows covers every slide in its own LE3 route', () => {
  assert.equal(getDeck('/flows.html').id, 'flows');
  assert.equal(deck.collection, 'le3');
  assert.equal(deck.number, '04');
  assert.notEqual(deck.storageKey, decks.gan.storageKey);
  assert.equal(deck.slideCount, 30);
  assert.deepEqual(deck.tutor.lessons.map(({pages})=>pages[0].slide), [1, 7, 15, 18, 23, 25]);
  for (const {slide,steps,lessonIndex} of deck.tutor.pages) {
    assert.equal(steps.length, 1, 'Missing or overlapping discussion on slide ' + slide);
    const original = deck.tutor.pages[(steps[0].coveredBy ?? slide) - 1];
    assert.equal(original.lessonIndex, lessonIndex);
    if (slide !== 1) assert.notEqual(original.slide, 1, 'Only the cover is hidden from Learn');
    const asset = deck.assetPrefix + String(slide).padStart(2, '0') + '.webp';
    assert.ok(existsSync(new URL('../dist/' + asset, import.meta.url)), asset);
  }
  for (const path of [deck.pdf, deck.href]) assert.ok(existsSync(new URL('../dist/' + path, import.meta.url)));
  for (const example of deck.examples) {
    const page = deck.tutor.pages[example.discussion - 1];
    assert.equal(example.topic, page.lessonIndex);
    assert.ok(page.steps.some(step=>!step.coveredBy));
    assert.ok(page.problems.includes(example));
  }
});

test('Flow cards and practice render with the expected exam total and distinct drill IDs', () => {
  const render = tex => katex.renderToString(tex,{throwOnError:true});
  function check(value) {
    if (typeof value === 'string') {
      assert.doesNotMatch(value, /[\u0000-\u0009\u000b-\u001f]/);
      assert.equal((value.match(/\$/g) ?? []).length % 2, 0, value);
      for (const [,tex] of value.matchAll(/\$([^$\n]+)\$/g)) render(tex);
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(check);
    }
  }
  check(deck);
  for (const {formulas} of deck.lessons) for (const [title,tex] of formulas) {
    assert.ok(deck.equationContext[title]);
    render(tex);
  }
  for (const {solution,practice} of deck.examples)
    for (const {math} of [...solution,...practice.solution]) if (math) render(math);
  assert.equal(new Set(deck.questions.map(({id})=>id)).size, deck.questions.length);
  for (const {topic} of deck.questions) assert.ok(deck.lessons[topic]);
  const items = [...deck.exam.problems.flatMap(({parts})=>parts),...deck.exam.theory];
  assert.equal(items.reduce((sum,{marks})=>sum+marks,0), 36);
});
