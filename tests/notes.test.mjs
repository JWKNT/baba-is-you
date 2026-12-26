import test from 'node:test';
import assert from 'node:assert/strict';
import {renderNotes} from '../lib/notes.mjs';
const level={id:'level-01',code:'00',title:'Baba & You',notes:{approach:'Push <WIN>.',mechanics:'Rules change.',attempts:'A restart is retained.'}};
test('notes are escaped and available as native disclosures before enhancement',()=>{
 const html=renderNotes([level]);
 assert.match(html,/<details data-notes-id="level-01">/);
 assert.match(html,/Baba &amp; You/);
 assert.match(html,/Push &lt;WIN&gt;/);
 assert.ok(!html.includes(' hidden'));
});
test('inline rule emphasis preserves exact escaped wording and excludes isolated words', () => {
 const mechanics = 'Turn TEXT IS FLOAT into ICE IS WIN. Keep WIN and QA. <ROCK HAS KEY>';
 const html = renderNotes([{...level, notes: {...level.notes, mechanics}}]);
 const body = html.split('<h3>Mechanics</h3><p>')[1].split('</p>')[0];
 assert.equal((body.match(/class="note-rule"/g) || []).length, 3);
 assert.ok(body.includes('ICE <b>IS</b> WIN'));
 assert.equal(body.replace(/<[^>]+>/g, ''), mechanics.replace('<', '&lt;').replace('>', '&gt;'));
});

test('publication rejects levels with incomplete notes',()=>{
 assert.throws(()=>renderNotes([{...level,notes:{...level.notes,attempts:''}}]),/Missing attempts/);
});
