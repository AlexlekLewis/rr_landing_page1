import { describe, expect, it } from 'vitest';
import { COACHS_CORNER, inTopic, isCoachsCorner, liveTopics, topicOf } from './topics';

const stories = [{ id: 'a', brand: COACHS_CORNER }, { id: 'b', brand: 'Weekly Wrap' }, { id: 'c', brand: 'Spin Club' }];

describe('news groups', () => {
    it('files a story by its label, and anything new under Academy news', () => {
        expect(stories.map(topicOf)).toEqual(['coachs-corner', 'players', 'academy']);
        expect(topicOf({ brand: 'Something new' })).toBe('academy');
        expect(stories.filter(isCoachsCorner).map((s) => s.id)).toEqual(['a']);
    });
    it('shows everything when the group in the link is missing or unknown', () => {
        expect(inTopic(stories, 'coachs-corner').map((s) => s.id)).toEqual(['a']);
        expect(inTopic(stories, null)).toHaveLength(3);
        expect(inTopic(stories, 'nope')).toHaveLength(3);
    });
    it('never offers an empty group', () => {
        expect(liveTopics(stories).map((t) => t.id)).toEqual(['coachs-corner', 'players', 'academy']);
        expect(liveTopics([])).toEqual([]);
    });
});
