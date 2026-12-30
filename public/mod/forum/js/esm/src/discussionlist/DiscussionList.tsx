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
 * Root React component for the forum discussion list.
 *
 * Mounted from mod/forum/view.php via
 * html_writer::react_component('@moodle/lms/mod_forum/discussionlist/DiscussionList', $props).
 *
 * @module     mod_forum/discussionlist/DiscussionList
 * @copyright  2026 Andi Permana <andi.permana@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useDiscussionList} from '@moodle/lms/mod_forum/discussionlist/useDiscussionList';
import type {DiscussionListQuery} from '@moodle/lms/mod_forum/discussionlist/useDiscussionList';
import DiscussionCard from '@moodle/lms/mod_forum/discussionlist/components/DiscussionCard';
import EmptyState from '@moodle/lms/mod_forum/discussionlist/components/EmptyState';
import ErrorState from '@moodle/lms/mod_forum/discussionlist/components/ErrorState';
import ListHeader from '@moodle/lms/mod_forum/discussionlist/components/ListHeader';
import LoadingState from '@moodle/lms/mod_forum/discussionlist/components/LoadingState';
import Notices from '@moodle/lms/mod_forum/discussionlist/components/Notices';
import SortSelect from '@moodle/lms/mod_forum/discussionlist/components/SortSelect';
import {getMenuSortOrder} from '@moodle/lms/mod_forum/discussionlist/sortOptions';

export type DiscussionListProps = {
    /** The forum instance id. */
    forumId: number;
    /** The course module id. */
    cmId: number;
    /** The module context id. */
    contextId: number;
    /**
     * The forum type: general, eachuser, qanda or news.
     * Single, blog and social forums keep their existing renderers and do not mount this list.
     */
    type: string;
    /** The initial sort order, one of the discussion_list::SORTORDER_* constants (1 to 12). */
    sortOrder: number;
    /** The initial page, starting at 0. */
    page: number;
    /** The number of discussions per page, already within the limits of the route. */
    perPage: number;
    /**
     * The initial group id, from groups_get_activity_group().
     * 0 means no specific group: all participants, or the forum does not use groups.
     */
    groupId: number;
};

/**
 * Render the discussion list.
 *
 * A failed request shows the error state, never the empty state, so a failure does not look like a forum without
 * discussions. The loading state shows only until the first response: after that, the list stays on screen while
 * a new one loads. The sort control in the header changes the sort order of the query.
 *
 * @param props Component props.
 * @param props.forumId The forum instance id.
 * @param props.sortOrder The initial sort order.
 * @param props.page The initial page.
 * @param props.perPage The number of discussions per page.
 * @param props.groupId The initial group id.
 * @returns The list root element.
 */
export default function DiscussionList({forumId, sortOrder, page, perPage, groupId}: DiscussionListProps) {
    const initialSortOrder = getMenuSortOrder(sortOrder);
    const initialQuery: DiscussionListQuery = {sortOrder: initialSortOrder, page, perPage};
    // An explicit 0 asks the route for all participants, which it refuses to users who cannot see them. Without a
    // group id the route uses the current group, the same group the page shows.
    if (groupId > 0) {
        initialQuery.groupId = groupId;
    }

    const {query, setQuery, error, items, data} = useDiscussionList(forumId, initialQuery);

    if (error) {
        return (
            <div className='mod_forum-discussionlist'>
                <ErrorState />
            </div>
        );
    }

    if (!data) {
        return (
            <div className='mod_forum-discussionlist'>
                <LoadingState />
            </div>
        );
    }

    const tracked = data.forum.userstate.tracked === 1;
    const handleSortChange = (newSortOrder: number) => {
        setQuery({sortOrder: newSortOrder});

        const url = new URL(globalThis.location.href);
        url.searchParams.set('o', String(newSortOrder));
        url.searchParams.delete('page');
        url.searchParams.delete('p');
        globalThis.history.replaceState(globalThis.history.state, '', url);
    };

    return (
        <div className='mod_forum-discussionlist'>
            <Notices notices={data.notices} />
            {items.length === 0 && <EmptyState />}
            {items.length > 0 && (
                <div className='mod_forum-discussionlist-container'>
                    <ListHeader
                        end={<SortSelect value={query.sortOrder ?? initialSortOrder} onChange={handleSortChange} />}
                    />
                    {/* Safari drops the list semantics of a list styled with list-style: none, so the role is explicit. */}
                    <ul className='mod_forum-discussionlist-items' role='list'>
                        {items.map(summary => (
                            <li key={summary.id} className='mod_forum-discussionlist-item'>
                                <DiscussionCard summary={summary} tracked={tracked} />
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
