#!/usr/bin/env python3
"""KLÄNGE — build board.html: the single-view storyboard.
Every shot: A/B frames (embedded thumbs) · life-milestone · sense-crossing · WHY-Klänge · copy · audio.
Usage: python3 scripts/build-board.py   (from repo root; regenerates thumbs via sips)"""
import base64, os, subprocess, io

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
T = '/tmp/kthumbs'
os.makedirs(T, exist_ok=True)

# thumbs
for f in sorted(os.listdir('public/frames')):
    if not f.endswith('.png'): continue
    b = f[:-4]
    out = os.path.join(T, b + '.jpg')
    if not os.path.exists(out):
        subprocess.run(['sips', '-Z', '280', '-s', 'format', 'jpeg', '-s', 'formatOptions', '70',
                        f'public/frames/{f}', '--out', out], capture_output=True)

def b64(name):
    p = os.path.join(T, name + '.jpg')
    if not os.path.exists(p): return ''
    return 'data:image/jpeg;base64,' + base64.b64encode(open(p, 'rb').read()).decode()

# THE BOARD DATA — spine = the artist's journey; senses = why each frame aligns with Klänge the book
SHOTS = [
 dict(id='S1', t='0:00–0:12', act=1, mile='1896 · the color he heard', state='INTRIGUE',
      sense='HEARING → SIGHT', klange='A Klang given visible form — the book’s premise. Yellow is his stated trumpet.',
      vo='In 1911, a painter heard this color.', au='♪ one high lonely trumpet · Solar Eye’s blue note beneath', rhyme=''),
 dict(id='S2', t='0:12–0:23', act=1, mile='the sensation itself', state='WONDER',
      sense='SIGHT → TASTE', klange='“Words emptied of meaning, only the pure sound remains” — light becomes something the mouth knows.',
      vo='(silent — let the senses bleed)', au='♪ trumpet melts to warm hum · honey-drip · Mvt 1: triangle-attack', rhyme='TRANSMUTATION·a'),
 dict(id='S3', t='0:23–0:44', act=1, mile='1896 Lohengrin → he paints what he heard', state='WONDER→ASPIRATION',
      sense='TASTE → TOUCH → the act', klange='The woodcut gesture: a hand carving feeling into form. The opera house is the Lohengrin Klang.',
      vo='He painted what he heard.', au='♪ brush-drag · Wagner swell · TITLE: KLÄNGE', rhyme='LIFT·a'),
 dict(id='S4', t='0:44–0:56', act=2, mile='1922 · the Bauhaus calls', state='ASPIRATION',
      sense='HEARING → TOUCH', klange='His stated dark-blue = cello. The school gives the sound a body of wood and string.',
      vo='So he built a school — to teach the world to hear.', au='♪ deep cello swell', rhyme=''),
 dict(id='S5', t='0:56–1:08', act=2, mile='1919–26 · the workshop', state='ASPIRATION',
      sense='TOUCH (the weave)', klange='The book is two strands — poem + woodcut — woven. His method, literalized in wool.',
      vo='The Bauhaus. Could the senses be woven, like thread?', au='♪ cello + loom-clack · Mvt 2: square-ostinato', rhyme='WEAVE·a'),
 dict(id='S6', t='1:08–1:22', act=2, mile='1913 · the study (chronological liberty — the system’s purest statement)', state='HOPE (false summit)',
      sense='SIGHT (the system)', klange='Twelve Klänge notated as color. The ink-bloom is the woodcut printing gesture itself.',
      vo='In one small study he asked, twelve times: what does a color feel like?', au='♪ Bauhaus thunderclap · Mvt 2 peak · cola-fizz', rhyme='BLOOM·a'),
 dict(id='S7', t='1:22–1:36', act=3, mile='1933 closed · 1937 degenerate', state='DREAD',
      sense='SCENT (smoke) + hearing DENIED', klange='The sound he could not make: a poem with no voice. His needle finds only dry paint.',
      vo='Then they closed the school. He reached for a way to make it sound. There was none.', au='♪ ensemble decays · Mvt 3: dissolution · smoke-hiss', rhyme='NEEDLE·a (fails)'),
 dict(id='S8', t='1:36–1:46', act=3, mile='1939 Composition X · 1944 Neuilly', state='GRIEF',
      sense='THE ABSENCE OF ALL FIVE', klange='Black — his “extinguished.” The empty page after the last poem.',
      vo='He died in exile. The dream unfinished — the means did not exist.', au='♪ one low organ note, going flat', rhyme=''),
 dict(id='SIL', t='1:46–1:48', act=3, mile='—', state='EMPTINESS · THE TROUGH',
      sense='NOTHING', klange='The rest between movements. Two full seconds. Held.',
      vo='', au='SILENCE (score hard-zeroed by the composition layer)', rhyme=''),
 dict(id='S9', t='1:48–2:00', act=4, mile='a century later', state='ASTONISHMENT',
      sense='HEARING REBORN', klange='The Klang returns as literal sound — the book finally audible. White: “silence, full of possibilities.”',
      vo='A century later—', au='♪ needle-crackle @1:47.4 → one tone blooms', rhyme='NEEDLE·b (works)'),
 dict(id='S10', t='2:00–2:12', act=4, mile='the hinge', state='ASTONISHMENT',
      sense='SIGHT → HEARING', klange='The painting becomes playable — the title of his book made mechanism: Sounds.',
      vo='—every square he painted, a record you can play.', au='♪ the record catches · Mvt 4: circle-legato', rhyme='LIFT·b + BLOOM·b'),
 dict(id='S11', t='2:12–2:26', act=4, mile='the Gesamtkunstwerk', state='EXHILARATION',
      sense='ALL FIVE AT ONCE', klange='The synesthetic cascade the poems only described — taste, scent, touch, sound, sight overflowing.',
      vo='Color. Sound. Taste. Scent. Feeling. All at once.', au='♪ the four instruments cross-weaving (Mvt 4)', rhyme='TRANSMUTATION·b'),
 dict(id='S12', t='2:26–2:35', act=4, mile='the inner sound', state='AWE',
      sense='SIGHT → INNER SOUND', klange='“…the sound which sets the soul vibrating” — the eye that hears.',
      vo='(silent — the music lands)', au='♪ trumpet, cello, violin, organ gather', rhyme=''),
 dict(id='S13', t='2:35–2:50', act=4, mile='vindication', state='AWE (vindication)',
      sense='THE MANY → ONE', klange='38 poems + 56 woodcuts = one book. Twelve cells = one painting. The film’s stanzas = one Klang.',
      vo='Everything he heard alone — a century later, the world can finally hear.', au='♪ twelve keys resolve into ONE major chord', rhyme='WEAVE·b'),
 dict(id='S14', t='2:50–3:00', act=4, mile='1866 – 1944', state='ELEGY',
      sense='SILENCE', klange='White is the silence full of possibility. The book closes. No CTA — the film is for the man.',
      vo='(none — his words, his name, black)', au='♪ one clear note, fading · final second silent', rhyme=''),
]
ACTS = {1:('I · THE MAN WHO HEARD COLOR','0:00–0:44','#f2c300'),2:('II · THE BAUHAUS','0:44–1:22','#1e4fa3'),
        3:('III · THE EXTINGUISHING','1:22–1:48','#5a5a5e'),4:('IV · THE MACHINE COMPLETES IT','1:48–3:00','#d6202b')}
QUOTES = {1:'“The problem of art is not a problem of form, but of spiritual content.”',
          2:'“Painting alone will not suffice — break down the walls between the arts.”',
          4:'“…the sound which sets the soul vibrating.”'}

rows = []; last_act = 0
for s in SHOTS:
    if s['act'] != last_act:
        name, t, c = ACTS[s['act']]; last_act = s['act']
        q = QUOTES.get(s['act'], '')
        rows.append(f'<div class="act" style="border-color:{c}"><span class="an">{name}</span><span class="at">{t}</span>'
                    + (f'<span class="aq">{q}</span>' if q else '') + '</div>')
    a, b = b64(s['id'] + 'A'), b64(s['id'] + 'B')
    mid = b64('S3M') if s['id'] == 'S3' else ''
    imgs = ''
    if a: imgs += f'<div class="fr"><img src="{a}"><span>A</span></div>'
    if mid: imgs += f'<div class="arw">→</div><div class="fr"><img src="{mid}"><span>M</span></div>'
    if a or b: imgs += '<div class="arw">→</div>'
    if b: imgs += f'<div class="fr"><img src="{b}"><span>B</span></div>'
    if not imgs:
        imgs = ('<div class="hold">HELD BLACK — 2.0s · its own timecode</div>' if s['id'] == 'SIL'
                else '<div class="hold">REMOTION — his words → his name → black</div>')
    rh = f'<span class="rh">{s["rhyme"]}</span>' if s['rhyme'] else ''
    rows.append(f'''<div class="shot">
<div class="meta"><b>{s['id']}</b><span class="tc">{s['t']}</span><span class="mile">{s['mile']}</span>{rh}<span class="st">{s['state']}</span></div>
<div class="frames">{imgs}</div>
<div class="cols">
<div class="col"><h4>SENSE</h4><div class="sense">{s['sense']}</div><h4>WHY KLÄNGE</h4><p>{s['klange']}</p></div>
<div class="col"><h4>COPY</h4><p class="vo">{s['vo']}</p></div>
<div class="col"><h4>AUDIO</h4><p class="au">{s['au']}</p></div>
</div></div>''')

html = '''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>KLÄNGE — the board</title><style>
body{margin:0;background:#0a0a0b;color:#ece9e2;font-family:Futura,"Century Gothic",sans-serif}
.wrap{max-width:1200px;margin:0 auto;padding:36px 20px 80px}
h1{font-size:54px;letter-spacing:.16em;margin:0}
.sub{color:#8d8a82;letter-spacing:.28em;font-size:12px;text-transform:uppercase;margin:6px 0 8px}
.spine{border-left:3px solid #f2c300;padding:10px 16px;margin:18px 0 30px;color:#cfccc4;font-size:15px;line-height:1.6}
.spine b{color:#fff}
.act{display:flex;gap:16px;align-items:baseline;border-bottom:2px solid;padding:26px 0 8px;margin-bottom:6px;flex-wrap:wrap}
.an{font-size:22px;font-weight:800;letter-spacing:.1em}.at{color:#8d8a82;font-size:12px;letter-spacing:.2em}
.aq{margin-left:auto;color:#b7b4ac;font-style:italic;font-size:13.5px}
.shot{background:#131315;border:1px solid #26262a;border-radius:12px;padding:14px 16px;margin:12px 0}
.meta{display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;margin-bottom:10px}
.meta b{font-size:19px;letter-spacing:.06em}.tc{color:#8d8a82;font-size:12.5px;letter-spacing:.12em}
.mile{color:#f2c300;font-size:12.5px;letter-spacing:.06em}
.rh{background:#26262a;color:#e8b406;font-size:10.5px;letter-spacing:.12em;padding:3px 9px;border-radius:12px}
.st{margin-left:auto;color:#8d8a82;font-size:11px;letter-spacing:.18em;text-transform:uppercase}
.frames{display:flex;gap:10px;align-items:center;margin-bottom:12px;flex-wrap:wrap}
.fr{position:relative}.fr img{width:262px;border-radius:7px;display:block}
.fr span{position:absolute;top:6px;left:6px;background:rgba(0,0,0,.65);font-size:10px;letter-spacing:.15em;padding:2px 7px;border-radius:4px;color:#cfccc4}
.arw{color:#f2c300;font-size:22px;font-weight:800}
.hold{border:1.5px dashed #3a3a3f;border-radius:8px;padding:34px 26px;color:#8d8a82;letter-spacing:.14em;font-size:13px}
.cols{display:grid;grid-template-columns:1.35fr 1fr .9fr;gap:18px}
.cols h4{margin:0 0 4px;font-size:10px;letter-spacing:.22em;color:#6f6c66}
.cols p{margin:0 0 10px;font-size:13.5px;line-height:1.55;color:#cfccc4}
.sense{font-size:14px;letter-spacing:.1em;color:#ece9e2;margin-bottom:10px}
.vo{font-style:italic;color:#fff!important;font-size:15px!important}
.au{color:#b0ada5!important}
@media(max-width:900px){.cols{grid-template-columns:1fr}.fr img{width:100%}}
</style></head><body><div class="wrap">
<h1>KLÄNGE</h1><div class="sub">the board · draft 2 · every shot: visual · sense · copy · audio</div>
<div class="spine"><b>THE SPINE IS THE MAN.</b> 1896 he leaves the law because he heard color → 1911 he writes it down → 1922 he builds the school → 1933 they close it → 1944 he dies with the Gesamtkunstwerk unbuilt → a century later the machine completes his sentence. <b>The twelve is a motif, not the spine.</b> Every frame crosses one sense into another — because that is what <i>Klänge</i>, his 1912 book of poems and woodcuts, was for. VO ≈ 88 words. Film ends on the tribute; no CTA.</div>
''' + '\n'.join(rows) + '''
<div class="spine" style="border-color:#5a5a5e;margin-top:30px">TRIBUTE · 2:50–3:00 — <i>“That is beautiful which is produced by the inner need, which springs from the soul.”</i> → <b>WASSILY KANDINSKY</b> · December 4, 1866 · Moscow — December 13, 1944 (age 78) · Neuilly-sur-Seine → black.</div>
</div></body></html>'''

io.open('board.html', 'w', encoding='utf-8').write(html)
print('board.html written,', os.path.getsize('board.html') // 1024, 'KB')
