export const evidence = {
  z: {
    label: 'Z-Anatomy · BodyParts3D',
    version: 'Startup.blend · snapshot 4a317a3',
    rights: 'CC BY-SA 4.0 with third-party exceptions',
    url: 'https://github.com/Z-Anatomy/Models-of-human-anatomy/tree/4a317a3b751835be3f4dcbc5550d3b7cd2cb8e97',
    limit:
      'Derived geometry with some surfaces hidden. Eye markers and cutaways are illustrative. Some meshes have noncommercial restrictions. Redistribution review is pending.',
  },
  hra: {
    label: 'Human Reference Atlas',
    version: 'HuBMAP v1.2 · Browne & Schlehlein, 2024',
    rights: 'CC BY 4.0 · adapted geometry',
    url: 'https://humanatlas.io/3d-reference-library',
    limit:
      'Uterus, ovaries and uterine tubes only. See credits for five record DOIs.',
  },
  cell: {
    label: 'Anatomia · schematic',
    version: 'Cell illustration v1',
    rights: 'Original project artwork',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/3-2-the-cytoplasm-and-cellular-organelles',
    limit:
      'Generic cell cutaway. Organelles are enlarged for visibility. Positions and relative sizes are illustrative.',
  },
};
export const provenance = (s: number) =>
  s === 11 ? evidence.cell : s === 12 ? evidence.hra : evidence.z;
