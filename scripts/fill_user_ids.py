from pathlib import Path
import re

path = Path("test.html")
text = path.read_text(encoding="utf-8")
lines = text.splitlines()
blank_pattern = re.compile(r'^(\s*)\(\s*,')
id_pattern = re.compile(r'^\s*\(\s*(\d+)\s*,')
last_id = None
new_lines = []

for line in lines:
    blank_match = blank_pattern.match(line)
    if blank_match:
        if last_id is None:
            raise ValueError("blank user_id before numeric id")
        line = blank_pattern.sub(
            lambda m: f"{m.group(1)}({last_id},", line, count=1
        )
    else:
        id_match = id_pattern.match(line)
        if id_match:
            last_id = id_match.group(1)
    new_lines.append(line)

text2 = "\n".join(new_lines)
if text.endswith("\n"):
    text2 += "\n"

if text2 == text:
    print("no changes needed")
else:
    path.write_text(text2, encoding="utf-8")
    print("updated blanks")