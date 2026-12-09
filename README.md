# components-figma

Figma → code tooling for the **nautilis** Figma design system
([file](https://www.figma.com/design/PVKqUZDIqF7J8lKnswJ4mF/nautilis)), extracted from DVCode's
`Common/Figma/`. Figma stays the source of truth for the DV ImGui components and tokens used by
DarkVision's desktop apps (Nautilis and others); this repo holds the mapping and generation tooling
that turns it into code, kept separate from the DVCode monorepo it targets.

This is a snapshot, not a live sync: it doesn't track DVCode's history, and the two aren't
auto-synced. Pull changes over by hand when either side moves.

## What's here

- **`templates/*.figma.ts`** — Code Connect *template files* mapping each Nautilis component to the
  DV ImGui helper that implements it (`Button` → `ImGui::Button`/`imgui::conditionalButton`,
  `Checkbox` → `imgui::checkbox`, etc. — see the table below). Each file's `source=` header comment
  points at where that helper actually lives in DVCode (e.g.
  `Common/Src/dv/libs/render/detail/ImGuiDv.h`); that's a pointer back into DVCode for reference, not
  something this repo contains.
- **`tokens/tokens.json`** — an export of the nautilis file's Foundations page (Palette, Theme,
  Typography collections).
- **`scripts/generate_tokens.py`** — turns `tokens.json` into a generated C++ header
  (`dv::tokens::colors::*`, `dv::tokens::theme::applyDark()`, `dv::tokens::typography::*Size`).
- **`figma.config.json`** — Code Connect config for the template files.

| Figma component | Code |
|---|---|
| Button | `ImGui::Button` / `imgui::conditionalButton` |
| ButtonWithIndicator | `imgui::buttonWithIndicator` |
| IconButton | `imgui::iconButton` |
| TextButton | `imgui::textButton` |
| PillToggle | `imgui::pillToggle` |
| Checkbox | `imgui::checkbox` (left label) / `ImGui::Checkbox` / `conditionalCheckbox` |
| RadioButton | `ImGui::RadioButton` / `imgui::conditionalRadioButton` |
| SliderFloat | `imgui::sliderFloat` |
| DragFloat | `imgui::dragFloatLeftLabel` / `ImGui::DragFloat` |
| Combo | `imgui::beginCombo` / `endCombo` |
| InputText | `ui::inputText` (+ `imgui::drawItemLeftLabel`) |
| HighlightedField | `imgui::highlight` |
| CopyableProperty | `imgui::showCopyableProperty` |
| HelpMarker | `imgui::helpMarker` |
| Tooltip | `imgui::tooltip` |
| TooltipToast | `TooltipToaster::setInfo` (Nautilis) |

## How the templates are used

DarkVision's Figma team is on the Professional plan, and Code Connect needs Organization or
Enterprise, so these templates are **not published** to Figma. Inside DVCode, the `/figma-implement`
skill reads them from a checkout of this repo (or its own copy) instead: it matches each instance in
a design to the template whose `url=` header has the same node id, and applies that mapping to the
instance's property values. The designer's component descriptions in Figma carry the same intent for
anyone reading the file directly.

The files stay in the publishable Code Connect format so they can be uploaded unchanged if the plan
changes:

```bash
npx @figma/code-connect@latest connect publish --config figma.config.json --token "$FIGMA_ACCESS_TOKEN"
```

### Adding a template

1. Make sure the component is published in the Figma library and copy its node id (`node-id=X-Y` in
   the URL).
2. Copy the closest existing template, update the `url=`, `source=` and `component=` header
   comments, and map **every** variant value in each `getEnum` call (an unmapped value renders as
   `undefined`).
3. Use property names exactly as Figma shows them; they are case-sensitive.
4. If the mapped helper lives in DVCode, carry the change over there too (same PR or a linked one) —
   this repo and DVCode aren't auto-synced.

## Tokens

`tokens.json` is exported by hand today: the Figma Variables REST API needs an Enterprise plan,
which this team doesn't have, so there's no automatic fetch. Export it with the Figma MCP/plugin
(`get_variable_defs` on the Foundations page's Palette (`6:7`), Theme (`6:237`) and Typography
(`6:763`) node ids) and commit the refreshed file.

From there it's deterministic: `generate_tokens.py` turns `tokens.json` into a C++ header. It
cross-checks Theme entries against DVCode's real `ImGuiCol_` enum (parsed from `imgui.h`) so a slot
like `Button/Button` becomes `ImGuiCol_Button`, while non-engine entries (`Semantic/*`, `Pill/*`,
...) become extra `colors::` constants instead — so it needs a DVCode checkout to point at:

```bash
# regenerate DVCode's Common/Src/dv/libs/render/detail/DvTokens.generated.h
python scripts/generate_tokens.py --dvcode-root /path/to/DVCode

# CI-style: fail if that file would change
python scripts/generate_tokens.py --dvcode-root /path/to/DVCode --check

# or point at an imgui.h / output path directly, independent of the DVCode layout
python scripts/generate_tokens.py --imgui-header /path/to/imgui.h --out /path/to/DvTokens.generated.h
```

The generated header is namespaced `dv::tokens::*`, deliberately separate from the hand-written
`imgui::colors::` table in `ImGuiDv.h`, so it can be reviewed and diffed on its own before anyone
decides to adopt it. Nothing in DVCode includes it yet.

**Known gaps:**
- The Sizes/Spacing collection (control height, rounding, item spacing) isn't exported yet — those
  Figma variables aren't bound to a property `get_variable_defs` can read, only to text labels, so
  pulling them needs a different approach.
- This repo and DVCode's copy of these files can drift; there's no automation keeping them in sync
  yet.
