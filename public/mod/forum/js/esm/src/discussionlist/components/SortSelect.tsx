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
 * Sort control of the forum discussion list.
 *
 * @module     mod_forum/discussionlist/components/SortSelect
 * @copyright  2026 Yusuf Wibisono <yusuf.wibisono@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import {Dropdown, DropdownItemSelect, DropdownTrigger} from '@moodlehq/design-system';
import {getStrings} from '@moodle/lms/core/stringUtils';
import {SORT_OPTIONS, getMenuSortOrder} from '@moodle/lms/mod_forum/discussionlist/sortOptions';

export type SortSelectProps = {
    /** The current sort order; one the menu does not offer shows as the default sort. */
    value: number;
    /** Called with the chosen sort order when it differs from the current one. */
    onChange: (sortOrder: number) => void;
};

/**
 * Render the sort control, or nothing while its strings load.
 *
 * @param props Component props.
 * @param props.value The current sort order.
 * @param props.onChange Called with the chosen sort order.
 * @returns The sort dropdown, or null while the strings load.
 */
export default function SortSelect({value, onChange}: SortSelectProps) {
    const current = getMenuSortOrder(value);
    const [open, setOpen] = useState(false);
    const [labels, setLabels] = useState<Record<string, string> | null>(null);
    const [names, setNames] = useState<Record<string, string>>({});

    const currentIdentifier = SORT_OPTIONS.find(option => option.value === current)!.identifier;

    useEffect(() => {
        let cancelled = false;
        const keys = SORT_OPTIONS.map(option => option.identifier);
        void (async () => {
            const texts = await getStrings(keys.map(key => ({key, component: 'mod_forum'})));
            const nameTexts = await getStrings(texts.map(text => ({key: 'sortdiscussions', component: 'mod_forum', param: text})));
            if (!cancelled) {
                setLabels(Object.fromEntries(keys.map((key, index) => [key, texts[index]])));
                setNames(Object.fromEntries(keys.map((key, index) => [key, nameTexts[index]])));
            }
        })().catch(() => undefined);

        return () => {
            cancelled = true;
        };
    }, []);

    const currentLabel = labels?.[currentIdentifier];
    const currentName = names[currentIdentifier];

    if (labels === null || currentLabel === undefined || currentName === undefined) {
        return null;
    }

    const choose = (sortOrder: number) => {
        setOpen(false);
        if (sortOrder !== current) {
            onChange(sortOrder);
        }
    };

    return (
        <Dropdown
            open={open}
            onOpenChange={setOpen}
            placement='bottom-end'
            trigger={(
                <DropdownTrigger
                    label={currentLabel}
                    appearance='default'
                    size='md'
                    open={open}
                    aria-label={currentName}
                    startIcon={<i className='fa-solid fa-sort' aria-hidden='true' />}
                />
            )}
        >
            {SORT_OPTIONS.map(option => (
                <DropdownItemSelect
                    key={option.value}
                    className='mod_forum-discussionlist-sortitem'
                    label={labels[option.identifier]}
                    selected={option.value === current}
                    onClick={() => {
                        choose(option.value);
                    }}
                />
            ))}
        </Dropdown>
    );
}
