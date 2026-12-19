// Le strutture fisiche di Sable (mecha di Let it Walk, navi, aerei) non rompono più le foglie.
// Sable distrugge all'urto i blocchi del tag sable:fragile, che di serie comprende
// #minecraft:leaves: tolte da lì, le foglie tornano un ostacolo solido come gli altri blocchi.
ServerEvents.tags('block', event => {
  event.remove('sable:fragile', '#minecraft:leaves');
});
