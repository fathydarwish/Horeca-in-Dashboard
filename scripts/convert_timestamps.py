from datetime import datetime, timezone
from pathlib import Path
import re


def timestamp_to_date(match: str) -> str:
    stamp = int(match)
    return datetime.fromtimestamp(stamp / 1000, timezone.utc).strftime("%Y-%m-%d")


def main() -> None:
    path = Path("test.html")
    text = path.read_text(encoding="utf-8")
    pattern = r'"(\d{10,13})"'

    def replace(match: re.Match[str]) -> str:  # type: ignore[name-defined]
        return f'"{timestamp_to_date(match.group(1))}"'

    new_text = re.sub(pattern, replace, text)
    if new_text == text:
        print("no timestamps found")
        return
    path.write_text(new_text, encoding="utf-8")
    print("timestamps converted")


if __name__ == "__main__":
    main()