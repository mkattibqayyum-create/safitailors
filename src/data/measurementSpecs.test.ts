import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CATEGORY_MEASUREMENT_SPECS,
  formatMeasurementSummary,
  getMeasurementSpecForCategory,
} from './measurementSpecs';

test('each category defines the exact requested measurement fields', () => {
  assert.deepEqual(
    CATEGORY_MEASUREMENT_SPECS['shalwar-qameez'].fields.map((f) => f.label),
    [
      'Qameez Length',
      'Shoulder (Teera)',
      'Chest',
      'Waist',
      'Sleeve',
      'Collar/Neck',
      'Armhole',
      'Daman',
      'Shalwar Length',
      'Bottom/Pancha',
    ]
  );

  assert.deepEqual(
    CATEGORY_MEASUREMENT_SPECS.waistcoat.fields.map((f) => f.label),
    ['Waistcoat Length', 'Shoulder', 'Chest', 'Waist', 'Neck/Collar', 'Armhole']
  );

  assert.deepEqual(
    CATEGORY_MEASUREMENT_SPECS['pent-coat'].fields.map((f) => f.label),
    [
      'Coat Length',
      'Shoulder',
      'Chest',
      'Waist',
      'Sleeve',
      'Hip',
      'Trouser Length',
      'Trouser Waist',
      'Thigh',
      'Bottom',
    ]
  );

  assert.deepEqual(
    CATEGORY_MEASUREMENT_SPECS.sherwani.fields.map((f) => f.label),
    ['Sherwani Length', 'Shoulder', 'Chest', 'Waist', 'Sleeve', 'Neck/Collar', 'Hip', 'Armhole']
  );

  assert.deepEqual(
    CATEGORY_MEASUREMENT_SPECS['dress-shirt'].fields.map((f) => f.label),
    ['Shirt Length', 'Shoulder', 'Chest', 'Waist', 'Sleeve', 'Collar/Neck', 'Cuff']
  );
});

test('getMeasurementSpecForCategory matches names, slugs, and falls back gracefully', () => {
  assert.equal(getMeasurementSpecForCategory('Waistcoat').slug, 'waistcoat');
  assert.equal(getMeasurementSpecForCategory('pent-coat').slug, 'pent-coat');
  assert.equal(getMeasurementSpecForCategory('Royal Sherwani').slug, 'sherwani');
  assert.equal(getMeasurementSpecForCategory('Dress Shirt').slug, 'dress-shirt');
  assert.equal(getMeasurementSpecForCategory('Custom Tunic').slug, 'shalwar-qameez');
});

test('formatMeasurementSummary formats fit preference and non-empty fields', () => {
  const spec = getMeasurementSpecForCategory('Waistcoat');
  const summary = formatMeasurementSummary(
    spec,
    { length: '27', chest: '41', waist: '' },
    'Slim'
  );
  assert.equal(summary, 'Fit: Slim · Waistcoat Length: 27" · Chest: 41"');
});
