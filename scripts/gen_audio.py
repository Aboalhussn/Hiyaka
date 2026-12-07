"""يولّد ملفات صوت طبيعية (Microsoft neural voices عبر edge-tts) لكل خطوة.
الملفات تنحفظ باسم بصمة النص، فالنص اللي ما تغيّر ما ينعاد توليده."""
import asyncio, hashlib, json, os, sys
import edge_tts

VOICE = os.environ.get('HIYAKA_VOICE', 'ar-IQ-RanaNeural')
RATE = os.environ.get('HIYAKA_RATE', '-8%')
OUT = 'public/audio'
os.makedirs(OUT, exist_ok=True)
items = json.load(open('speech.json', encoding='utf-8'))

def fname(text):
    return hashlib.sha1(f'{VOICE}|{RATE}|{text}'.encode()).hexdigest()[:16] + '.mp3'

async def one(sem, it, manifest, failed):
    f = fname(it['text'])
    path = os.path.join(OUT, f)
    if not (os.path.exists(path) and os.path.getsize(path) > 1000):
        async with sem:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(it['text'], VOICE, rate=RATE).save(path)
                    break
                except Exception as e:  # noqa
                    if attempt == 3:
                        failed.append((it['key'], str(e)))
                        return
                    await asyncio.sleep(2 + attempt * 3)
    manifest[it['key']] = f

async def main():
    sem = asyncio.Semaphore(4)
    manifest, failed = {}, []
    await asyncio.gather(*(one(sem, it, manifest, failed) for it in items))
    used = set(manifest.values())
    for f in os.listdir(OUT):
        if f.endswith('.mp3') and f not in used:
            os.remove(os.path.join(OUT, f))
    json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False)
    print(f'audio ok: {len(manifest)}/{len(items)}  failed: {len(failed)}')
    for k, e in failed[:10]:
        print('  fail', k, e)
    if len(manifest) < len(items) * 0.9:
        sys.exit(1)

asyncio.run(main())
