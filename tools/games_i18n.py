"""Вставляет перевод (английский и украинский) во встроенные игры games/*.html (кроме тренажёров и «Порядка действий»).

Запуск:
  python tools/games_i18n.py              — вставить слой перевода во все игры из GAMES
  python tools/games_i18n.py missing      — показать русские фразы игр, которых нет в словарях (JSON-заготовка)
  python tools/games_i18n.py missing morboy
Потом заново встроить игры: python tools/embed_tanchiki.py games/<игра>.html <блок> (блоки — в GAMES ниже).

Как это работает — так же, как у тренажёров (tools/trainers_i18n.py, тот же код слоя): между <!--fm-i18n--> и <!--/fm-i18n-->
вставляется словарь «русская фраза → [английский, украинский]» из tools/games_i18n/<игра>.json и код, который заменяет фразы
в тексте страницы, в атрибутах title/placeholder/aria-label и на холсте (fillText/strokeText/measureText). Язык передаёт приложение
(index.html, fmGame: window.FM_LANG); при русском слой ничего не делает. Переводится только то, что видит человек: строки в коде,
сообщения по сети и сохранения не меняются. Новая русская фраза в игре — добавить в JSON (команда missing покажет), запустить скрипт.
В отличие от тренажёров, однобуквенных единиц (В, А, м, с) здесь нет: «В» в начале фразы — предлог.
Кроссворд (krossvord.html): слова и подсказки — свои наборы на трёх языках в самой игре, слоем переводится только интерфейс.
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from trainers_i18n import LAYER, BEGIN, END  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# игра (games/<игра>.html, tools/games_i18n/<игра>.json) → блок в index.html
GAMES = {
    "tanchiki": "tk-src", "samolety": "sm-src", "durak": "dr-src", "debertz": "db-src", "chess": "cs-src",
    "checkers": "cr-src", "nardy": "nd-src", "morboy": "mb-src", "sudoku": "su-src", "pyatnashki": "p15-src",
    "more2048": "g2-src",
}
CY = re.compile(r"[А-Яа-яЁёІіЇїЄєҐґ]")


def dict_of(game):
    p = os.path.join(ROOT, "tools", "games_i18n", game + ".json")
    return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}


# Слой тренажёров с двумя дополнениями: ключ «=фраза» переводится, только если строка целиком равна фразе
# (короткие надписи и буквы на холсте, которые нельзя менять внутри предложений), и перевод alert/confirm/prompt.
GLAYER = LAYER.replace(
    "keys=Object.keys(D).sort(", 'keys=Object.keys(D).filter(function(k){return k.charAt(0)!=="="}).sort(').replace(
    "function T(s){if(typeof s!==\"string\"||!CY.test(s))return s;",
    "function T(s){if(typeof s!==\"string\"||!CY.test(s))return s;var q=s.trim(),e=D[\"=\"+q];if(e)return s.replace(q,e[X]);").replace(
    "function start(){",
    "[\"alert\",\"confirm\",\"prompt\"].forEach(function(f){var o=window[f];if(o)window[f]=function(m){if(arguments.length)arguments[0]=T(String(m));return o.apply(window,arguments)}});\nfunction start(){")
assert GLAYER.count('D["="+q]') == 1 and GLAYER.count("filter(function(k)") == 1 and GLAYER.count('"alert"') == 1


def build(game):
    js = json.dumps(dict_of(game), ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return BEGIN + GLAYER.replace("__DICT__", js) + END


def strip_layer(s):
    return re.sub(re.escape(BEGIN) + r".*?" + re.escape(END), "", s, flags=re.S)


def fragments(game):
    """Русские куски текста игры: строки в кавычках, текст между тегами, части шаблонов `…${}…` (без комментариев)."""
    s = strip_layer(open(os.path.join(ROOT, "games", game + ".html"), encoding="utf-8").read())
    s = re.sub(r"<!--.*?-->", "", s, flags=re.S)
    s = re.sub(r"/\*.*?\*/", "", s, flags=re.S)
    s = re.sub(r"(?m)(^|[\s;{}),])//[^\n]*", r"\1", s)
    s = s.replace("${", "\x00").replace("\\n", "\n")
    out = []
    for m in re.finditer(r"[^'\"`<>\x00}\n]+", s):
        t = m.group(0)
        if not CY.search(t):
            continue
        t = t.strip(" \t+,;:")
        if t and t not in out:
            out.append(t)
    return out


def missing(game):
    d = dict_of(game)
    keys = sorted((k for k in d if not k.startswith("=")), key=len, reverse=True)
    res = []
    for f in fragments(game):
        if "=" + f in d:
            continue
        r = f
        for k in keys:
            r = r.replace(k, "")
        if CY.search(r):
            res.append(f)
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    a = sys.argv[1:]
    if a and a[0] == "missing":
        for g in (a[1:] or GAMES):
            m = missing(g)
            print("==", g, len(m))
            if m:
                print(json.dumps({x: ["", ""] for x in m}, ensure_ascii=False, indent=0))
        return
    for g in GAMES:
        p = os.path.join(ROOT, "games", g + ".html")
        s = open(p, encoding="utf-8", newline="").read()
        nl = "\r\n" if "\r\n" in s else "\n"
        s = strip_layer(s)
        i = s.index("<head>") + len("<head>")
        s = s[:i] + build(g).replace("\n", nl) + s[i:]
        open(p, "w", encoding="utf-8", newline="").write(s)
        print(g, "ok", len(dict_of(g)), "фраз")


if __name__ == "__main__":
    main()
