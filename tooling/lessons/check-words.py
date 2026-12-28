# Compares the transcribed words of a take with the text it was made from; prints every difference.
# python3 check-words.py <take-text.txt> <scribe-words.json>. docs/LESSON_RULES.md
import difflib
import json
import re
import sys


def norm(s):
    return re.sub(r"[^a-z0-9'-]", '', s.lower())


text = open(sys.argv[1]).read().split()
words = [w for w in json.load(open(sys.argv[2]))['words'] if w['type'] == 'word']
a, b = [norm(t) for t in text], [norm(w['text']) for w in words]
print(len(a), 'words in the text,', len(b), 'in the take')
bad = [o for o in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if o[0] != 'equal']
for tag, i, j, k, m in bad:
    at = words[min(k, len(words) - 1)]['start']
    print(f'{tag} at {at:.2f} s: text {text[i:j]}, take {[w["text"] for w in words[k:m]]}')
sys.exit(1 if bad else 0)
