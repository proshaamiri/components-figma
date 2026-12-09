#!/usr/bin/env python3
"""Turn tokens/tokens.json into a generated C++ header of DV ImGui tokens.

tokens.json is exported from the nautilis Figma file's Foundations page (Palette, Theme,
Typography collections). This script does not talk to Figma; it only transforms the already
exported JSON. See tokens/tokens.json for how it's produced.

This repo is a standalone extract of DVCode's Common/Figma/ -- see README.md. The generated
header is only meaningful inside a DVCode checkout (it needs the real imgui.h to cross-check
ImGuiCol_ slot names, and it's meant to land under Common/Src/dv/libs/render/detail/), so point
this at one with --dvcode-root, or pass --imgui-header/--out explicitly:

Usage:
    python scripts/generate_tokens.py --dvcode-root /path/to/DVCode
        [--tokens tokens/tokens.json]    # default: tokens.json next to this repo's scripts/ dir
        [--check]                        # exit 1 if --out would change, instead of writing it

    # or, independently of a DVCode checkout layout:
    python scripts/generate_tokens.py --imgui-header /path/to/imgui.h --out /path/to/DvTokens.generated.h

Output lands under the dv::tokens namespace, deliberately separate from the hand-written
imgui::colors:: table in ImGuiDv.h, so this file can be reviewed and diffed on its own before
anyone decides to point existing call sites at it.
"""
import argparse
import json
import re
import sys
from pathlib import Path

THIS_REPO_ROOT = Path(__file__).resolve().parents[1]

# Matches "ImGuiCol_Foo," / "ImGuiCol_Foo = ..." inside the ImGuiCol_ enum, stopping at COUNT.
IMGUI_COL_RE = re.compile(r"^\s*ImGuiCol_([A-Za-z0-9]+)\s*[,=]")
IDENT_RE = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")


def load_tokens(path: Path) -> dict:
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def load_imgui_col_names(imgui_header: Path) -> set:
    """Return the set of real ImGuiCol_<Name> suffixes, e.g. {"Text", "WindowBg", ...}."""
    names = set()
    in_enum = False
    for line in imgui_header.read_text(encoding="utf-8").splitlines():
        if "enum ImGuiCol_" in line:
            in_enum = True
            continue
        if not in_enum:
            continue
        if "ImGuiCol_COUNT" in line:
            break
        m = IMGUI_COL_RE.match(line)
        if m:
            names.add(m.group(1))
    if not names:
        raise RuntimeError(f"Found no ImGuiCol_ entries in {imgui_header}; enum markers may have moved.")
    return names


def hex_to_imvec4(hex_str: str):
    h = hex_str.lstrip("#")
    if len(h) == 6:
        h += "ff"
    if len(h) != 8:
        raise ValueError(f"Unexpected color token {hex_str!r}; expected #rrggbb or #rrggbbaa")
    r, g, b, a = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4, 6))
    return (r, g, b, a)


def imvec4_braces(rgba) -> str:
    """Just the brace-init list, e.g. "{1.0f, 0.4f, 0.4f, 1.0f}" — callers supply the ImVec4 type."""
    return "{%.6ff, %.6ff, %.6ff, %.6ff}" % rgba


def last_segment(name: str) -> str:
    # "imgui::colors::readOnlyFeatureCube" has no "/" and is already the bare identifier.
    return name.rsplit("/", 1)[-1].rsplit("::", 1)[-1]


def lower_first(ident: str) -> str:
    return ident[:1].lower() + ident[1:] if ident else ident


def palette_identifier(name: str) -> str:
    return lower_first(last_segment(name))


def theme_extra_identifier(name: str) -> str:
    """Identifier for a Theme entry that isn't a real ImGuiCol_ slot (Semantic/Pill/custom)."""
    category, _, leaf = name.partition("/")
    if not leaf:
        return lower_first(last_segment(name))
    if category == "Semantic":
        # Matches existing hand-written code: Semantic/TooltipInfo -> colors::tooltipInfo.
        return lower_first(leaf)
    # Other custom categories (Pill, ...): prefix with the category so "Selected"/"Default"
    # don't read as generic palette names.
    return lower_first(category) + leaf


def build_colors_namespace(palette: dict, theme: dict, imgui_cols: set) -> str:
    out = ["    namespace colors {"]
    seen = set()

    out.append("        // Palette - tokens/tokens.json \"palette\" (Foundations > Palette, node 6:7).")
    for name, hex_value in palette.items():
        ident = palette_identifier(name)
        if not IDENT_RE.match(ident):
            print(f"warning: skipping palette token {name!r}, derived identifier {ident!r} isn't valid C++", file=sys.stderr)
            continue
        if ident in seen:
            print(f"warning: duplicate identifier {ident!r} from {name!r}, keeping first", file=sys.stderr)
            continue
        seen.add(ident)
        out.append(f"        constexpr ImVec4 {ident}{imvec4_braces(hex_to_imvec4(hex_value))}; // {name}")

    out.append("")
    out.append("        // Custom DV additions from Theme that aren't real ImGuiCol_ slots")
    out.append("        // (Foundations > Theme, node 6:237: Semantic/*, Pill/*, and one-off names).")
    for name, hex_value in theme.items():
        if last_segment(name) in imgui_cols:
            continue  # real ImGuiCol_ slot; handled by theme::applyDark() instead
        ident = theme_extra_identifier(name)
        if not IDENT_RE.match(ident):
            print(f"warning: skipping theme token {name!r}, derived identifier {ident!r} isn't valid C++", file=sys.stderr)
            continue
        if ident in seen:
            print(f"warning: duplicate identifier {ident!r} from {name!r}, keeping first", file=sys.stderr)
            continue
        seen.add(ident)
        out.append(f"        constexpr ImVec4 {ident}{imvec4_braces(hex_to_imvec4(hex_value))}; // {name}")

    out.append("    } // namespace colors")
    return "\n".join(out)


def build_theme_apply(theme: dict, imgui_cols: set) -> str:
    out = [
        "    namespace theme {",
        "        // Apply the Dark theme. Light is the inverted Dark theme (see setupImGuiTheme()).",
        "        inline void applyDark(ImGuiStyle& style) {",
    ]
    for name, hex_value in theme.items():
        leaf = last_segment(name)
        if leaf not in imgui_cols:
            continue
        out.append(f"            style.Colors[ImGuiCol_{leaf}] = ImVec4{imvec4_braces(hex_to_imvec4(hex_value))}; // {name}")
    out.append("        }")
    out.append("    } // namespace theme")
    return "\n".join(out)


def build_typography_namespace(typography: dict) -> str:
    out = ["    namespace typography {"]
    seen = set()
    for name, font in typography.items():
        ident = lower_first(last_segment(name))
        if not IDENT_RE.match(ident) or ident in seen:
            continue
        seen.add(ident)
        out.append(
            f"        constexpr float {ident}Size = {float(font['size']):.6f}f; "
            f"// {name}: {font['family']} {font['style']}"
        )
    out.append("    } // namespace typography")
    return "\n".join(out)


def generate(tokens: dict, imgui_cols: set) -> str:
    palette = tokens["palette"]
    theme = tokens["theme"]
    typography = tokens.get("typography", {})
    exported_at = tokens.get("source", {}).get("exportedAt", "unknown")
    file_key = tokens.get("source", {}).get("fileKey", "unknown")

    colors_ns = build_colors_namespace(palette, theme, imgui_cols)
    theme_ns = build_theme_apply(theme, imgui_cols)
    typography_ns = build_typography_namespace(typography)

    return f"""\
// GENERATED FILE. Do not edit by hand.
// Regenerate with: python scripts/generate_tokens.py --dvcode-root <path>
// Source: nautilis Figma file ({file_key}), Foundations page, Palette/Theme/Typography.
// Last synced: {exported_at}
//
// Lives under dv::tokens so it can be reviewed and diffed independently of the hand-written
// imgui::colors:: table in ImGuiDv.h; nothing currently includes this file.
#pragma once

#include "imgui.h"

namespace dv::tokens {{

{colors_ns}

{theme_ns}

{typography_ns}

}} // namespace dv::tokens
"""


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--dvcode-root", type=Path, default=None,
                         help="path to a DVCode checkout; fills in --imgui-header and --out if they're not given")
    parser.add_argument("--tokens", type=Path, default=THIS_REPO_ROOT / "tokens/tokens.json")
    parser.add_argument("--imgui-header", type=Path, default=None,
                         help="path to DVCode's Common/Libs/imgui/imgui.h (required unless --dvcode-root is given)")
    parser.add_argument("--out", type=Path, default=None,
                         help="output header path (required unless --dvcode-root is given)")
    parser.add_argument("--check", action="store_true", help="exit 1 if --out would change instead of writing it")
    args = parser.parse_args()

    if args.dvcode_root:
        args.imgui_header = args.imgui_header or (args.dvcode_root / "Common/Libs/imgui/imgui.h")
        args.out = args.out or (args.dvcode_root / "Common/Src/dv/libs/render/detail/DvTokens.generated.h")
    if not args.imgui_header or not args.out:
        parser.error("pass --dvcode-root, or both --imgui-header and --out explicitly")

    tokens = load_tokens(args.tokens)
    imgui_cols = load_imgui_col_names(args.imgui_header)
    generated = generate(tokens, imgui_cols)

    if args.check:
        current = args.out.read_text(encoding="utf-8") if args.out.exists() else None
        if current != generated:
            print(f"{args.out} is out of date with {args.tokens}", file=sys.stderr)
            return 1
        print("up to date")
        return 0

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(generated, encoding="utf-8")
    print(f"wrote {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
