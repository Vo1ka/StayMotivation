import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PROGRESS_TEMPLATES } from '../src/entities/goal/progressTemplate.ts';
import { goalToFormValues, formValuesToGoal, formValuesToCreateGoalPayload } from '../src/features/goals/helpers/goalFormMapping.ts';

for (const template of PROGRESS_TEMPLATES) {
  test('edit preserves the template and data for ' + template.type, () => {
    const initial = {
      title: 'Focus', sphere: 'hobby', privacy: 'private', progressTemplateId: template.id,
      unit: template.defaultUnit, targetValue: 30, description: 'Test',
      subtasks: template.allowSubtasks ? [{ title: 'Intro' }] : [],
    };
    const payload = formValuesToCreateGoalPayload(initial, template);
    const form = goalToFormValues({ ...payload, id: 42, steps: [] });
    assert.deepEqual(form, initial);
    const edit = formValuesToGoal({ ...form, title: 'Updated' });
    assert.equal(edit.title, 'Updated');
    assert.equal(edit.sphere, 'hobby');
    assert.equal(edit.privacy, 'private');
    assert.ok(!('subtasks' in edit));
    assert.ok(!('steps' in edit));
  });
}
