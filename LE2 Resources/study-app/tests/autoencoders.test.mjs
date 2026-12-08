import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import test from 'node:test';
import {decks, examCollections, getDeck} from '../dist/decks.mjs';
import katex from '../dist/vendor/katex/katex.mjs';

const deck = decks.autoencoders;

test('AutoEncoders has an LE3 entry and isolated progress', () => {
  assert.equal(getDeck('/autoencoders.html'), deck);
  assert.equal(deck.collection, 'le3');
  assert.equal(examCollections.le3.label, 'AI 222 Exam 3');
  assert.ok(!examCollections.le3.hasCoursePractice);
  assert.ok(examCollections.le2.hasCoursePractice);
  assert.equal(getDeck('/').collection, 'le2');
  assert.equal(new Set(Object.values(decks).map(({storageKey}) => storageKey)).size, Object.keys(decks).length);
  assert.ok(existsSync(new URL('../dist/' + deck.href, import.meta.url)));
});

test('every AutoEncoders page maps to one visible discussion and has a source image', () => {
  const {tutor, quickReference, slideCount} = deck;
  assert.equal(slideCount, 32);
  assert.ok(existsSync(new URL('../dist/' + deck.pdf, import.meta.url)));
  assert.deepEqual(tutor.lessons.flatMap(lesson => lesson.pages.map(page => page.slide)),
    Array.from({length: slideCount}, (_, i) => i + 1));
  assert.deepEqual(Object.keys(quickReference).map(Number), tutor.lessons.map(lesson => lesson.pages[0].slide));
  assert.deepEqual(tutor.lessons.map(lesson => lesson.title), deck.lessons.map(lesson => lesson.title));
  assert.match(tutor.pages[1].steps[0].title, /recall/i);
  assert.equal(tutor.pages[1].steps[0].coveredBy, undefined);
  for (const {slide, steps, lessonIndex} of tutor.pages) {
    assert.equal(steps.length, 1, 'Overlapping discussions on slide ' + slide);
    const [step] = steps;
    const start = step.coveredBy ?? slide;
    assert.equal(tutor.pages[start - 1].lessonIndex, lessonIndex);
    assert.ok(slide <= step.end);
    const image = deck.assetPrefix + String(slide).padStart(2, '0') + '.webp';
    assert.ok(existsSync(new URL('../dist/' + image, import.meta.url)), image);
  }
  for (const {slide, discussion, topic} of deck.examples) {
    const target = tutor.pages[discussion - 1];
    assert.equal(target.lessonIndex, topic);
    assert.ok(target.steps.some(step => step.coveredBy === undefined));
    assert.ok(target.problems.some(example => example.slide === slide));
  }
});

test('AutoEncoders equations, drill coverage, and exam marks follow the content contract', () => {
  function render(tex) {
    katex.renderToString(tex, {throwOnError: true});
  }
  function checkInline(value) {
    if (typeof value === 'string') {
      assert.doesNotMatch(value, /[\u0000-\u0009\u000b-\u001f]/);
      assert.equal((value.match(/\$/g) ?? []).length % 2, 0, value);
      for (const [, tex] of value.matchAll(/\$([^$\n]+)\$/g)) render(tex);
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(checkInline);
    }
  }
  checkInline(deck);
  for (const lesson of deck.lessons) {
    for (const [title, tex] of lesson.formulas) {
      assert.ok(deck.equationContext[title]);
      render(tex);
    }
  }
  for (const example of deck.examples) {
    for (const {math} of [...example.solution, ...example.practice.solution]) if (math) render(math);
  }
  const questions = [...deck.exam.problems.flatMap(problem => problem.parts), ...deck.exam.theory];
  assert.equal(questions.reduce((total, {marks}) => total + marks, 0), 32);
  for (const {slide, marks, steps, answer} of questions) {
    assert.ok(deck.tutor.pages[slide - 1]);
    assert.ok(Number.isInteger(marks) && marks > 0 && answer);
    for (const {formula, substitution} of steps) {
      render(formula);
      render(substitution);
    }
  }
  assert.equal(new Set(deck.questions.map(q => q.id)).size, deck.questions.length);
  for (const type of ['flashcard', 'theory', 'computation']) assert.ok(deck.questions.some(q => q.type === type));
  for (const {topic} of deck.questions) assert.ok(deck.lessons[topic]);
  for (const resource of deck.resources) assert.ok(resource.topics.every(topic => deck.lessons[topic]));
});
