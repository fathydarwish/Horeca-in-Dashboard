from __future__ import annotations

import calendar
from datetime import date, datetime
import re
from pathlib import Path

CURRENT_DATE = date(2026, 1, 13)
duration_pattern = re.compile(r"^\s*(?:\d+(?:\.\d+)?|\.\d+)\s*$")


def subtract_months(value: date, months: int) -> date:
    total_months = value.year * 12 + (value.month - 1) - months
    year = total_months // 12
    month = total_months % 12 + 1
    day = min(value.day, calendar.monthrange(year, month)[1])
    return date(year, month, day)


def parse_end_date(value: str) -> date | None:
    value = value.strip()
    if value == "CURRENT_DATE":
        return CURRENT_DATE
    if value.startswith('"') and value.endswith('"'):
        try:
            return datetime.strptime(value.strip('"'), "%Y-%m-%d").date()
        except ValueError:
            return None
    return None


def split_fields(content: str) -> list[str]:
    parts: list[str] = []
    buffer: list[str] = []
    inside_quote = False
    for ch in content:
        if ch == '"':
            inside_quote = not inside_quote
            buffer.append(ch)
        elif ch == ',' and not inside_quote:
            parts.append(''.join(buffer))
            buffer = []
        else:
            buffer.append(ch)
    parts.append(''.join(buffer))
    return parts


def replace_value(original: str, new_value: str) -> str:
    leading = original[: len(original) - len(original.lstrip())]
    trailing = original[len(original.rstrip()) :]
    return f"{leading}{new_value}{trailing}"


def main() -> None:
    path = Path("test.html")
    text = path.read_text(encoding="utf-8")
    lines = text.splitlines()
    updated = False
    result: list[str] = []

    for line in lines:
        stripped = line.lstrip()
        if not stripped.startswith("("):
            result.append(line)
            continue

        open_idx = line.find("(")
        close_idx = line.rfind(")")
        if open_idx == -1 or close_idx == -1 or close_idx <= open_idx:
            result.append(line)
            continue

        content = line[open_idx + 1 : close_idx]
        fields = split_fields(content)
        if len(fields) < 6:
            result.append(line)
            continue

        start_field = fields[3]
        if not duration_pattern.match(start_field):
            result.append(line)
            continue

        try:
            duration_years = float(start_field.strip())
        except ValueError:
            result.append(line)
            continue

        end_field = fields[4]
        end_date = parse_end_date(end_field)
        if end_date is None:
            result.append(line)
            continue

        months = round(duration_years * 12)
        start_date = subtract_months(end_date, int(months))
        new_field = replace_value(start_field, f'"{start_date:%Y-%m-%d}"')
        if new_field == start_field:
            result.append(line)
            continue

        fields[3] = new_field
        new_content = ",".join(fields)
        new_line = f"{line[:open_idx+1]}{new_content}{line[close_idx:]}"
        result.append(new_line)
        updated = True

    if not updated:
        print("no duration start_dates updated")
        return

    path.write_text("\n".join(result) + ("\n" if text.endswith("\n") else ""), encoding="utf-8")
    print("start_dates re-based from durations")


if __name__ == "__main__":
    main()