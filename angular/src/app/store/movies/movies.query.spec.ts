import { queryKey, toQuery } from './movies.query';

describe('movies query helpers', () => {
  it('keeps filters with 3 or more characters, trimmed and lowercased', () => {
    expect(toQuery('  Matrix ', 2)).toEqual({ filter: 'matrix', page: 2 });
  });

  it('treats short filters as the popular list', () => {
    expect(toQuery('ab', 1)).toEqual({ filter: '', page: 1 });
  });

  it('builds distinct keys for popular and search queries', () => {
    expect(queryKey({ filter: '', page: 2 })).toBe('popular:2');
    expect(queryKey({ filter: 'matrix', page: 2 })).toBe('search:matrix:2');
  });
});
