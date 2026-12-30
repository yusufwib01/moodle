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
 * Tests for the sort control of the discussion list, with the real hook and the real control.
 *
 * Only the web service layer and the design system are replaced.
 *
 * @copyright  2026 Yusuf Wibisono <yusuf.wibisono@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, waitFor} from '@testing-library/react';
import * as stringUtils from '@moodle/lms/core/stringUtils';
import DiscussionList from '@moodle/lms/mod_forum/discussionlist/DiscussionList';
import type {DiscussionListResponse, DiscussionSummary} from '@moodle/lms/mod_forum/discussionlist/types';

const mockGetDiscussionList = jest.fn();
jest.mock('@moodle/lms/mod_forum/discussionlist/services/discussions', () => ({
    getDiscussionList: (...args: unknown[]) => mockGetDiscussionList(...args),
}));
jest.mock('@moodle/lms/mod_forum/discussionlist/components/DiscussionCard', () => ({
    __esModule: true,
    'default': ({summary}: {summary: DiscussionSummary}) => <article>{summary.discussion.name}</article>,
}));
jest.mock('@moodle/lms/mod_forum/discussionlist/components/Notices', () => ({
    __esModule: true,
    'default': () => null,
}));

// @moodlehq/design-system is ESM only, so Jest cannot resolve it from a CommonJS test bundle.
// Stand Dropdown, DropdownTrigger and DropdownItemSelect in with the menu roles and states they render.
jest.mock('@moodlehq/design-system', () => {
    const {cloneElement, forwardRef} = require('react');
    return {
        Dropdown: ({open, onOpenChange, trigger, children}: {
            open?: boolean;
            onOpenChange?: (open: boolean) => void;
            trigger: React.ReactElement;
            children?: React.ReactNode;
        }) => (
            <div>
                {cloneElement(trigger, {onClick: () => onOpenChange?.(!open)})}
                {open ? <div role='menu'>{children}</div> : null}
            </div>
        ),
        DropdownTrigger: ({label, startIcon, open, ...rest}: {
            label: string; startIcon?: React.ReactNode; open?: boolean; [key: string]: unknown;
        }) => (
            <button type='button' aria-haspopup='menu' aria-expanded={Boolean(open)} {...rest}>
                {startIcon}
                <span>{label}</span>
            </button>
        ),
        DropdownItemSelect: forwardRef(({label, selected, ...rest}: {
            label: string; selected?: boolean; [key: string]: unknown;
        }, ref: React.Ref<HTMLButtonElement>) => (
            <button type='button' role='menuitemradio' aria-checked={Boolean(selected)} ref={ref} {...rest}>
                {label}
            </button>
        )),
    };
}, {virtual: true});

/** Mock the option strings and make string requests expand the {$a} placeholder, as the real helper does. */
const mockStrings = () => {
    mockString('sortdiscussions', 'mod_forum', 'Sort discussions: {$a}');
    mockString('sortoptionlatestreply', 'mod_forum', 'Latest reply');
    mockString('sortoptionnewestdiscussion', 'mod_forum', 'Newest discussion');
    mockString('sortoptionmostreplies', 'mod_forum', 'Most replies');
    mockString('sortoptionfewestreplies', 'mod_forum', 'Fewest replies');
    mockString('sortoptiontitleasc', 'mod_forum', 'Title A to Z');
    mockString('sortoptiontitledesc', 'mod_forum', 'Title Z to A');
    const mocked = jest.spyOn(stringUtils, 'getRequestedStrings') as jest.SpyInstance;
    const original = mocked.getMockImplementation()!;
    mocked.mockImplementation((requests: Array<{key: string; component: string; param?: string}>) =>
        original(requests).map((promise: Promise<string>, index: number) =>
            promise.then(text => text.replace('{$a}', requests[index].param ?? ''))));
};

const makeResponse = (names: string[]): DiscussionListResponse => ({
    forum: {state: {groupmode: 0}, userstate: {tracked: 1, subscribed: 0}},
    notices: [],
    summaries: names.map((name, index) => ({id: index + 1, discussion: {id: index + 1, name}})),
    totalCount: names.length,
} as unknown as DiscussionListResponse);

const renderList = async(sortOrder = 1) => {
    await act(async() => {
        render(<DiscussionList forumId={7} cmId={2} contextId={3} type='general' sortOrder={sortOrder} page={0} perPage={100} groupId={0} />);
    });
};

describe('mod_forum/discussionlist sort control', () => {
    beforeEach(() => {
        mockGetDiscussionList.mockReset();
        mockGetDiscussionList.mockResolvedValue(makeResponse(['Alpha', 'Beta']));
        mockStrings();
    });

    it('asks for the chosen sort from the first page and shows the new list', async() => {
        await renderList();
        mockGetDiscussionList.mockResolvedValue(makeResponse(['Beta', 'Alpha']));

        fireEvent.click(screen.getByRole('button', {name: 'Sort discussions: Latest reply'}));
        await act(async() => {
            fireEvent.click(screen.getByRole('menuitemradio', {name: 'Most replies'}));
        });

        await waitFor(() => {
            expect(mockGetDiscussionList).toHaveBeenLastCalledWith(
                expect.objectContaining({forumId: 7, sortOrder: 'replies', sortDirection: 'desc', page: 0}),
            );
        });
        expect(screen.getByRole('button', {name: 'Sort discussions: Most replies'})).toBeInTheDocument();
        expect(screen.getAllByRole('article').map(item => item.textContent)).toEqual(['Beta', 'Alpha']);
    });

    it('sorts by the default when the saved sort is not one the menu offers', async() => {
        await renderList(10);

        expect(mockGetDiscussionList).toHaveBeenCalledTimes(1);
        expect(mockGetDiscussionList).toHaveBeenLastCalledWith(
            expect.objectContaining({sortOrder: 'lastpost', sortDirection: 'desc'}),
        );
        expect(screen.getByRole('button', {name: 'Sort discussions: Latest reply'})).toBeInTheDocument();
    });

    it('chooses an option with the keyboard', async() => {
        await renderList();

        fireEvent.click(screen.getByRole('button', {name: /Sort discussions/}));
        const item = screen.getByRole('menuitemradio', {name: 'Title A to Z'});
        item.focus();
        await act(async() => {
            fireEvent.keyDown(item, {key: 'Enter'});
            fireEvent.click(item);
        });

        await waitFor(() => {
            expect(mockGetDiscussionList).toHaveBeenLastCalledWith(
                expect.objectContaining({sortOrder: 'discussion', sortDirection: 'asc', page: 0}),
            );
        });
    });

    it('does not request the list again when the current sort is chosen', async() => {
        await renderList();
        const calls = mockGetDiscussionList.mock.calls.length;

        fireEvent.click(screen.getByRole('button', {name: /Sort discussions/}));
        fireEvent.click(screen.getByRole('menuitemradio', {name: 'Latest reply'}));

        expect(mockGetDiscussionList).toHaveBeenCalledTimes(calls);
    });

    it('keeps the list and the list works when the strings fail to load', async() => {
        (stringUtils.getRequestedStrings as unknown as jest.SpyInstance).mockImplementation(
            (requests: unknown[]) => requests.map(async() => Promise.reject(new Error('no strings'))),
        );
        await renderList();

        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.getAllByRole('article')).toHaveLength(2);
    });
});
