var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * Sort control of the forum discussion list.
 *
 * @module     mod_forum/discussionlist/components/SortSelect
 * @copyright  2026 Yusuf Wibisono <yusuf.wibisono@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import { Dropdown, DropdownItemSelect, DropdownTrigger } from "@moodlehq/design-system";
import { getStrings } from "@moodle/lms/core/stringUtils";
import { SORT_OPTIONS, getMenuSortOrder } from "@moodle/lms/mod_forum/discussionlist/sortOptions";
function SortSelect({ value, onChange }) {
  const current = getMenuSortOrder(value);
  const [open, setOpen] = useState(false);
  const [labels, setLabels] = useState(null);
  const [names, setNames] = useState({});
  const currentIdentifier = SORT_OPTIONS.find((option) => option.value === current).identifier;
  useEffect(() => {
    let cancelled = false;
    const keys = SORT_OPTIONS.map((option) => option.identifier);
    void (async () => {
      const texts = await getStrings(keys.map((key) => ({ key, component: "mod_forum" })));
      const nameTexts = await getStrings(texts.map((text) => ({ key: "sortdiscussions", component: "mod_forum", param: text })));
      if (!cancelled) {
        setLabels(Object.fromEntries(keys.map((key, index) => [key, texts[index]])));
        setNames(Object.fromEntries(keys.map((key, index) => [key, nameTexts[index]])));
      }
    })().catch(() => void 0);
    return () => {
      cancelled = true;
    };
  }, []);
  const currentLabel = labels?.[currentIdentifier];
  const currentName = names[currentIdentifier];
  if (labels === null || currentLabel === void 0 || currentName === void 0) {
    return null;
  }
  const choose = /* @__PURE__ */ __name((sortOrder) => {
    setOpen(false);
    if (sortOrder !== current) {
      onChange(sortOrder);
    }
  }, "choose");
  return /* @__PURE__ */ jsxDEV(
    Dropdown,
    {
      open,
      onOpenChange: setOpen,
      placement: "bottom-end",
      trigger: /* @__PURE__ */ jsxDEV(
        DropdownTrigger,
        {
          label: currentLabel,
          appearance: "default",
          size: "md",
          open,
          "aria-label": currentName,
          startIcon: /* @__PURE__ */ jsxDEV("i", { className: "fa-solid fa-sort", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/mod/forum/js/esm/src/discussionlist/components/SortSelect.tsx",
            lineNumber: 95,
            columnNumber: 32
          }, this)
        },
        void 0,
        false,
        {
          fileName: "public/mod/forum/js/esm/src/discussionlist/components/SortSelect.tsx",
          lineNumber: 89,
          columnNumber: 17
        },
        this
      ),
      children: SORT_OPTIONS.map((option) => /* @__PURE__ */ jsxDEV(
        DropdownItemSelect,
        {
          className: "mod_forum-discussionlist-sortitem",
          label: labels[option.identifier],
          selected: option.value === current,
          onClick: () => {
            choose(option.value);
          }
        },
        option.value,
        false,
        {
          fileName: "public/mod/forum/js/esm/src/discussionlist/components/SortSelect.tsx",
          lineNumber: 100,
          columnNumber: 17
        },
        this
      ))
    },
    void 0,
    false,
    {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/SortSelect.tsx",
      lineNumber: 84,
      columnNumber: 9
    },
    this
  );
}
__name(SortSelect, "SortSelect");
export {
  SortSelect as default
};
//# sourceMappingURL=SortSelect.dev.js.map
