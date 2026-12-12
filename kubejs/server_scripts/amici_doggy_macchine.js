// Craftoria Amici: le lavorazioni del Rice Mill di Doggy Talents Next anche nelle macchine
// di Create, Mekanism e Modern Industrialization.
//
// Il Rice Mill ha le ricette scritte nel codice (RiceMillBlockEntity.initGrindMap), quindi le
// altre macchine non le vedono. Qui si copiano, con le stesse quantità, quelle che non
// richiedono la ciotola:
//   Create: macina (millstone); le ruote di frantumazione eseguono anche le ricette di macina
//   Mekanism: Crusher
//   Modern Industrialization: Macerator
// Non copiate: le ricette con la ciotola (riso crudo in ciotola, latte di soia), che si fanno
// già al banco da lavoro, e grano -> pane.
// Quantità lette dal jar DoggyTalentsNext-1.21.1-1.19.3.

const AMICI_DOGGY_TEMPO_CREATE = 100; // tick di processing_time
const AMICI_DOGGY_MI_EU = 2;
const AMICI_DOGGY_MI_DURATA = 100; // tick

// [ingresso, uscita, quantità]
const AMICI_DOGGY_MACINATURE = [
  ['rice_wheat', 'uncooked_rice', 3], // Paddy Rice -> riso crudo
  ['rice_grains', 'uncooked_rice', 1], // come la mola
  ['soy_pods', 'soy_beans', 3],
  ['soy_pods_dried', 'soy_beans_dried', 3],
  ['edamame', 'edamame_unpodded', 3],
];

ServerEvents.recipes((event) => {
  const create = CreateHelper(event);
  const mekanism = MekanismHelper(event);

  AMICI_DOGGY_MACINATURE.forEach(([ingresso, uscita, quantita]) => {
    let da = `doggytalents:${ingresso}`;
    let a = `doggytalents:${uscita}`;

    create
      .milling(AMICI_DOGGY_TEMPO_CREATE)
      .itemIn(da)
      .itemOut(`${quantita}x ${a}`)
      .id(`amici:doggy_macchine/create_milling/${ingresso}`);

    mekanism.crushing(`${quantita}x ${a}`, da, `amici:doggy_macchine/mekanism_crushing/${ingresso}`);

    event
      .custom({
        type: 'modern_industrialization:macerator',
        eu: AMICI_DOGGY_MI_EU,
        duration: AMICI_DOGGY_MI_DURATA,
        item_inputs: [{ item: da, amount: 1 }],
        item_outputs: [{ item: a, amount: quantita }],
      })
      .id(`amici:doggy_macchine/mi_macerator/${ingresso}`);
  });
});
