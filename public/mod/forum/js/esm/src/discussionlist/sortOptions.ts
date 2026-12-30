// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Sort options of the forum discussion list menu.
 *
 * @module     mod_forum/discussionlist/sortOptions
 * @copyright  2026 Yusuf Wibisono <yusuf.wibisono@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

export type SortOption = {
    /** The sort order, one of the discussion_list::SORTORDER_* constants. */
    value: number;
    /** The mod_forum string identifier of the label. */
    identifier: string;
};

/** The sort orders of the design, in menu order. */
export const SORT_OPTIONS: SortOption[] = [
    {value: 1, identifier: 'sortoptionlatestreply'},
    {value: 3, identifier: 'sortoptionnewestdiscussion'},
    {value: 5, identifier: 'sortoptionmostreplies'},
    {value: 6, identifier: 'sortoptionfewestreplies'},
    {value: 8, identifier: 'sortoptiontitleasc'},
    {value: 7, identifier: 'sortoptiontitledesc'},
];

/** The default sort: discussion_list::SORTORDER_LASTPOST_DESC. */
export const DEFAULT_SORT_ORDER = 1;

/**
 * Get the sort order the menu shows for a saved one: itself when the menu offers it, otherwise the default.
 *
 * @param sortOrder The saved sort order.
 * @returns A sort order of the menu.
 */
export const getMenuSortOrder = (sortOrder: number): number => (
    SORT_OPTIONS.some(option => option.value === sortOrder) ? sortOrder : DEFAULT_SORT_ORDER
);
