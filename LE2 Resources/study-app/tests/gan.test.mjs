import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import test from 'node:test';
import {decks, getDeck} from '../dist/decks.mjs';
import katex from '../dist/vendor/katex/katex.mjs';

const deck = decks.gan;

test('GAN is LE3 deck 03 with exactly one discussion per source page', () => {
  assert.equal(getDeck('/gan.html').id, 'gan');
  assert.equal(deck.collection, 'le3');
  assert.equal(deck.number, '03');
  assert.notEqual(deck.storageKey, decks.vae.storageKey);
  assert.equal(deck.slideCount, 33);
  assert.deepEqual(deck.tutor.lessons.map(({pages})=>pages[0].slide), [1, 6, 12, 15, 20, 24, 26]);
  for (const path of [deck.pdf, deck.href]) assert.ok(existsSync(new URL('../dist/' + path, import.meta.url)));
  for (const {slide, steps, lessonIndex} of deck.tutor.pages) {
    assert.equal(steps.length, 1, 'Missing or overlapping discussion on slide ' + slide);
    const [step] = steps;
    const source = deck.tutor.pages[(step.coveredBy ?? slide) - 1];
    assert.equal(source.lessonIndex, lessonIndex);
    if (slide !== 1) assert.notEqual(source.slide, 1, 'Only the cover is hidden from Learn');
    assert.ok(slide <= step.end);
    const image = deck.assetPrefix + String(slide).padStart(2, '0') + '.webp';
    assert.ok(existsSync(new URL('../dist/' + image, import.meta.url)), image);
  }
  for (const example of deck.examples) {
    const page = deck.tutor.pages[example.discussion - 1];
    assert.equal(example.topic, page.lessonIndex);
    assert.ok(page.steps.some(step => !step.coveredBy));
    assert.ok(page.problems.includes(example));
  }
});

test('GAN math renders and practice IDs and marks stay consistent', () => {
  const render = tex => katex.renderToString(tex, {throwOnError:true});
  function check(value) {
    if (typeof value === 'string') {
      assert.doesNotMatch(value, /[\u0000-\u0009\u000b-\u001f]/);
      assert.equal((value.match(/\$/g) ?? []).length % 2, 0, value);
      for (const [, tex] of value.matchAll(/\$([^$\n]+)\$/g)) render(tex);
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(check);
    }
  }
  check(deck);
  for (const lesson of deck.lessons) for (const [title, tex] of lesson.formulas) {
    assert.ok(deck.equationContext[title]);
    render(tex);
  }
  for (const {solution, practice} of deck.examples)
    for (const {math} of [...solution, ...practice.solution]) if (math) render(math);
  assert.equal(new Set(deck.questions.map(({id})=>id)).size, deck.questions.length);
  for (const {topic} of deck.questions) assert.ok(deck.lessons[topic]);
  const items = [...deck.exam.problems.flatMap(({parts})=>parts), ...deck.exam.theory];
  assert.equal(items.reduce((sum, {marks})=>sum + marks, 0), 34);
});
