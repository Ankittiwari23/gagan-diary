import os
import re
import subprocess
import json

PROJECT = "."  # run from inside gagan-diary folder

def check_versions():
    print("=" * 50)
    print("1. CHECKING INSTALLED VERSIONS")
    print("=" * 50)
    try:
        result = subprocess.run(["node", "-v"], capture_output=True, text=True)
        print(f"   Node.js: {result.stdout.strip()}")
    except:
        print("   Node.js: NOT FOUND")

    pkg_lock = os.path.join(PROJECT, "node_modules", "next", "package.json")
    for dep in ["next", "react", "react-dom", "framer-motion", "tailwindcss"]:
        p = os.path.join(PROJECT, "node_modules", dep, "package.json")
        if os.path.exists(p):
            with open(p, "r", encoding="utf-8") as f:
                data = json.load(f)
                print(f"   {dep}: {data.get('version', '???')}")
        else:
            print(f"   {dep}: NOT INSTALLED")

def check_files():
    print("\n" + "=" * 50)
    print("2. CHECKING FILES FOR ISSUES")
    print("=" * 50)

    src_dir = os.path.join(PROJECT, "src")
    issues = []

    for root, dirs, files in os.walk(src_dir):
        for fname in files:
            if not fname.endswith((".ts", ".tsx", ".css")):
                continue
            fpath = os.path.join(root, fname)
            rel = os.path.relpath(fpath, PROJECT)

            with open(fpath, "r", encoding="utf-8") as f:
                content = f.read()

            # Check for empty files
            if len(content.strip()) == 0:
                issues.append(f"   EMPTY FILE: {rel}")
                continue

            # Check for BOM or weird chars at start
            if content and ord(content[0]) > 127:
                issues.append(f"   BOM/WEIRD CHAR at start: {rel} (char code: {ord(content[0])})")

            # For .tsx/.ts files, check exports
            if fname.endswith((".tsx", ".ts")):
                has_default_export = bool(re.search(r'export\s+default\s+', content))
                has_named_export = bool(re.search(r'export\s+(function|const|class|interface|type)\s+', content))

                if not has_default_export and not has_named_export:
                    issues.append(f"   NO EXPORTS: {rel}")

                # Check if "use client" files have it properly
                lines = content.split("\n")
                non_empty_lines = [l.strip() for l in lines if l.strip()]
                if non_empty_lines and non_empty_lines[0] == '"use client";':
                    pass  # good
                elif any('"use client"' in l for l in lines):
                    # use client exists but not as first non-empty line
                    for i, l in enumerate(lines):
                        if '"use client"' in l:
                            if i > 0 and any(lines[j].strip() for j in range(i)):
                                issues.append(f"   'use client' NOT FIRST LINE: {rel} (found at line {i+1})")
                            break

    # Check specific critical files
    critical = [
        "src/components/theme/ThemeProvider.tsx",
        "src/components/ui/ErrorBoundary.tsx",
        "src/app/layout.tsx",
        "src/app/page.tsx",
        "src/app/globals.css",
        "src/lib/themes.ts",
        "src/lib/store/types.ts",
    ]

    print("\n   Critical file status:")
    for cf in critical:
        fpath = os.path.join(PROJECT, cf)
        if not os.path.exists(fpath):
            issues.append(f"   MISSING: {cf}")
            print(f"     MISSING: {cf}")
        else:
            with open(fpath, "r", encoding="utf-8") as f:
                content = f.read()
            size = len(content)
            lines = len(content.split("\n"))
            first_line = content.split("\n")[0][:60] if content else "(empty)"
            print(f"     OK: {cf} ({lines} lines, {size} bytes) -> {first_line}")

    if issues:
        print(f"\n   Found {len(issues)} issue(s):")
        for issue in issues:
            print(issue)
    else:
        print("\n   No issues found in file contents.")

def check_data():
    print("\n" + "=" * 50)
    print("3. CHECKING DATA FILES")
    print("=" * 50)

    data_files = [
        "data/diaries.json",
        "data/reviews.json",
        "data/messages.json",
        "data/settings.json",
    ]

    for df in data_files:
        fpath = os.path.join(PROJECT, df)
        if not os.path.exists(fpath):
            print(f"   MISSING: {df}")
        else:
            with open(fpath, "r", encoding="utf-8") as f:
                content = f.read().strip()
            if not content:
                print(f"   EMPTY: {df} (needs valid JSON)")
            else:
                try:
                    json.loads(content)
                    print(f"   OK: {df} ({len(content)} bytes)")
                except json.JSONDecodeError as e:
                    print(f"   INVALID JSON: {df} -> {e}")

def check_config():
    print("\n" + "=" * 50)
    print("4. CHECKING CONFIG FILES")
    print("=" * 50)

    configs = [
        "package.json",
        "tsconfig.json",
        "tailwind.config.ts",
        "postcss.config.js",
        "next.config.js",
        ".env.local",
    ]

    for cf in configs:
        fpath = os.path.join(PROJECT, cf)
        if not os.path.exists(fpath):
            print(f"   MISSING: {cf}")
        else:
            with open(fpath, "r", encoding="utf-8") as f:
                content = f.read()
            lines = len(content.split("\n"))
            print(f"   OK: {cf} ({lines} lines)")

if __name__ == "__main__":
    print("Gagan Diary - Project Health Check")
    print("Run this from inside the gagan-diary folder\n")
    check_versions()
    check_files()
    check_data()
    check_config()
    print("\n" + "=" * 50)
    print("DONE. Share the output above to diagnose the issue.")
    print("=" * 50)