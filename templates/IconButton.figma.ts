// url=<NAUTILIS_FILE>?node-id=10-56
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::iconButton
import figma from 'figma'
const instance = figma.selectedInstance

// State (Normal/Hovered) is interaction state handled by ImGui; it has no code equivalent.
const icon = instance.getEnum('Icon', {
  'Close': 'ICON_FA_TIMES',
  'Copy': 'ICON_FA_CLIPBOARD',
  'Trash': 'ICON_FA_TRASH',
  'Settings': 'ICON_FA_COG',
})
const tooltipText = instance.getEnum('Icon', {
  'Close': 'Close',
  'Copy': 'Copy to clipboard',
  'Trash': 'Delete',
  'Settings': 'Settings',
})

export default {
  example: figma.code`if (imgui::iconButton(${icon})) {
    // ...
}
imgui::tooltip(${JSON.stringify(tooltipText)});`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'icon-button',
  metadata: { nestable: true },
}
