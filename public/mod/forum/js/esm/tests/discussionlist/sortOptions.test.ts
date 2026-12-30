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
 * Tests for mod_forum/discussionlist/sortOptions.
 *
 * @module     mod_forum/tests/discussionlist/sortOptions
 * @copyright  2026 Yusuf Wibisono <yusuf.wibisono@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {SORT_OPTIONS, getMenuSortOrder} from '@moodle/lms/mod_forum/discussionlist/sortOptions';

describe('mod_forum/discussionlist/sortOptions', () => {
    it('lists the six sort orders of the design in menu order', () => {
        expect(SORT_OPTIONS.map(option => option.value)).toEqual([1, 3, 5, 6, 8, 7]);
    });

    it('keeps a sort order the menu offers', () => {
        expect([1, 3, 5, 6, 7, 8].map(getMenuSortOrder)).toEqual([1, 3, 5, 6, 7, 8]);
    });

    it('gives the default sort for any other sort order', () => {
        expect([0, 2, 4, 9, 10, 11, 12, 99].map(getMenuSortOrder)).toEqual([1, 1, 1, 1, 1, 1, 1, 1]);
    });
});
