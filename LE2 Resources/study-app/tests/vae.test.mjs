import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import test from 'node:test';
import {decks, getDeck} from '../dist/decks.mjs';
import katex from '../dist/vendor/katex/katex.mjs';

const deck = decks.vae;

test('VAE is an independent LE3 deck with one walkthrough discussion per source page', () => {
  assert.ok(deck);
  assert.equal(getDeck('/vae.html'), deck);
  assert.equal(deck.collection, 'le3');
  assert.equal(deck.number, '02');
  assert.notEqual(deck.storageKey, decks.autoencoders.storageKey);
  assert.equal(deck.slideCount, 43);
  assert.deepEqual(deck.tutor.lessons.map(({pages}) => pages[0].slide), [1, 7, 13, 16, 19, 24, 30, 35]);
  for (const path of [deck.pdf, deck.href]) assert.ok(existsSync(new URL('../dist/' + path, import.meta.url)));
  for (const {slide, steps, lessonIndex} of deck.tutor.pages) {
    assert.equal(steps.length, 1, 'Overlapping or missing discussion on slide ' + slide);
    const [step] = steps;
    assert.ok(slide <= step.end);
    const original = deck.tutor.pages[(step.coveredBy ?? slide) - 1];
    assert.equal(original.lessonIndex, lessonIndex);
    if (slide !== 1) assert.notEqual(original.slide, 1, 'Only the cover is hidden from Learn');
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

test('VAE equations and supplements render and share the lesson references', () => {
  function check(value) {
    if (typeof value === 'string') {
      assert.doesNotMatch(value, /[\u0000-\u0009\u000b-\u001f]/);
      assert.equal((value.match(/\$/g) ?? []).length % 2, 0, value);
      for (const [, formula] of value.matchAll(/\$([^$\n]+)\$/g)) katex.renderToString(formula, {throwOnError: true});
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(check);
    }
  }
  check(deck);
  for (const lesson of deck.lessons) {
    for (const [title, tex] of lesson.formulas) {
      assert.ok(deck.equationContext[title]);
      katex.renderToString(tex, {throwOnError: true, displayMode: true});
    }
  }
  for (const example of deck.examples) {
    for (const {math} of [...example.solution, ...example.practice.solution])
      if (math) katex.renderToString(math, {throwOnError: true, displayMode: true});
  }
  assert.equal(new Set(deck.questions.map(question => question.id)).size, deck.questions.length);
  for (const {topic} of deck.questions) assert.ok(deck.lessons[topic]);
  const parts = [...deck.exam.problems.flatMap(problem => problem.parts), ...deck.exam.theory];
  assert.equal(parts.reduce((sum, part) => sum + part.marks, 0), 36);
});
