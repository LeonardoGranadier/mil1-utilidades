import { CATEGORIES } from './tools';

// O menu de uma categoria com grupos só mostra o que está em algum grupo.
it.each(CATEGORIES.filter(({ groups }) => groups).map((category) => [category.id, category] as const))(
  'the %s menu groups show every tool exactly once',
  (_, { tools, groups }) => {
    expect(groups!.flatMap(({ toolIds }) => toolIds).sort()).toEqual(tools.map(({ id }) => id).sort());
  },
);
