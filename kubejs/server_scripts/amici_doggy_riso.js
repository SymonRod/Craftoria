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
