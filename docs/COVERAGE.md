# Source coverage and fidelity

## Source-backed runtime families

| Source sets | Runtime |
|---|---|
| Button 1:3172 | Button: all four types, both sizes, text/text+icon/icon; interaction states select source recipes |
| Checkbox 1:3785 | Checkbox, including indeterminate; shape styles and extracted check/square masks |
| Radio 1:3906, 1:3935 | Radio with native grouping, source circle geometry and extracted inner mark |
| Switch 1:4049, 1:4074 | Switch with source track/thumb, native checkbox semantics |
| Textarea 1:4125, 1:4729 | Textarea: label/helper options, counter, default/hover/focus/filled/disabled |
| Select 1:4380, 1:4932; labels 1:4396, 1:4948 | Select: source trigger recipes, optional label, single/multiple selection |
| Select item 1:4334, 1:4422, 1:4974; Select_menu | Internal listbox options: default/hover/focus/selected/disabled |
| Rating 1:4561 | Rating, source star contour and 32px boxes/6px gap |
| menu_vertical 1:22; Menu_vertical_inner 1:121 | Menu, main/inner rows, optional icons, nested groups/chevrons |
| 232 Feather/Phosphor icon symbols | 232 local SVG files + Icon factory; source IDs in data/icons.json |

The 555 SYMBOL records include icon definitions, state variants and internal building blocks. They are not 555 separate public APIs. All 18 component sets remain in the machine-readable catalogue. Unnamed/internal symbols remain documented source data, not invented APIs.

## Deliberate implementation behavior

Native semantics and responsive widths replace Figma's static canvas behavior. Keyboard navigation, required validation, callbacks, expandable groups, rating=0 and disabled rating behavior are implementation additions. These do not claim to be authored Figma interactions.

Select popup uses source option spacing/colors and the extracted checkbox mark for multiple selection. Textarea uses the browser resize handle. Label/helper typography and some composite layouts are adapted. Radio active colors use source tokens; not every overridden imported instance property has a separate runtime recipe. Therefore full pixel equivalence for all states is not certified.

There is no invented dark mode, named spacing scale, modal, table or other component absent from the actual design data. The navigation page contains names of possible components, not their implementations.

## Visual evidence

Source PDF pages were inspected for buttons, choices, switch, textarea, select, rating and navigation. Browser screenshots cover examples and the full icon catalogue. The automated checks verify rendering, dimensions, assets, keyboard behavior, mobile overflow and accessibility in Chromium. There is no exhaustive pixel-diff against every PDF component crop.
