// Craftoria Amici: pulizia degli oggetti a terra ("clear lag"), solo quando serve.
//
// Ogni PULIZIA_OGGETTI_CONTROLLO_TICK conta gli oggetti a terra nei chunk caricati di tutte le dimensioni.
// Sotto PULIZIA_OGGETTI_SOGLIA non fa nulla. Sopra, avvisa in chat a 60 e a 10 secondi e poi toglie solo
// quelli a terra da almeno PULIZIA_OGGETTI_ETA_MIN_TICK: ciò che è appena caduto (morte di un giocatore,
// farm che scarica verso un hopper) resta.
//
// Non vengono mai tolti gli oggetti "da esposizione" dei mod: quelli con vita illimitata (Age negativa) e
// quelli che dopo tutto quel tempo hanno ancora un ritardo di raccolta.
//
// Per operatori (anche da console/rcon):
//   /puliziaoggetti conta   oggetti a terra per dimensione, e quanti sarebbero tolti
//   /puliziaoggetti ora     pulizia immediata, senza soglia e senza avvisi (l'età minima vale comunque)
//
// Nel log scrive righe [amici_pulizia_oggetti]. Testi per i giocatori in kubejs/assets/amici/lang.

const PULIZIA_OGGETTI_SOGLIA = 300;
const PULIZIA_OGGETTI_ETA_MIN_TICK = 2 * 60 * 20;
const PULIZIA_OGGETTI_CONTROLLO_TICK = 5 * 60 * 20;
const PULIZIA_OGGETTI_AVVISO_TICK = 60 * 20;
const PULIZIA_OGGETTI_AVVISO_FINALE_TICK = 10 * 20;

let puliziaOggettiProssimoControllo = PULIZIA_OGGETTI_CONTROLLO_TICK;
let puliziaOggettiAlTick = -1; // tick del server a cui scatta la pulizia annunciata; -1 = nessuna in corso
let puliziaOggettiAvvisoFinaleDato = false;

// Restituisce { totale, vecchi, perDimensione: { id: { totale, vecchi } } }; con rimuovi toglie i vecchi.
function puliziaOggettiScansiona(server, rimuovi) {
  const esito = { totale: 0, vecchi: 0, perDimensione: {} };

  server.getAllLevels().forEach(level => {
    const dim = { totale: 0, vecchi: 0 };
    const daTogliere = [];

    level.getAllEntities().forEach(entity => {
      if (entity == null || entity.type != 'minecraft:item') return;
      dim.totale++;
      if (entity.getAge() < PULIZIA_OGGETTI_ETA_MIN_TICK || entity.hasPickUpDelay()) return;
      dim.vecchi++;
      daTogliere.push(entity);
    });

    // Fuori dal ciclo: togliere entità mentre si scorre l'elenco del livello non è sicuro.
    if (rimuovi) daTogliere.forEach(entity => entity.discard());

    if (dim.totale > 0) esito.perDimensione[`${level.dimension().location()}`] = dim;
    esito.totale += dim.totale;
    esito.vecchi += dim.vecchi;
  });

  return esito;
}

function puliziaOggettiEsegui(server, motivo) {
  const esito = puliziaOggettiScansiona(server, true);
  console.info(`[amici_pulizia_oggetti] ${motivo}: tolti ${esito.vecchi} oggetti su ${esito.totale} a terra`);
  if (esito.vecchi > 0) server.tell(Text.translatable('amici.pulizia_oggetti.fatta', `${esito.vecchi}`).yellow());
  return esito;
}

ServerEvents.tick(event => {
  const server = event.server;
  const tick = server.getTickCount();
  if (tick % 20 != 0) return;

  if (puliziaOggettiAlTick >= 0) {
    if (tick >= puliziaOggettiAlTick) {
      puliziaOggettiAlTick = -1;
      puliziaOggettiProssimoControllo = tick + PULIZIA_OGGETTI_CONTROLLO_TICK;
      puliziaOggettiEsegui(server, 'pulizia automatica');
    } else if (!puliziaOggettiAvvisoFinaleDato && tick >= puliziaOggettiAlTick - PULIZIA_OGGETTI_AVVISO_FINALE_TICK) {
      puliziaOggettiAvvisoFinaleDato = true;
      server.tell(Text.translatable('amici.pulizia_oggetti.avviso', '10').red());
    }
    return;
  }

  if (tick < puliziaOggettiProssimoControllo) return;
  puliziaOggettiProssimoControllo = tick + PULIZIA_OGGETTI_CONTROLLO_TICK;
  if (server.getPlayerCount() == 0) return;

  const esito = puliziaOggettiScansiona(server, false);
  if (esito.totale <= PULIZIA_OGGETTI_SOGLIA) return;

  console.info(
    `[amici_pulizia_oggetti] ${esito.totale} oggetti a terra (soglia ${PULIZIA_OGGETTI_SOGLIA}): pulizia tra 60 secondi`
  );
  puliziaOggettiAlTick = tick + PULIZIA_OGGETTI_AVVISO_TICK;
  puliziaOggettiAvvisoFinaleDato = false;
  server.tell(Text.translatable('amici.pulizia_oggetti.avviso', '60').yellow());
});

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event;

  // Le risposte sono testo semplice e non chiavi di traduzione: devono leggersi anche da console e rcon.
  event.register(
    Commands.literal('puliziaoggetti')
      .requires(source => source.hasPermission(2))
      .then(
        Commands.literal('conta').executes(ctx => {
          const esito = puliziaOggettiScansiona(ctx.source.getServer(), false);
          const righe = Object.keys(esito.perDimensione).map(id => {
            const dim = esito.perDimensione[id];
            return `${id}: ${dim.totale} (${dim.vecchi} da togliere)`;
          });
          ctx.source.sendSystemMessage(
            Text.of(
              `Oggetti a terra: ${esito.totale}, di cui ${esito.vecchi} da togliere. Soglia ${PULIZIA_OGGETTI_SOGLIA}.` +
                (righe.length > 0 ? `\n${righe.join('\n')}` : '')
            )
          );
          return esito.totale;
        })
      )
      .then(
        Commands.literal('ora').executes(ctx => {
          puliziaOggettiAlTick = -1;
          const esito = puliziaOggettiEsegui(ctx.source.getServer(), 'pulizia manuale');
          ctx.source.sendSystemMessage(Text.of(`Tolti ${esito.vecchi} oggetti su ${esito.totale} a terra.`));
          return esito.vecchi;
        })
      )
  );
});
