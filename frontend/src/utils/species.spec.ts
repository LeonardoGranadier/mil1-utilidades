import { parseFacet, parseMatch, parseSpecies, parseSpeciesList, parseThreat, stateFromGadm } from './species';

const taxon = (id: number, common: string | null, matched: string, seen: number, name = `Genus sp${id}`) => ({
  id, name, rank: 'species', preferred_common_name: common, matched_term: matched, observations_count: seen, iconic_taxon_name: 'Mammalia',
});

describe('species search', () => {
  it('puts the best known species with that name first', () => {
    const results = [taxon(1, 'bandejo', 'gato', 315), taxon(2, 'Gato doméstico', 'Gato', 207736), taxon(3, 'Pata-roxa', 'Gató', 5487), taxon(4, 'Gato-tigre', 'Gato-tigre', 9e6)];
    const list = parseSpeciesList({ results }, 'gato');
    expect(list.map(({ id }) => id)).toEqual([2, 3, 1, 4]);
    expect(list[0]).toMatchObject({ common: 'Gato doméstico', matched: 'Gato', group: 'mammal' });
  });

  it('ignores accents and hyphens, and drops a repeated name', () => {
    const list = parseSpeciesList({ results: [taxon(1, 'Outra', 'Onça', 9), taxon(2, 'Onça', 'onça', 5)] }, 'ONCA');
    expect(list[0]).toMatchObject({ id: 2, matched: null });
    expect(() => parseSpeciesList({}, 'x')).toThrow();
  });
});

describe('species page', () => {
  const photo = (id: number, license_code: string | null, rest: object = {}) => ({
    photo: { id, license_code, attribution_name: `Autor ${id}`, medium_url: `https://inaturalist-open-data.s3.amazonaws.com/photos/${id}/medium.jpg`, ...rest },
  });

  it('only shows photos whose license and author allow it', () => {
    const { photos } = parseSpecies({
      results: [{
        ...taxon(1, 'Onça', '', 5),
        taxon_photos: [
          photo(1, null), photo(2, 'cc-by-nc'), photo(3, 'cc-by-nd'), photo(4, 'cc-by-nc-nd'), photo(5, 'cc-by', { attribution_name: null }),
          photo(6, 'cc-by', { attribution_name: null, attribution: '(c) Ana, some rights reserved (CC BY), uploaded by Ana' }),
          photo(7, 'cc0', { attribution_name: null }), photo(8, 'cc-by', { medium_url: 'https://evil.com/x.jpg' }),
        ],
      }],
    });
    expect(photos.map(({ id, author, license }) => [id, author, license])).toEqual([[2, 'Autor 2', 'CC BY-NC 4.0'], [6, 'Ana', 'CC BY 4.0'], [7, 'iNaturalist', 'CC0']]);
  });

  it('turns the summary into plain text and keeps the main ranks', () => {
    const species = parseSpecies({
      results: [{
        ...taxon(1, 'Onça', '', 5),
        wikipedia_summary: 'A <b>onça</b><script>x()</script> &amp; o <img src=x onerror=y()>resto',
        ancestors: [{ id: 2, name: 'Animalia', rank: 'kingdom' }, { id: 3, name: 'Theria', rank: 'subclass' }, { id: 4, name: 'Felidae', rank: 'family', preferred_common_name: 'Felídeos' }],
      }],
    });
    expect(species.summary).toContain('A onça');
    expect(species.summary).not.toMatch(/[<>]/);
    expect(species.ancestors.map(({ scientific }) => scientific)).toEqual(['Animalia', 'Felidae']);
  });
});

describe('GBIF', () => {
  it('knows the order of the states, with MS before MT', () => {
    expect(['BRA.1_1', 'BRA.11_1', 'BRA.12_1', 'BRA.18_1', 'BRA.27_1'].map(stateFromGadm)).toEqual(['Acre', 'Mato Grosso do Sul', 'Mato Grosso', 'Piauí', 'Tocantins']);
    expect(stateFromGadm('ARG.14_1')).toBeNull();
    expect(stateFromGadm('BRA.28_1')).toBeNull();
  });

  it('only accepts an exact name, and follows a synonym', () => {
    expect(parseMatch({ usageKey: 1, matchType: 'EXACT' })).toBe(1);
    expect(parseMatch({ usageKey: 1, acceptedUsageKey: 2, matchType: 'EXACT' })).toBe(2);
    expect(parseMatch({ usageKey: 1, matchType: 'HIGHERRANK' })).toBeNull();
    expect(parseThreat({ code: 'NT' })).toBe('NT');
    expect(parseThreat({ code: 'NE' })).toBeNull();
    expect(parseFacet({ count: 0, facets: [] })).toEqual({ count: 0, names: [] });
  });
});
