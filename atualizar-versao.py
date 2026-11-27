#!/usr/bin/env python3
"""Carimba uma versão nova em todos os imports/arquivos do site (docs/).
Assim o navegador nunca mistura arquivos novos com arquivos antigos guardados em cache.
Rode antes de cada publicação:  python3 atualizar-versao.py"""
import re, glob, os, datetime
v = datetime.datetime.now().strftime("%Y%m%d%H%M%S")
pasta = os.path.join(os.path.dirname(os.path.abspath(__file__)), "docs")
padrao_js = re.compile(r'''((?:from|import)\s*\(?\s*)(["'])\./([\w.-]+\.js)(?:\?v=[^"']*)?\2''')
padrao_css = re.compile(r'''href="(style\.css|manifest\.json)(?:\?v=[^"]*)?"''')
for f in glob.glob(os.path.join(pasta, "*.html")) + glob.glob(os.path.join(pasta, "*.js")):
    if f.endswith("sw.js"): continue
    s = open(f, encoding="utf-8").read()
    n = padrao_js.sub(lambda m: f'{m.group(1)}{m.group(2)}./{m.group(3)}?v={v}{m.group(2)}', s)
    n = padrao_css.sub(lambda m: f'href="{m.group(1)}?v={v}"', n)
    if n != s: open(f, "w", encoding="utf-8").write(n)
print("versão", v)
