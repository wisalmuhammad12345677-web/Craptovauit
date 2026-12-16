import test from 'node:test'
import assert from 'node:assert/strict'
import { securityLessons } from '../src/data/securityEducation.js'
import { securityQuizQuestions } from '../src/data/securityQuiz.js'
import { securityTipCategories } from '../src/data/securityTips.js'

test('education lessons include all requested learning dimensions', () => {
  assert.ok(securityLessons.length >= 9)
  for (const lesson of securityLessons) {
    assert.ok(lesson.definition, `${lesson.title} needs a definition`)
    assert.ok(lesson.how, `${lesson.title} needs an explanation of how it works`)
    assert.ok(lesson.why, `${lesson.title} needs why it matters`)
    assert.ok(lesson.example, `${lesson.title} needs a practical example`)
  }
})

test('quiz has at least 15 complete multiple-choice questions', () => {
  assert.ok(securityQuizQuestions.length >= 15)
  for (const question of securityQuizQuestions) {
    assert.equal(question.options.length, 4)
    assert.ok(question.answer >= 0 && question.answer < question.options.length)
    assert.ok(question.explanation)
  }
})

test('security tips cover all requested categories', () => {
  const categories = new Set(securityTipCategories.map(({ name }) => name))
  for (const required of ['Password security', 'File protection', 'Online safety', 'Data privacy', 'Backup practices']) {
    assert.ok(categories.has(required), `Missing ${required}`)
  }
  assert.ok(securityTipCategories.every((category) => category.tips.length > 0))
})
