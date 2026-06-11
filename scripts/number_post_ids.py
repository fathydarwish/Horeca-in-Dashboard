import re
from pathlib import Path

path = Path("test.html")
original = path.read_text(encoding="utf-8")
has_newline = original.endswith("\n")
lines = original.splitlines()
pattern = re.compile(r"^(\s*\()\s*,")
post_counter = 1
in_posts = False
updated_lines = []

for line in lines:
    stripped = line.lstrip()
    if stripped.startswith("INSERT INTO posts"):
        in_posts = True
        updated_lines.append(line)
        continue
    if stripped.startswith("INSERT INTO") and not stripped.startswith("INSERT INTO posts"):
        in_posts = False
        updated_lines.append(line)
        continue

    match = pattern.match(line)
    if in_posts and match:
        updated_lines.append(f"{match.group(1)}{post_counter}," + line[match.end():])
        post_counter += 1
        continue

    updated_lines.append(line)

new_text = "\n".join(updated_lines)
if has_newline:
    new_text += "\n"
path.write_text(new_text, encoding="utf-8")
