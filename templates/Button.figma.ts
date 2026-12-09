// url=<NAUTILIS_FILE>?node-id=7-11
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::conditionalButton
import figma from 'figma'
const instance = figma.selectedInstance

const label = instance.getString('Label')
const showIcon = instance.getBoolean('show icon')
const iconName = instance.getString('Icon')
const disabled = instance.getEnum('State', {
  'Normal': false,
  'Hovered': false,
  'Active': false,
  'Disabled': true,
})

// Figma names icons by their Material name; map the ones Nautilis uses to the FontAwesome macros.
const iconMacros = { close: 'ICON_FA_TIMES', copy: 'ICON_FA_CLIPBOARD', trash: 'ICON_FA_TRASH', settings: 'ICON_FA_COG' }
const iconMacro = iconMacros[iconName.toLowerCase()] ||`/* TODO icon "${iconName}" */ ICON_FA_QUESTION`
const labelExpr = showIcon
  ? `"{} ${label.replace(/"/g, '\\"')}"_format(${iconMacro}).c_str()`
  : JSON.stringify(label)

export default {
  example: disabled
    ? figma.code`// Disabled widgets stay visible; explain why on hover.
if (imgui::conditionalButton(canRun, ${labelExpr})) {
    // ...
}
imgui::tooltip(reasonDisabled, 0.5f);`
    : figma.code`if (ImGui::Button(${labelExpr})) {
    // ...
}`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'button',
  metadata: { nestable: true },
}
