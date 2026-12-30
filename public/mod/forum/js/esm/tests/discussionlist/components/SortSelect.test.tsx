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
 * Tests for mod_forum/discussionlist/components/SortSelect.
 *
 * @copyright  2026 Yusuf Wibisono <yusuf.wibisono@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import * as stringUtils from '@moodle/lms/core/stringUtils';
import SortSelect from '@moodle/lms/mod_forum/discussionlist/components/SortSelect';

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

const renderSelect = async(value: number, onChange = jest.fn()) => {
    await act(async() => {
        render(<SortSelect value={value} onChange={onChange} />);
    });
    return onChange;
};

const openMenu = (name: RegExp) => {
    fireEvent.click(screen.getByRole('button', {name}));
    return screen.getByRole('menu');
};

describe('mod_forum/discussionlist/components/SortSelect', () => {
    beforeEach(() => {
        mockStrings();
    });

    it('shows the label of the current sort on the trigger', async() => {
        await renderSelect(5);

        expect(screen.getByRole('button')).toHaveTextContent('Most replies');
    });

    it('gives the trigger an accessible name that contains the visible label', async() => {
        await renderSelect(8);

        expect(screen.getByRole('button', {name: 'Sort discussions: Title A to Z'})).toBeInTheDocument();
    });

    it('lists the six options of the design in order', async() => {
        await renderSelect(1);
        const items = within(openMenu(/Sort discussions/)).getAllByRole('menuitemradio');

        expect(items.map(item => item.textContent)).toEqual([
            'Latest reply',
            'Newest discussion',
            'Most replies',
            'Fewest replies',
            'Title A to Z',
            'Title Z to A',
        ]);
    });

    it('marks only the current option as checked', async() => {
        await renderSelect(6);
        const items = within(openMenu(/Sort discussions/)).getAllByRole('menuitemradio');

        expect(items.filter(item => item.getAttribute('aria-checked') === 'true').map(item => item.textContent))
            .toEqual(['Fewest replies']);
    });

    it.each([2, 4, 9, 10, 11, 12, 99])('shows the default sort for the saved sort %i, which the menu does not offer', async value => {
        await renderSelect(value);
        const items = within(openMenu(/^Sort discussions: Latest reply$/)).getAllByRole('menuitemradio');

        expect(items).toHaveLength(6);
        expect(items.filter(item => item.getAttribute('aria-checked') === 'true').map(item => item.textContent))
            .toEqual(['Latest reply']);
    });

    it('calls onChange with the number of the chosen option and closes the menu', async() => {
        const onChange = await renderSelect(1);
        fireEvent.click(within(openMenu(/Sort discussions/)).getByRole('menuitemradio', {name: 'Title Z to A'}));

        expect(onChange).toHaveBeenCalledWith(7);
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('does not call onChange when the current option is chosen again', async() => {
        const onChange = await renderSelect(3);
        fireEvent.click(within(openMenu(/Sort discussions/)).getByRole('menuitemradio', {name: 'Newest discussion'}));

        expect(onChange).not.toHaveBeenCalled();
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('renders nothing while the strings load', async() => {
        mockPendingString('sortoptionlatestreply', 'mod_forum');
        const {container} = render(<SortSelect value={1} onChange={jest.fn()} />);
        await act(async() => {
            await Promise.resolve();
        });

        expect(container).toBeEmptyDOMElement();
    });

    it('renders nothing when the strings fail to load', async() => {
        (stringUtils.getRequestedStrings as unknown as jest.SpyInstance).mockImplementation(
            (requests: unknown[]) => requests.map(async() => Promise.reject(new Error('no strings'))),
        );
        let container!: HTMLElement;
        await act(async() => {
            ({container} = render(<SortSelect value={1} onChange={jest.fn()} />));
        });

        expect(container).toBeEmptyDOMElement();
    });
});
