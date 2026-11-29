// Craftoria Amici: i chunk force-loaded di FTB Chunks restano caricati finché sul server c'è almeno un
// giocatore, di qualunque team; a server vuoto si scaricano tutti.
//
// FTB Chunks da solo ragiona per team ("never": caricati solo se è online qualcuno di quel team; "always":
// caricati sempre, anche a server vuoto). Qui force_load_mode è "always" (config/ftbchunks-world.snbt), così
// FTB Chunks non tocca i ticket all'entrata e all'uscita dei singoli, e questo script li toglie quando esce
// l'ultimo giocatore e li rimette quando entra il primo. Senza questo script, con "always", i chunk
// resterebbero caricati anche a server vuoto.

const $AmiciClaimedChunkManager = Java.loadClass('dev.ftb.mods.ftbchunks.data.ClaimedChunkManagerImpl');

function amiciForceLoadImposta(attivo, motivo) {
  const manager = $AmiciClaimedChunkManager.getInstance();
  if (manager == null) return;

  const teamVisti = {};
  let chunk = 0;
  manager.getAllClaimedChunks().forEach(claimed => {
    if (!claimed.isForceLoaded()) return;
    chunk++;
    const teamData = claimed.getTeamData();
    const id = `${teamData.getTeamId()}`;
    if (teamVisti[id]) return;
    teamVisti[id] = true;
    teamData.updateChunkTickets(attivo);
  });

  console.info(
    `[amici_forceload] ${motivo}: ${chunk} chunk force-loaded di ${Object.keys(teamVisti).length} team ${attivo ? 'caricati' : 'scaricati'}`
  );
}

ServerEvents.loaded(event => {
  // All'avvio FTB Chunks li carica tutti: a server vuoto vanno tolti. Dopo 10 secondi, per essere sicuri
  // che FTB Chunks abbia finito di metterli.
  event.server.scheduleInTicks(200, () => {
    if (event.server.getPlayerCount() == 0) amiciForceLoadImposta(false, 'avvio a server vuoto');
  });
});

PlayerEvents.loggedIn(event => {
  if (event.server.getPlayerCount() <= 1) amiciForceLoadImposta(true, `entra ${event.player.username}`);
});

PlayerEvents.loggedOut(event => {
  // Durante l'evento chi esce è ancora nella lista dei giocatori.
  const uscente = `${event.player.uuid}`;
  let restano = 0;
  event.server.getPlayerList().getPlayers().forEach(p => {
    if (`${p.uuid}` != uscente) restano++;
  });
  if (restano == 0) amiciForceLoadImposta(false, `esce ${event.player.username}, server vuoto`);
});
