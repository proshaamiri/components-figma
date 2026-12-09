// url=<NAUTILIS_FILE>?node-id=7-184
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::beginCombo
import figma from 'figma'
const instance = figma.selectedInstance

// Hovered/Open are interaction state. Only Disabled changes the call.
const leftLabel = instance.getBoolean('Left label')
const rightLabel = instance.getBoolean('Right label')
const label = leftLabel ? instance.getString('Label') : instance.getString('Right label text')
const preview = instance.getString('Value')
const disabled = instance.getEnum('State', {
  'Normal': false,
  'Hovered': false,
  'Open': false,
  'Disabled': true,
})
const lit = (leftLabel || rightLabel) ? JSON.stringify(label) : '"##value"'

const combo = figma.code`// Preview shows the current selection, e.g. ${JSON.stringify(preview)}.
// For a fixed list where some items can be disabled, prefer imgui::combo(label, index, items, enabled):
// disabled items sort below the enabled ones and show "Item disabled" on hover.
if (imgui::beginCombo(${lit}, currentName${leftLabel ? '' : ', /*leftLabel*/ false'})) {
    for (/* each option */) {
        if (ImGui::Selectable(optionName, isCurrent)) {
            // select it
        }
    }
    imgui::endCombo();
}`

export default {
  example: disabled
    ? figma.code`ImGui::BeginDisabled(!isEnabled);
${combo}
ImGui::EndDisabled();
imgui::tooltip(reasonDisabled, 0.5f);`
    : combo,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'combo',
  metadata: { nestable: false },
}
