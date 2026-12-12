// Craftoria Amici: Doggy Talents Next accetta il riso di qualunque mod.
//
// La Rice Bowl (ingrediente del Training Treat) si fa solo con l'Uncooked Rice di DTN, che
// richiede di coltivare e sbramare il riso della mod. Qui si aggiunge una seconda ricetta
// della ciotola di riso crudo con il tag #c:crops/rice (Farmer's Delight, Actually Additions,
// Sushi Go Crafting). La ricetta originale resta; il resto della catena non cambia:
// ciotola cruda -> fornace -> Rice Bowl -> Training Treat.
// ID verificati sul jar DoggyTalentsNext-1.21.1-1.19.3 (data/doggytalents/recipe).

ServerEvents.recipes((event) => {
  event
    .shapeless('doggytalents:uncooked_rice_bowl', [
      'minecraft:bowl',
      '#c:crops/rice',
      '#c:crops/rice',
      '#c:crops/rice',
      '#c:crops/rice',
      '#c:crops/rice',
    ])
    .id('craftoria:amici/doggy_uncooked_rice_bowl_da_tag');
});

// Riso cotto: le ricette che usano la Rice Bowl di DTN accettano anche il riso cotto di
// Farmer's Delight e Sushi Go Crafting (non hanno un tag comune, quindi elenco esplicito).
// Sono copie delle ricette originali, che restano valide.
const AMICI_DOGGY_RISO_COTTO = [{ item: 'farmersdelight:cooked_rice' }, { item: 'sushigocrafting:cooked_rice' }];

ServerEvents.recipes((event) => {
  const riso = AMICI_DOGGY_RISO_COTTO;
  const formate = {
    gyudon: {
      pattern: ['BOB', ' R '],
      key: { B: { item: 'minecraft:cooked_beef' }, O: { item: 'doggytalents:onsen_tamago' }, R: riso },
    },
    natto_rice: { pattern: ['N', 'B'], key: { B: riso, N: { item: 'doggytalents:natto' } } },
    onigiri: { pattern: ['R', 'K'], key: { K: { item: 'minecraft:dried_kelp' }, R: riso } },
    oyakodon: {
      pattern: ['COC', ' R '],
      key: { C: { item: 'minecraft:egg' }, O: { item: 'minecraft:cooked_chicken' }, R: riso },
    },
    salmon_sushi: { pattern: ['S', 'R'], key: { R: riso, S: { item: 'minecraft:salmon' } } },
  };

  Object.keys(formate).forEach((nome) => {
    event
      .custom({
        type: 'minecraft:crafting_shaped',
        category: 'misc',
        key: formate[nome].key,
        pattern: formate[nome].pattern,
        result: { count: 1, id: `doggytalents:${nome}` },
      })
      .id(`amici:doggy_riso/${nome}_riso_cotto`);
  });

  event
    .custom({
      type: 'minecraft:crafting_shapeless',
      category: 'misc',
      ingredients: [
        { item: 'minecraft:string' },
        { item: 'minecraft:bone' },
        { item: 'minecraft:gunpowder' },
        { item: 'minecraft:sugar' },
        riso,
      ],
      result: { count: 3, id: 'doggytalents:training_treat' },
    })
    .id('amici:doggy_riso/training_treat_riso_cotto');
});
