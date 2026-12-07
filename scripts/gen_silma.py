"""يولّد ملفات الصوت بنموذج SILMA TTS (مفتوح المصدر، Apache-2.0) بالعربية الفصحى.
الاستعمال: python scripts/gen_silma.py --shard 0 --shards 6 [--limit 3]"""
import argparse, hashlib, json, os, subprocess, sys, time, glob
import silma_tts.api as sapi
from silma_tts.api import SilmaTTS

ap = argparse.ArgumentParser()
ap.add_argument('--shard', type=int, default=0)
ap.add_argument('--shards', type=int, default=1)
ap.add_argument('--limit', type=int, default=0)
ap.add_argument('--out', default='voice_out')
a = ap.parse_args()

VOICE = 'silma-v1-ar.ref'
items = json.load(open('speech.json', encoding='utf-8'))
items = [it for i, it in enumerate(items) if i % a.shards == a.shard]
if a.limit:
    items = items[: a.limit]
os.makedirs(a.out, exist_ok=True)

pkg = os.path.dirname(os.path.abspath(sapi.__file__))
refs = glob.glob(os.path.join(pkg, '**', 'ar.ref*.wav'), recursive=True)
print('reference samples:', refs, flush=True)
ref = refs[0]
ref_text = 'ويدقق النظر في القرآن الكريم وسائر الكتب السماوية ويتبع مسالك الرسل العظام عليهم الصلاة والسلام.'

tts = SilmaTTS()
manifest = {}
for it in items:
    f = hashlib.sha1(f"{VOICE}|{it['text']}".encode()).hexdigest()[:16] + '.mp3'
    mp3 = os.path.join(a.out, f)
    if not os.path.exists(mp3):
        t0 = time.time()
        wav = mp3[:-4] + '.wav'
        tts.infer(ref_file=ref, ref_text=ref_text, gen_text=it['text'], file_wave=wav, seed=7, speed=0.92)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '24000', '-b:a', '64k', mp3], check=True)
        os.remove(wav)
        print(f"{it['key']}: {time.time() - t0:.1f}s", flush=True)
    manifest[it['key']] = f
json.dump(manifest, open(os.path.join(a.out, f'manifest-{a.shard}.json'), 'w'), ensure_ascii=False)
print('done', len(manifest))
