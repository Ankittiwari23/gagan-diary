import os

SRC_DIR = "src"
EXTENSIONS = (".ts", ".tsx", ".css")
fixed = []
checked = 0

for root, dirs, files in os.walk(SRC_DIR):
    for fname in files:
        if not any(fname.endswith(ext) for ext in EXTENSIONS):
            continue
        fpath = os.path.join(root, fname)
        checked += 1
        with open(fpath, "r", encoding="utf-8") as f:
            content = f.read()

        stripped = content.lstrip("\n\r")
        if len(stripped) != len(content):
            with open(fpath, "w", encoding="utf-8") as f:
                f.write(stripped)
            blank_count = len(content) - len(stripped)
            fixed.append((fpath, blank_count))

print(f"Checked {checked} files")
if fixed:
    print(f"\nFixed {len(fixed)} files with leading blank lines:")
    for path, count in fixed:
        print(f"  {path} — removed {count} leading blank chars")
else:
    print("No files had leading blank lines. All good!")