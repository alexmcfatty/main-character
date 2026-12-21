import sys
import re as _re
def codeonly(s):
    # Keyword swaps for jsc only, applied to code and never to plan data: whole words, at statement starts.
    return _re.sub(r'(^|[;{}\n]\s*)(const|let)\b',lambda m:m.group(1)+'var',s)
h=open(sys.argv[1]).read()
s=h.index('const P=[');e=h.index('const LIB=')
seg=h[s:e]
i=h.index('const pace=');j=h.index('function setActive',i)
fn=h[i:j]
fn=fn[:fn.index('function pickVersion')]+fn[fn.index('function schedFor'):] if 'function schedFor' in fn else fn
out='var EX={};function guessM(){return "Cardio"}\n'+seg+'\n'+fn+'\n'
open(sys.argv[2],'w').write('var EX={};function guessM(){return "Cardio"}\n'+codeonly(seg)+'\n'+codeonly(fn)+'\n')  # data literals are JSON-safe here only because codeonly() never touches text after a quote
