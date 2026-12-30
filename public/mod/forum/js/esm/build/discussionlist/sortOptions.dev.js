var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Sort options of the forum discussion list menu.
 *
 * @module     mod_forum/discussionlist/sortOptions
 * @copyright  2026 Yusuf Wibisono <yusuf.wibisono@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const SORT_OPTIONS = [
  { value: 1, identifier: "sortoptionlatestreply" },
  { value: 3, identifier: "sortoptionnewestdiscussion" },
  { value: 5, identifier: "sortoptionmostreplies" },
  { value: 6, identifier: "sortoptionfewestreplies" },
  { value: 8, identifier: "sortoptiontitleasc" },
  { value: 7, identifier: "sortoptiontitledesc" }
];
const DEFAULT_SORT_ORDER = 1;
const getMenuSortOrder = /* @__PURE__ */ __name((sortOrder) => SORT_OPTIONS.some((option) => option.value === sortOrder) ? sortOrder : DEFAULT_SORT_ORDER, "getMenuSortOrder");
export {
  DEFAULT_SORT_ORDER,
  SORT_OPTIONS,
  getMenuSortOrder
};
//# sourceMappingURL=sortOptions.dev.js.map
