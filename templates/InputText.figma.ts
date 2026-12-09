// url=<NAUTILIS_FILE>?node-id=7-150
// source=Common/Src/dv/libs/app/ui/MiscUi.h
// component=ui::inputText
import figma from 'figma'
const instance = figma.selectedInstance

// Text is runtime data; Hovered/Active are interaction state. Only Disabled changes the call.
const leftLabel = instance.getBoolean('Left label')
const rightLabel = instance.getBoolean('Right label')
const label = leftLabel ? instance.getString('Label') : instance.getString('Right label text')
const disabled = instance.getEnum('State', {
  'Normal': false,
  'Hovered': false,
  'Active': false,
  'Disabled': true,
})

let input
if (leftLabel) {
  // Left-label form; match the target panel (most Nautilis panels use the plain right-label calls).
  input = figma.code`imgui::drawItemLeftLabel(${JSON.stringify(label)}, [&] {
    return ui::inputText(${JSON.stringify('##' + label)}, text);
});`
} else if (rightLabel) {
  input = figma.code`ui::inputText(${JSON.stringify(label)}, text);`
} else {
  input = figma.code`ui::inputText("##text", text);`
}

const numericNote = figma.code`// Numeric field? Use imgui::inputFloat / inputDouble / inputInt instead: the value
// commits on Enter, and clicking away without Enter discards the edit
// (imgui::inputFloatOnDeactivate commits when the field loses focus).`

export default {
  example: disabled
    ? figma.code`${numericNote}
ImGui::BeginDisabled(!isEnabled);
${input}
ImGui::EndDisabled();
imgui::tooltip(reasonDisabled, 0.5f);`
    : figma.code`${numericNote}
${input}`,
  imports: ['#include "dv/libs/app/ui/MiscUi.h"', '#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'input-text',
  metadata: { nestable: true },
}
