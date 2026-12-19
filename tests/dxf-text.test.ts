import { expect, it } from 'vitest';
import { readDxf } from '../src/cad/dxf-reader';
import { normalize } from '../src/cad/normalize';
import { exportDxf } from '../src/export/dxf';
import { DEMOS, makeDemo } from './fixtures/demo-projects';

it.each([
  ['한옥 🏠', '한옥 🏠'],
  ['대청\r\n마루\n안방', '대청 마루 안방'],
])('DXF 제목과 방 이름을 보존한다: %s', (input, expected) => {
  const { project } = makeDemo(DEMOS[0].id);
  project.name = project.rooms[0].name = input;
  const bytes = new TextEncoder().encode(exportDxf(project));
  const { texts } = normalize(readDxf(bytes.buffer), 'text.dxf');
  expect(texts.find(t => t.layer === 'TIT')?.text).toBe(`${expected} 평면도`);
  expect(texts.some(t => t.layer === 'ROOM' && t.text === expected)).toBe(true);
});
