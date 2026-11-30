// Craftoria Amici: tier delle colture di Mystical Agriculture (issue #1).
//
// Diamante e smeraldo nascono al tier 5 (Supremium), che nel pack è legato alla MI Quantum Age:
// a quel punto i loro semi non servono più. Scendono al tier 4 (Imperium), come l'oro.
// Le ricette dei semi seguono da sole: usano l'essenza del tier della coltura.
//
// Secondo seme: da Imperium (tier 4) in su il raccolto non dà più un seme in più, quindi ogni
// pianta di oro, diamante, netherite ecc. va pagata con la sua infusione. È il freno che usano
// i pack All The Mods (ATM10 lo spegne dal tier 5). Fino al Tertium resta com'è.
//
// È uno startup script perché tier e semi devono essere uguali su client e server.

const AMICI_MYST_TIER_COLTURE = {
  diamond: 'FOUR',
  emerald: 'FOUR',
};

// Tier senza secondo seme (nomi dei campi di CropTier).
const AMICI_MYST_TIER_SENZA_SECONDO_SEME = ['FOUR', 'FIVE'];

StartupEvents.postInit(() => {
  if (!Platform.isLoaded('mysticalagriculture')) return;

  const $CropTier = Java.loadClass('com.blakebr0.mysticalagriculture.api.crop.CropTier');
  AMICI_MYST_TIER_SENZA_SECONDO_SEME.forEach(nome => {
    $CropTier[nome].setSecondarySeedDrop(false);
  });
  const $API = Java.loadClass('com.blakebr0.mysticalagriculture.api.MysticalAgricultureAPI');
  const registro = $API.getCropRegistry();

  Object.keys(AMICI_MYST_TIER_COLTURE).forEach(nome => {
    let coltura = registro.getCropById(ID.mc(`mysticalagriculture:${nome}`));
    if (!coltura) {
      console.warn(`[amici] Mystical: coltura ${nome} non trovata, tier non modificato`);
      return;
    }
    coltura.setTier($CropTier[AMICI_MYST_TIER_COLTURE[nome]]);
  });
});
