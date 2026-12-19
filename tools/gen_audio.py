#!/usr/bin/env python3
"""为 index.html 里所有句子、情景对话和单词生成 Natasha（en-AU）发音 MP3。

用法（需要 node 和 edge-tts：pip install edge-tts）：
    python3 tools/gen_audio.py
文件名是朗读文本的 FNV-1a 哈希，改了句子就会自动生成新文件；
不再用到的旧文件会被删除。生成后记得改 sw.js 的缓存版本号。
"""
import json, os, subprocess, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
AUDIO = ROOT / 'audio'
VOICE = 'en-AU-NatashaNeural'
EXTRA = ["How are you going?", "G'day! How are you going?", "G'day! How are you going? Do you need a bag?"]

def fnv(s):
    h = 0x811c9dc5
    for b in s.encode('utf-8'):
        h = ((h ^ b) * 0x01000193) & 0xffffffff
    return format(h, '08x')

JS = r"""
const src = require('fs').readFileSync(process.argv[1], 'utf8');
const a = src.indexOf('const SCENES'), b = src.indexOf('const WC');
const {SCENES, WORDS} = new Function(src.slice(a, b) + '; return {SCENES, WORDS};')();
const out = [];
for (const s of SCENES) for (const r of s.items) out.push(r[6] || r[3]);
for (const s of SCENES) for (const d of (s.talk || [])) for (const l of d.lines) out.push(l[1]);
for (const w of WORDS) for (const r of w.items) out.push(r[2]);
console.log(JSON.stringify(out));
"""

def main():
    texts = json.loads(subprocess.check_output(['node', '-e', JS, str(ROOT / 'index.html')]))
    texts = list(dict.fromkeys(texts + EXTRA))
    AUDIO.mkdir(exist_ok=True)
    want = {fnv(t): t for t in texts}
    if len(want) != len(texts):
        sys.exit('哈希冲突，请换哈希算法')
    edge = os.environ.get('EDGE_TTS', 'edge-tts')
    for i, (h, t) in enumerate(want.items(), 1):
        f = AUDIO / f'{h}.mp3'
        if f.exists() and f.stat().st_size > 0:
            continue
        print(f'[{i}/{len(want)}] {t}')
        for attempt in range(3):
            if subprocess.run([edge, '--voice', VOICE, '--text', t, '--write-media', str(f)]).returncode == 0:
                break
        else:
            sys.exit(f'生成失败：{t}')
    for f in AUDIO.glob('*.mp3'):
        if f.stem not in want:
            f.unlink(); print('删除旧文件', f.name)
    (AUDIO / 'list.json').write_text(json.dumps(sorted(want)) + '\n')
    print(f'完成：{len(want)} 个文件')

main()
