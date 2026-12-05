#!/usr/bin/env python3
"""v3.76 : fabrique assets/sons-reels.json (vrais bruitages Openverse, mp3 mono) à partir de assets/sons-reels/*.mp3.
Chaque fichier devient une entrée « nom » -> data:audio/mpeg;base64,... (le nom = nom du fichier sans .mp3)."""
import base64, glob, json, os
d = {}
for f in sorted(glob.glob('assets/sons-reels/*.mp3')):
    n = os.path.splitext(os.path.basename(f))[0]
    d[n] = 'data:audio/mpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
json.dump(d, open('assets/sons-reels.json', 'w'), separators=(',', ':'))
print(len(d), 'sons,', os.path.getsize('assets/sons-reels.json') // 1024, 'Ko')
