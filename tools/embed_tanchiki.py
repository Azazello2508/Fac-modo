"""Встраивает игру в index.html приложения Fac Modo.

Запуск: python tools/embed_tanchiki.py <путь к index.html игры> [id блока]
id блока: tk-src — «Танчики» (по умолчанию), sm-src — «Самолётики»,
dr-src, db-src, cs-src, cr-src, nd-src — дурак, деберц, шахматы, шашки, нарды,
mb-src, su-src, p15-src, kw-src, g2-src — морской бой, судоку, пятнашки, кроссворд, морская 2048,
to-src (Порядок действий), tr-src, tm-src, ts-src, te-src — тренажёры электромеханика, механика, судовых систем и электроники.
Скрипт меняет только блок <script type="text/plain" id="...">…</script>.
Печатает changed=true, если игра в приложении обновилась.
"""
import base64, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import game_guard

game_path = sys.argv[1]
block_id = sys.argv[2] if len(sys.argv) > 2 else "tk-src"
app_path = "index.html"
g = open(game_path, encoding="utf-8").read()
s = open(app_path, encoding="utf-8", newline="").read()

# Внутри Fac Modo игре не нужны Telegram, свой манифест, иконки и офлайн-кэш.
g = re.sub(r'<script src="https://telegram\.org/js/telegram-web-app\.js"></script>', "", g)
g = re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>', "", g)
g = re.sub(r"if\('serviceWorker' in navigator\)navigator\.serviceWorker\.register\('sw\.js'\)\.catch\(\(\)=>\{\}\);", "", g)
# Ссылка «← Меню» ведёт на меню игр, которого в приложении нет: выход — кнопка «✕ Выйти».
g = re.sub(r'\s*<a href="index\.html">← Меню</a>', "", g)

# Сторож: игра с опасным кодом (доступ к данным приложения, чужие сайты, спрятанный код) не встраивается
bad = game_guard.check(g, block_id)
if bad:
    sys.exit("Игра " + block_id + " НЕ встроена — сторож нашёл опасное: " + "; ".join(bad))

b64 = base64.b64encode(g.encode("utf-8")).decode()
pat = re.compile(r'(<script type="text/plain" id="' + re.escape(block_id) + r'">)([^<]*)(</script>)')
m = pat.search(s)
if not m:
    sys.exit("В index.html не найден блок игры " + block_id)
if m.group(2) == b64:
    print("changed=false")
    sys.exit(0)
s = s[:m.start(2)] + b64 + s[m.end(2):]
open(app_path, "w", encoding="utf-8", newline="").write(s)
print("changed=true")
