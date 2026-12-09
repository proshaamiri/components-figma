// url=<NAUTILIS_FILE>?node-id=8-92
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::tooltip
import figma from 'figma'
const instance = figma.selectedInstance

const label = instance.getString('Label')

export default {
  example: figma.code`// Call right after the item it describes. Also fires on disabled items.
// Use a delay (e.g. 0.5f) on busy controls so it doesn't flicker.
imgui::tooltip(${JSON.stringify(label)}, 0.5f);`,
  imports: ['#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'tooltip',
  metadata: { nestable: true },
}
