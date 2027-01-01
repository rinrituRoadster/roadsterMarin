import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../out/index.html',import.meta.url),'utf8');
test('漫画ショートカットが存在するセクションへ遷移する',()=>{assert.match(html,/href="#comics"/);assert.match(html,/id="comics"/);assert.match(html,/作品とスタンプへのショートカット/)});
test('購入ショートカットが既存の正式販売URLを維持する',()=>{const section=html.match(/<nav aria-label="作品とスタンプへのショートカット"[\s\S]*?<\/nav>/)?.[0];assert.ok(section);assert.match(section,/https:\/\/store\.line\.me\/stickershop\/product\/37587561\/ja/);assert.match(section,/rel="noopener noreferrer"/)});
