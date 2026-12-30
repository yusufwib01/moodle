/**
 * Sort options of the forum discussion list menu.
 *
 * @module     mod_forum/discussionlist/sortOptions
 * @copyright  2026 Yusuf Wibisono <yusuf.wibisono@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=[{value:1,identifier:"sortoptionlatestreply"},{value:3,identifier:"sortoptionnewestdiscussion"},{value:5,identifier:"sortoptionmostreplies"},{value:6,identifier:"sortoptionfewestreplies"},{value:8,identifier:"sortoptiontitleasc"},{value:7,identifier:"sortoptiontitledesc"}],o=1,r=e=>i.some(t=>t.value===e)?e:o;export{o as DEFAULT_SORT_ORDER,i as SORT_OPTIONS,r as getMenuSortOrder};
