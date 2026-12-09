// url=<NAUTILIS_FILE>?node-id=10-87
// source=Common/Src/dv/libs/render/detail/ImGuiDv.h
// component=imgui::highlight
import figma from 'figma'
const instance = figma.selectedInstance

// Text is runtime data.
const label = instance.getString('Label')
const reason = instance.getEnum('Reason', {
  'Invalid': 'Invalid',
  'Dirty': 'Dirty',
})

export default {
  example: reason === 'Invalid'
    ? figma.code`// 2px red border while the input is invalid; say what's wrong in a tooltip.
imgui::highlight(!isValid, imgui::colors::red, 2.0f, [&] {
    return imgui::drawItemLeftLabel(${JSON.stringify(label)}, [&] {
        return ui::inputText(${JSON.stringify('##' + label)}, text);
    });
});
if (!isValid) {
    imgui::tooltip(validationMessage);
}`
    : figma.code`// 2px amber border while the text is edited but not saved.
// Same amber as FeatureComments.cpp; there is no shared imgui::colors entry for it yet.
constexpr ImVec4 DirtyBorderColor{ 1.0f, 0.75f, 0.0f, 1.0f };
imgui::highlight(isDirty, DirtyBorderColor, 2.0f, [&] {
    return imgui::drawItemLeftLabel(${JSON.stringify(label)}, [&] {
        return ui::inputText(${JSON.stringify('##' + label)}, text);
    });
});`,
  imports: ['#include "dv/libs/app/ui/MiscUi.h"', '#include "dv/libs/render/detail/ImGuiDv.h"'],
  id: 'highlighted-field',
  metadata: { nestable: true },
}
