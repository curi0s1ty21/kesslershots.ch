#!/usr/bin/env python3
"""Write site/assets/tailwind.css: Tailwind with only the classes the site uses.

The full Tailwind 2.2 build (vendor/, not served) is 2.9 MB. A rule is kept if every
class in one of its selectors appears somewhere in the site's HTML or JavaScript,
so classes that scripts add (such as translate-x-full) are kept too, as long as
their names are written out in full. Rules without classes (the reset) are kept.

Run it after adding Tailwind classes: ./dev css
"""

import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent / "site"
SOURCE = ROOT.parent / "vendor" / "tailwind-2.2.19.min.css"
TARGET = ROOT / "assets" / "tailwind.css"

CLASS = re.compile(r"\.((?:\\.|[A-Za-z0-9_-])+)")
TOKEN = re.compile(r"[^\s\"'`<>=]+")


def used_tokens():
    tokens = set()
    for file in list(ROOT.rglob("*.html")) + list(ROOT.rglob("*.js")):
        for token in TOKEN.findall(file.read_text(errors="replace")):
            tokens.add(token)
            # class="a b" and classList.add('a') put names next to punctuation.
            tokens.update(t for t in re.split(r"[(),;{}]", token) if t)
    return tokens


def classes(selector):
    return [re.sub(r"\\(.)", r"\1", c) for c in CLASS.findall(selector)]


def split_blocks(css):
    """Yield (prelude, body) for each top-level block. Body has no outer braces."""
    i, depth, start, prelude = 0, 0, 0, ""
    while i < len(css):
        char = css[i]
        if char == "{":
            if depth == 0:
                prelude, start = css[start:i].strip(), i + 1
            depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0:
                yield prelude, css[start:i]
                start = i + 1
        i += 1


def purge(css, used):
    out = []
    for prelude, body in split_blocks(css):
        if prelude.startswith("@media") or prelude.startswith("@supports"):
            inner = purge(body, used)
            if inner:
                out.append(f"{prelude}{{{inner}}}")
        elif prelude.startswith("@"):
            out.append(f"{prelude}{{{body}}}")
        else:
            keep = [s for s in prelude.split(",") if all(c in used for c in classes(s))]
            if keep:
                out.append(f"{','.join(keep)}{{{body}}}")
    return "".join(out)


def main():
    css = re.sub(r"/\*.*?\*/", "", SOURCE.read_text(), flags=re.S)
    result = "/*! tailwindcss v2.2.19 | MIT License | https://tailwindcss.com */" + purge(css, used_tokens())
    TARGET.write_text(result + "\n")
    print(f"{TARGET.relative_to(ROOT.parent)}: {len(result) // 1024} KB (from {SOURCE.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
