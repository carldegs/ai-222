import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync} from 'node:fs';
import {decks,getDeck} from '../dist/decks.mjs';
import katex from '../dist/vendor/katex/katex.mjs';

const deck = decks.diffusion;
const le3Order = ['autoencoders','vae','gan','flows','diffusion'];

test('all five LE3 routes are present in lecture order with isolated progress', () => {
  const le3 = Object.values(decks).filter(deck=>deck.collection==='le3');
  assert.deepEqual(le3.map(({id})=>id),le3Order);
  assert.deepEqual(le3.map(({number})=>number),['01','02','03','04','05']);
  assert.equal(new Set(Object.values(decks).map(({storageKey})=>storageKey)).size,Object.keys(decks).length);
  for (const d of le3) assert.equal(getDeck('/'+d.href),d);
});

test('all source pages map to visible Flow Matching and Diffusion discussions', () => {
  assert.equal(deck.slideCount,80);
  assert.deepEqual(deck.tutor.lessons.map(({pages})=>pages[0].slide),[1,6,14,24,30,34,36,41,44,51,60,66,71]);
  for (const {slide,steps,lessonIndex} of deck.tutor.pages) {
    assert.equal(steps.length,1);
    const original = deck.tutor.pages[(steps[0].coveredBy ?? slide)-1];
    assert.equal(original.lessonIndex,lessonIndex);
    if (slide !== 1) assert.notEqual(original.slide,1,'Only the cover is hidden');
    const asset = deck.assetPrefix + String(slide).padStart(2,'0') + '.webp';
    assert.ok(existsSync(new URL('../dist/'+asset,import.meta.url)),asset);
  }
  for (const path of [deck.pdf,deck.href]) assert.ok(existsSync(new URL('../dist/'+path,import.meta.url)));
  for (const example of deck.examples) {
    const page = deck.tutor.pages[example.discussion-1];
    assert.equal(example.topic,page.lessonIndex);
    assert.ok(page.steps.some(step=>!step.coveredBy));
    assert.ok(page.problems.includes(example));
  }
});

test('diffusion equations and solution steps render and the practice exam totals 44 marks', () => {
  const render = tex=>katex.renderToString(tex,{throwOnError:true});
  function check(value) {
    if (typeof value === 'string') {
      assert.doesNotMatch(value,/[\u0000-\u0009\u000b-\u001f]/);
      assert.equal((value.match(/\$/g)??[]).length%2,0,value);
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
  for (const {topic} of deck.questions) assert.ok(deck.lessons[topic]);
  assert.equal(new Set(deck.questions.map(({id})=>id)).size,deck.questions.length);
  const parts = [...deck.exam.problems.flatMap(({parts})=>parts),...deck.exam.theory];
  assert.equal(parts.reduce((sum,{marks})=>sum+marks,0),44);
});
