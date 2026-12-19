# Empire Origins → Ultra Deep Field bridge

Empire Origins (EO) is **the last Eclipse**; Ultra Deep Field (UDF) is **the next one**. EO follows every rule in the UDF story handoff: Wardens not invaders, the Unmade never seen, the Advisor as the heart, the Hive as the only villain, and shared, remembered results.

## How the canon maps into Empire Origins
| UDF canon | In Empire Origins |
|---|---|
| Architects' prison, pyramid stations | The Ancient Pyramid is a piece of it. The "alien" sites and the Ancient Guardians are the Architects'. |
| The Pentarch (5 seals) | Seal of Flame (Great Lighthouse, Ignaroth), Light (Great Library, Auricor), Roots (Hanging Gardens, Viridrax), Storms (Bronze Colossus, Voltaris), Void (Great Sphinx, Gravemorn). Each has a strength from 0 to 100%. |
| Wardens | Every non-beast boss. Killing one weakens the nearest seal (by 3, or 6 for the weekly boss) and drops **Warden Hearts** (the top hitter gets 2; anyone with at least 10% of the damage gets 1). |
| Titan Cores | Warden Hearts (`mat_warden`) forge the Warden-forged set: Wardenheart Blade, Aegis of the Outer Wall, Architect's Circlet, Ring of the Five Seals, Echo Stone Amulet. |
| The Hive / Vael'Khor | The Brood (Brood Matriarch, pods). Rival camps within 14 tiles of a wonder are Hive cultists. Beating either strengthens the nearest seal (+8 for the Brood, +5 for a camp). |
| The Advisor | **Echo Stones**: the 9 obelisk landmarks hold her recordings (Kokoro bf_emma with a stone-echo effect). She calls the player "Founder". The 10th recording, "Take Me With You", waits in the pyramid's heart until the Space Age. The hero (still the only guide) answers each recording. Hearing all 10 gives the title "Keeper of the Echo" and 1 Warden Heart. During the Dark Hour and on ledger results, she speaks live "from the pyramid". |
| The Ten Seals | **The First Eclipse**: the same 10 chapters. Each one runs the week **before** its UDF echo, starting Monday 18 Jan 2027 (00:00 UTC), the week before UDF's first Ten Seals finale, and repeating every 28 days; the year repeats after 10 chapters. The chapter's Warden becomes the Weekly Boss. If it falls that week the seal **holds** (+20); otherwise it **cracks** (−25). |
| The Eclipse | **The Dark Hour**: each chapter's Saturday, 18:00–20:00 UTC. The map goes dark. |
| Concord descends from the survivors | The Space Age record "Beyond the Stars" links to UDF. |

EO chapter Wardens: 1 Ancient Guardians · 2 OMEGA‑0, the First Cube · 3 the Elemental Sovereigns / Convergence · 4 Brood Matriarch · 5 Buried Colossus · 6 Event Horizon Wyrm · 7 Shard Colossus · 8 Morvath, the Hollow King · 9 Eryndor, the Gate Sovereign · 10 Solkaris, the Sun Devourer.

## The cross-game hook (UDF side still to build)
The "Continue in Ultra Deep Field" button opens:

`https://gunhypechannel.github.io/Ultradeepfield/?eo=EO1-HC-H-------a8aaa`

- `EO1-`: the format version.
- 10 characters, one per chapter of the current cycle: `H` held, `C` cracked, `-` not played yet.
- `-`, then 5 base-36 digits: the seal strengths ÷ 10 (0 to `a`), in the order flame, light, root, storm, void.

UDF can read `?eo=`, store it, and let the Advisor open with "In the age of empires, the Seal of Flame held…". She recognises the Founder she spoke to through the stones.

Code: `deep.js` (all of the above), plus hooks in `p70.py` (`bossDefeated`, `trackReport`), `bossdeploy.js` (chapter Warden as the weekly boss), `tapfix.js` (tapping Echo Stones) and `quickfinder.js` (an Echo Stones category). World state is kept in engine meta `deep`; player echo progress is the `eo.echo` key in the cloud save.

## Echo calendar (v140)

EO now runs on UDF's v737 clock (`echo.js`, computed, so no live sync is needed):
- Wed 18:00 → Fri 18:00 UTC: **Sky Omen**, the echo of that week's UDF rotation (Falling Star, Elemental Gathering, Ruin Wind, Stuttering Sun, Trial at the Gate, Stone Gaze). None in UDF's prologue.
- Fri 18:00 → Sun 18:00: **Battle for the Monolith**.
- Sun 18:00 → Mon 18:00: EO's own festival.
- Mon 18:00 → Wed 18:00: **Echo Hunt** of the next UDF boss (Overlord→Guardians of the Black Pyramid, Devourer→Marsh Devourer, Leviathan→Great Sea Serpent, Colossus→Crystal Colossus, …). Beating the Omen boss counts triple.
- **Echo Seasons** mirror UDF seasons: points from every event, 4 chests (10/25/45/70), op `echoSea`.
- Dec 7, 2026 is UDF's prologue (Season of the Countdown). Season of the Cube starts Feb 1, 2027; Season of the Mimic Apr 26, 2027.
- **Still needed on the UDF side:** reading `?eo=EO1-…` codes.

## Seasonal invasions (v141)

`invasion.js` + `invasion_ui.js`. Echoes of UDF's invader seasons:
- **Season of the Cube → The Shell Raiders** (Shell Raider / Shell Brute). First: 1 Feb 2027.
- **Season of the Mimic → The Mirror Plague** (Mirror Wolf, Mirror Basilisk, …). A broken mirror has a 35% chance to leave a Mirror Shard (half health). First: 26 Apr 2027.
- Every real empire keeps up to 3 invaders 5–12 tiles from its city, topped up in waves every 8 h. They are small fighters scaled to the empire's age, not world bosses.
- Each kill: +3 echo season points, +8 Starshards. Kill chests at 5 / 10 / 20 / 35 (the last three add wheel tickets).
- Invaders leave when the season ends. The owner can preview either invasion from the Events page (test only).

## v143: everything on the Empire Origins side of the bridge

### Built here
- **Healers' Tent** (`heal.js`), the echo of UDF's Repair Yard: troops beaten by monsters, invaders, world bosses or gods come home wounded and rejoin by themselves for free (10 min + 3 s per soldier, max 2 h). Fights between empires keep the Healer Hut rules.
- **The Hive Spores** (Season of the Starhive): third invasion, sculpted `hivepod` (stationary, doesn't roam).
- **Raid week:** in the 3rd week of each invasion season the weekly boss is the invasion's own giant: **The Shell Matriarch** (comes with 4 Matriarch's Brood), **The Mirror Gate** (mirror waves every 4 h instead of 8 while it stands), or the **Brood Matriarch** (Hive). +10 echo points for everyone who fought it.
- **The Observatory** (`bridge.js`, Events page): UDF's season, live event, hunted titan, next Ten Seals finale and Eclipse (computed from the shared calendar, no server), the player's legacy, the Founder's Vault and the bridge code.
- **The Founder's Vault:** Starshards put in leave EO for good (minimum 50, multiples of 10) and are carried in the code as `vs` (lifetime total) with `vn` (deposit counter).
- **The launch:** in the Space Age, "Launch to the Deep Field" plays the finale, the Advisor speaks ("You remembered. You took me with you…"), and `launched` is stamped into the code.
- **The Advisor's new lines** (launch, observatory, vault, invasions, raids) speak through the Echo Stone with her recorded voice. An ElevenLabs version can replace any line: put `<key>.mp3` in `art/voice/advisor/` and list it in `art/voice/advisor/manifest.json` as `{"launch":"launch.mp3",…}`.

### The EO2 code (what UDF reads)
`?eo=EO2-<payload>-<check>`
- `payload`: base64url of a JSON object:
  - `v` 2
  - `n` empire name
  - `id` short hash of the EO player id (base 36)
  - `c` 10 chapters of the current cycle (`H` held, `C` cracked, `-` not played)
  - `s` 5 seal strengths ÷ 10 in base 36 (flame, light, root, storm, void)
  - `e` age reached (0 Stone … 9 Space)
  - `l` launch time in minutes (base 36), or 0
  - `vs` Starshards in the Founder's Vault, lifetime
  - `vn` vault deposits so far
  - `k` invaders beaten, lifetime
  - `r` raid giants fought and felled
  - `t` code time in minutes (base 36)
- `check`: FNV-1a 32-bit of `"udf-eo-bridge|" + JSON` mod 36^4, base 36, 4 characters. It only stops casual edits: anyone can read the salt in the page, so UDF must cap what a code can give.
- EO1 codes (`EO1-<10 chapters>-<5 seals>`) are still valid and mean the same first two fields.

### UDF side: what to build there
1. **Read `?eo=`** on load (EO1 or EO2), check the checksum, keep it on the account (`eo_legacy`: code, id, best values seen), and strip it from the URL.
2. **Founder's Legacy screen**, opened by the Advisor: "In the age of empires, the Seal of Flame held…". Suggested rewards (once per EO id):
   - each seal held → a relic or title; all 10 → a commander portrait
   - `l` launched → "First Ship" starter ship and a profile badge
   - age reached → a small starter pack scaled by `e`
   - `k`/`r` → a medal tier
3. **Void Shards from the vault:** credit `(vs − vs already credited) ÷ 10` Void Shards (or whatever rate fits your OGame-like prices), stored per EO id. Cap it per season (e.g. 500 Void Shards), because codes can be faked.
4. **One account for both games (later):** give the EO website a Supabase sign-in on the same project ("Ultradeepfield"). Then EO writes its legacy row directly and the code is only a fallback for the claude.ai version.
5. **Shared remembered results (optional, with 4):** a public read-only table of EO seal outcomes per chapter, so UDF's codex can say "the First Eclipse: 7 seals held".

## v146 (Empire Origins) and UDF v1224: the bridge is live on both sides

- **UDF side (UDF v1224, `tools/patches/p1224_wire.py` in the Ultradeepfield repo):** UDF reads `?eo=` (EO1 or EO2, checksum checked), strips it from the address, keeps the best values per EO empire on the account (`S.eo`), and the Advisor greets the Founder once ("In the age of empires, <empire> held N of the ten seals…"). The **Founder's Legacy** page sits at the top of UDF's Archives: the ten chapters, the five seals, and one-time rewards (resources, the titles "Founder", "The Seals Held", "Beyond the Stars"); the Founder's Vault pays 1 Void Shard per 10 Starshards, at most ◆100 a season. Only three EO empires pay out per UDF account; every old EO1 code counts as one.
- **Empire Origins build pipeline (from v146):** the old modular pipeline was lost, so EO is now patched like UDF: `tools/build/build.sh` takes the v145 release (commit 4446fa7) and applies `tools/patches/p146.py …` in order (WIRES), each a set of exact string edits plus new modules from `tools/src/`. `tools/test/run.py steps.json` plays a fresh empire headless. New systems are engine actions registered with `EOREALM.defOp` (the engine's command switch falls through to `window.EOOPS`), so their data lives on the player record and saves with it.
- **v146 the Realm and the festivals:** the Realm hub (👑 under the wheel), and Empire Origins' festivals — Midwinter Feast (Dec 15 – Jan 6), Lantern Festival, Blossom Festival, Night of Shades — with the city and map dressed, a daily gift and Royal Wardrobe keepsakes.

## v148 — The Season Road (EO's take on the Void Pass)
- One road per Echo Season (28 days, same calendar as UDF): 40 tiers × 400 ruler XP, counted in the engine as XP is granted (`grantPlayerXp` → `EOPASS.xp`, stored on `p.psx`).
- Free and earn-only. Tiers give resources (scaled by age), Starshards, hourglasses, tomes and materials; tiers 10/20/30 are Road Caches with the season's banner, ring and title for the Royal Wardrobe (`p.wd.sea`), tier 40 is the Season Chest.
- Engine action `pass` (`one` / `all`). Realm hub tile "Season Road".

## v149 — The Catacombs (EO's take on the catacomb descent)
- Twenty floors beneath the Ancient Pyramid, fresh every Monday 00:00 UTC (`p.cata`). Each floor is a real battle-simulation fight (`game.skirmish`, report re-labelled `kind:"catacomb"`), fought with the player's own troops at home (up to 20 per kind, 40 in all) as units of their age. Troops are never lost.
- Every 5th floor is a Warden guarding one of the week's four relics (12 in the Codex, `p.codex`); all twelve give the title Keeper of the Codex (Wardrobe, `p.wd.sea.cata_ttl`).
- Alliance Descent: members' deepest floors this week add up; 20/50/100/200 tiers, each member claims once.
- Engine action `cata` (`fight` / `al` / `al?`). Relic names are placeholders awaiting the owner's approval.
- Fixed: the Realm's age list spelled World War "ww", so World War rulers got Stone Age reward sizes in v146–v148.
- Owner approved (2026-12-16): the twelve relic names and the four Alliance Descent tier names, as shipped.

## v150 — The Grand Bazaar + the Master Forge
- Forge: every finished craft rolls Common/Fine/Superior/Masterwork/Legendary (×1/1.15/1.3/1.5/1.8 on the piece's bonuses; weights 50/28/15/6/1). Pity: Masterwork+ within 10 crafts, Legendary within 40 (`p.fg`). Legendaries get a name (`g.nm`, by slot). Reforge: 2 Glyph Fragments + 2 Marble Blocks (Catacomb Warden drops) + ¼ of the recipe's resources, never lowers quality. Engine hooks in p150: finishCraft, the hero-bonus sum, and gear labels in the Hero and Forge panels.
- Bazaar: six caravan stalls per 6-hour window per player (seeded; caravans named after other tribes in the world), 1–3 trades each (`p.bz`). The Exchange swaps materials at market value less 25%. Resources and materials only: no Starshards or ◆.
- Engine actions `forge` (`reforge`), `bazaar` (`list`/`buy`/`swap`). EO is single-world (LocalConn), so trading is with the world's tribes rather than other people, which also keeps it safe for kids.

## v151 — The Beast Sanctuary
- Defeating a wild beast on the map (wolf, sabre, mammoth, spider, basilisk, golem, drake; never the Shell or invader kinds) can leave young behind: always the first of each kind, then 25%. They go to `p.sanct.b` (pens: 3, +1 per 10 ruler levels, max 8; extras are noted as left in the wild).
- Care: Feed (food, every 2 h) and Play (free, every 4 h) raise bond (levels 1–10). Mood falls slowly after 3 h without food / 5 h without play; beasts never leave or come to harm. The best Happy beast of each kind gives +0.4% × bond of one bonus (march speed, mounted attack, gathering, crafting, troop health, wall defence, ranged attack); Content gives half.
- City: a fenced straw paddock outside the gate (13, 41) with the same sculpted rigs as the map (`ef.mkBeast`), idling, turning slowly and taking unhurried steps; scenery inside the fence is cleared.
- Hooks (p151): `EOSANCT.post` after a beast fight, `EOSANCT.mods` in the hero-bonus sum, `ef.beastDefs` / `ef.mkBeast`. Engine action `sanct` (`feed`/`play`/`name`/`seen`).

## v152 — The Titan War Room + the Last Stand (EO's take on Titans and live finales)
- No new bosses: works on the titans EO already has (weekly boss, Ancient World Bosses, Elemental Titans, Convergence, Ancient Gods). "Current titan" = the weekly boss while it walks, else the wounded titan nearest to falling.
- War Room (Realm tile): health, phase, time left, your damage/place, top three, Find/Attack; Your Titan Record (`p.titans`, last 24); Titans of the world list with Find.
- Last Stand: a map banner when the current titan is ≤ 10% health.
- Killing blow (hook `EOTITAN.slain` at the start of `bossDefeated`): +50 Starshards; first time also the title Titanslayer and the Titanfall Standard (Wardrobe `p.wd.sea`); a server notice.
- Live finale: every human who fought gets `p.tfin` and sees a slow-fading finale card (killing blow, top three, your place and share). Engine action `titan` (`seen`).

## v153 — The Royal Archives (EO's take on the Chronicle and Archives)
- No new lore. EO's story Chronicle (Echo Stones, seals; EODEEP) stays as it is and is linked from the Halls tab.
- Annals: your empire's history built from real, date-stamped events: founding (`createdAt`), new ages (hook in advanceEra → `EOARCH.log`, `p.annals`), titans fought and killing blows, Catacomb relics, legendaries (`g.at` now stamped by the Forge), beasts found, Wardrobe keepsakes.
- Bestiary: every wild beast and titan (27); the ones you've fought (beast defeats via the Sanctuary's `seen`, titan contributions) show the game's existing portrait and description.
- Halls: Hall of Legends plus links to the Echo Chronicle, Codex, Titan Record and Beast Sanctuary.

## v154 — Wheel bets + Free Games; battle sounds on the artifact
- Lucky Wheel bets (EO's take on UDF v1159): a single Lucky spin can carry ×2 or ×3 (3,000 / 8,000 food and wood, scaled by age; never Starshards or ◆); the prize is multiplied. Not on the Golden Wheel or ×10 spins.
- Free Games: 6% of Lucky spins that weren't free give 3 free spins (`wheel.free`), with a slow-fading banner after the wheel settles.
- The artifact is at its 511-file limit, so `art/sfx/battle.mp3` is embedded in the page (`window.EOSFXB`, generated at build time into the gitignored `tools/src/_sfxb.gen.js`) and used when the file can't be fetched.

## v155 — bridge code carries the Realm (read by UDF v1228)
- EO2 payload gains `x: {tf, ts, cx, lg, bs, sr}`: titans fought, killing blows, Codex relics (of 12), legendary pieces, beasts raised, best Season Road tier (0–40, kept in `p.srBest` across seasons). Old UDF builds ignore `x`.
- Fixed: `e` (age index) was 0 for World War empires because EO calls that age "worldwar".

## v156 — the Battle Lab (owner only; EO's mirror of UDF's Boss Lab)
- Realm tile visible only to the owner (ruler "IH IY IP E" or `localStorage eo.owner=1`).
- Lists all 19 super titans (7 Ancient Gods, 5 Elemental Titans, the Convergence, 4 Ancient World Bosses incl. the invasion ones, 2 Cosmic Invasions) plus world bosses and wild beasts: on the map now (X/Y, health) / returns in / comes with the Convergence; Go, Summon (EOCC.dev, beside your city; not for Elementals, the Convergence or invasion bosses) and Test fight.
- Test fight: `EOALIEN.labBoss` runs the same boss simulator and report on a copy of the titan with your army or a Space Age legion (250 of each modern/space unit); nothing is written back, nothing lost or won.
- Convergence controls: start the Celestial Convergence now, or awaken the Final Ascendant. Engine action `lab`.

## v157 — Season Map Arcs + the Lab's Seasons and Invasions tabs
- `seasonarcs.js` mirrors UDF's v880 season map arcs in EO's own ancient-world form: one arc per season of the year (Omens, the Countdown, then the ten-season cycle by EO's echo names), a teaser in the last 30 h of the season before, then weeks 1–4 growing toward the finale. Features are built around every ruler's city and the Ancient Pyramid, only on land, with textured stone, decals and slow particles. Nothing changes a fight or an economy.
  - Omens: comets with backward tails, omen fires ringing the cities and the pyramid. Countdown: twelve standing stones whose runes light one by one. Serpent: fire fissures, a scaled shadow circling the coast, embers. Black Stone: green-black crystal lattice spreading from the pyramid. Five Fires: five fire pillars, one going out each week. Hive: amber spores and pod nests. Mirrors: a cyan glass web creeping in from the edge. Dark Door: a scorched trail winding past the cities with rising embers. Stuttering Sun: tears in the air and ghost columns. Ruin: wreckage dragged into rings. Gate: golden glyphs rising and an eye opening. Stone Eyes: a fallen star turning the land to stone, stone meteors.
  - Owner preview: `localStorage eo.arcPrev = {"id","w"}` (Battle Lab → Seasons). Week captions are drafts awaiting approval and only show in the Lab.
- Battle Lab: Seasons tab (14 seasons in order with dates, the UDF season each echoes, each week's Hunt of Omens and sky event, invasions and week-3 raid bosses, map previews Teaser/W1–W4); Invasions tab (Shell Raiders, Hive Spores, Mirror Plague with next dates, their raiders and raid bosses with Test fights, and a preview that reloads with the invasion running via `eo.inv.force`).

## v158 — season captions live
- Owner approved the season map captions (2026-12-17). The picked hero says each week's line once on the map (`EOADV.note`, `once` key `arc:<season>:<week>`, seen-list in `localStorage eo.arcSeen`); previews never trigger it. The Dark Door scorch trail now has glowing cracks so it reads on any ground.

## v159 — the Continuum and the Hollow Choir (invasions IV and V in EO)
- `invx.js` adds two kinds to EOINV: `cont` (the Continuum, every Season of Ruin, cycle 7; first Jul 19 2027) and `choir` (the Hollow Choir, every Season of Stone Eyes, cycle 9; first Sep 13 2027). Units: Continuum Sentinel (golem rig, black chrome, red light), Continuum Stalker (spider rig), raid boss The Resurrection Ark (week 3); Null Seeker (wolf rig, weathered bone, gold light), Eclipse Reaver (drake rig, obsidian, violet light), raid boss The Pale Cantor. Raid bosses have the same HP as the other raid bosses.
- Mechanics mirror UDF: while the Ark stands, Continuum waves come twice as fast (like the Mirror Gate) and 30% of destroyed machines are rebuilt on the spot ("Rebuilt Sentinel/Stalker"); 20% of fallen Choir hunters leave a "Choir Echo". Raid kills give everyone who fought +10 echo points, like the others.
- Hooks in p159 (unit choice, small spawns, the Ark check, raid credit, names, icons, descriptions); colours via a wrap of `EOBOSS` (`glow`, `chrome`). The Battle Lab lists both (Seasons and Invasions tabs, Test fights, Preview).
- Names follow UDF; the descriptions and arrival lines are drafts for the owner.
- Owner approved (2026-12-17) the Continuum and Hollow Choir descriptions and arrival lines as shipped.

## v160 — sculpted invasion units + the Battle Lab Stress test
- `unitmodels.js`: the Continuum (Sentinel walker, six-legged Stalker, Resurrection Ark tower with three slow rings around a red heart) and the Hollow Choir (Null Seeker bone hound, Eclipse Reaver with crescent blade wings, the Pale Cantor with four blade wings and a gold halo) are built in code from textured parts (black chrome + red light; weathered bone, obsidian + gold/violet light) and replace the borrowed rigs' meshes on the map and in battle (wrap of `EOBOSS`; the rig still drives position, phases and hits). Slow motion only.
- Battle Lab → Stress test: every boss, titan, beast and invasion unit (41) fights a Space Age stress army (3,000 of every modern/space unit) through `EOALIEN.labBoss`; each row checks the report (rounds, damage, health, phase, survivors) and that the model builds, with timing and Replay. The Titans tab now groups invasion units under "Invasion forces" (they used to show under Wild Beasts).

## v161 (2026-12-17): the Realm Herald and the Season Log
EO's take on UDF's Galactic News and "Read the whole season" (herald.js). The Herald (first tile in the Realm) shows the
hero's line for this week, the season's end or finale, the titan of the moment, recent results, festivals, invasion camps,
the Catacombs, the Bazaar and the Season Road. The Season Log keeps every weekly line already said, season by season;
weeks to come stay sealed. No new lore (UI names "Realm Herald" and "Season Log" sent to the owner with the v162 drafts).

## v162–v166 (2026-12-17), approved by the owner ("Approve all, release")
- v162 SEASON FINALES (finale.js): the season's last week's weekly boss is its finale titan (EOFIN.weekType first, then the
  Chronicle, then invasions); staged letterboxed arrival with three lines; held (+100 Starshards and a Titan Core per fighter)
  or lost; the Finale Record (world meta "eofin"); carved sigil slabs in a ring round the pyramid; replay films.
- v163 THE OMEN BOARD (omens.js): 12 omens / 4 threads, unlocked by world deeds counted from first opening; title Reader of Omens.
- v164 FIGHT SONGS (fightmusic.js, Web Audio, titan/finale/boss/raid) and THE ROYAL LOCKER (locker.js: 3D Standard, 6 looks, compare).
- v165 EIGHT-WEEK SEASONS (season8.js): EOECHO VP_LEN 56 days from 9 Nov 2026 like UDF; arcs keep four two-week stages with nine
  lines; second-cycle lines (SAYC2) for every season; Season Road 800 XP a tier; one-time renumbering of season records.
- v166 CLOUD SAVE (cloudsave.js): Supabase project Ultradeepfield, table eo_cloud (RLS on, no policies) and functions
  eo_cloud_put / eo_cloud_get / eo_cloud_info (code stored as SHA-256 only).

## v168 (2026-12-18): THE SHARED REALM (owner: "build the shared world just like UDF", "do whatever is most logical")
- Supabase: Empire Origins lives in its own schema `eo` (cloud, world, world_part, member, cmd), RLS on with no policies,
  no API usage for anon; reached only through public.eo_* security-definer functions. Realtime policies eo_topics_read /
  eo_topics_write cover only eo:... topics (UDF's udf:... policy untouched). Owner asked for the two games to be partitioned.
- Host lease (40 s, renewed every 12 s) decides which player's device runs the world; it loads the last save (eo_world_load,
  host only), saves every minute and on close (parts ≤ 800 kB, gzip+base64). Players' commands: eo_cmd (stamped with
  auth.uid()) → realtime.send to private eo:host:main → the host runs them and answers on eo:u:<uid> (REST broadcast).
  Players boot a read-only copy of the world (no clock, never saved locally); 'me' pushed after each command and every 2 s.
- Joining keeps the single-player world on the device (eo.sw.solo) and brings the empire along once; leaving restores it.
- Raids between real players: 3-day shield on joining, 12 hours after being raided (host battle hook).
- Sign-in: the UDF account (supabase-js 2.45.4, storageKey "udf.auth", shared with UDF on gunhypechannel.github.io).
- Tested over the BroadcastChannel test transport with two tabs (join, commands, own record, host handover, leave).

## v169 (2026-12-18): NHALIS IN THE SKY (owner: our world is Nhalis's neighbour; "do whatever is most logical")
nhalis.js: when the view looks past the edge of the world, Nhalis hangs in the far haze (painted on its own canvas above the
map: the map's haze pass washes 3D objects there out), textured, soft night side, a rim of air, one turn in ~25 minutes, slow
fades; never in the base or battle. No words. Also sayOf counts years from EOECHO.PRO (year-2 lines no longer start one
season early). The ground-view story (four Aetherion seasons, Black Stone link, Sky Records, the rest of UDF's calendar) is
drafted for approval in the doc "Empire Origins: the story from the ground".

## v170 (2026-12-18): CHAT SAFETY + PROFILE HONOURS (owner: "Build all of the rest, i want all of the udf big features")
safety.js: UDF's mod_words list (69, base64 in _safewords.gen.js), leetspeak/repeats/spaced letters, Scunthorpe-safe; message
replaced with "removed by the moderator"; phone numbers, emails, street addresses and links blanked; UDF's ladder (warn, 1 h,
24 h, ban; 1 strike/min; 30-day fade) on chatSend; ruler and alliance names filtered; owner Moderator desk (op modr).
Profile cards show honours (EOPROF.extra in the engine's profile op; EOPROF.add for later rows).

## v171 (2026-12-18): FRIENDS AND DAILY GIFTS
friends.js (op friend): requests, up to 50 friends, one gift a day each (crate or 15-min speed-up), claim; AI tribes answer in
single-player; profile card buttons. Fixed: ops reach the game as eng.game (eng.g in the moderator desk).

## v172 Market Square (UDF's Exchange)
- `tools/src/market.js`, op `mkt` (view / list / cancel / buy / bid), world meta `eomkt`. Goods are held by the market while listed; bids are held and paid back when outbid.
- Fixed price (48 h) or auction (6 h / 24 h, +5% steps, a late bid adds 5 minutes). Up to 6 stalls per ruler; 5% fee.
- Paid in food / wood / stone / metal only. No Starshards, no ◆.
- AI tribes keep ~5 stalls, buy fairly priced stalls (≤115% of fair) and bid on auctions. In the Shared Realm only the host runs the market clock.

## v173 The Arena and weekly Leagues (UDF's Arena)
- `tools/src/arena.js`, op `arena` (view / squad / reroll / fight); player state `P.arena`.
- Engine: p173 adds `Game.arenaFight(...)`, the War Room's tactical simulator with squads of up to 40 units (≤20 a kind) of each side's age. Reports carry `arena:1`: the end card reads VICTORY / DEFEAT and has no "Fight again".
- Five fights a day; rivals near your rating and age; Elo K=32 (defence moves half). AI tribes test your defence up to 3×/day.
- Leagues: Bronze, Silver 950, Gold 1100, Platinum 1250, Diamond 1400, Champion 1600. The week closes Monday 00:00 UTC: ✦30–300 (+1–4 one-hour hourglasses), rating eases 25% toward 1000.
- Earn-only: win ✦6 (+✦20 first win of the day) and food. Profile chip shows your league.

## v174 Throne of the Pyramid + Showcase, likes and friend codes (UDF's Throne, Showcase, referrals)
- `tools/src/throne.js`, op `throne`, world meta `eothr`: the host counts minutes each alliance (or lone ruler) holds the Ancient Pyramid (controlled or conquered). Monday 00:00 UTC: top three paid (✦300/150/75 + 3/2/1 hourglasses to every member), crown chip on profiles for the week, Hall of Crowns.
- `tools/src/showcase.js`, op `like` (like / show / refer). Likes once a day per ruler, ✦2 each (≤✦20/day); AI tribes like real cities up to 4×/day. Showcase: most liked this week / all time, Visit flies to the city.
- Friend codes `EO-XXXXXX` (from the player id). A Stone/Bronze Age ruler enters one once: both get ✦50 + 1000 food, 1000 wood, 800 stone; a ruler is thanked for up to 10 friends. Codes match rulers in the same realm.

## v175 The story from the ground (the four Aetherion seasons)
- `tools/src/aetherion.js`: EOECHO.season/seaName/echoName report EO seasons K0..K0+3 (K0 = PRO+21; Jul 15, Sep 9, Nov 4, Dec 30 2030, the same days as UDF Seasons 25–28) as a1..a4 with their EO and UDF names.
- EOARCS.ARCS.a1..a4 carry the owner-approved teaser + eight weekly lines. Map: shelters and watchtowers beside cities (a2), warm star-shards in the fields (a3; visual only).
- Sky painted on `#eo-aeth` beside Nhalis week by week; after the Season of the Ring, Nhalis stays teal with its open ring.
- finale.js: WIT table, witnessed finales (no titan; the camera rises until Nhalis is in view; result "witnessed"); Season Log, Herald and Record show them. The Season of the Black Stone's finale gains the approved STONE line after held/lost.
- Archives → Halls → Sky Records (6 records, each opening with its season). Battle Lab → Seasons lists and previews a1–a4.
- Still to do: UDF's other post-2028 seasons (Choir, Chains, Neverending Punishment, Pantheon, Nivalor, Vorakh) need approved EO lines before EO's calendar follows them (from Nov 2028 EO still runs its own cycle except a1–a4). The black stone glowing teal is not built (EO has no permanent black stone on the map).

## v176 The later seasons from the ground (owner approved all, Dec 19 2026)
- EOECHO.season follows UDF's whole calendar (`EOCAL.cal(k)`, d = k − PRO): 0–9 year 1 · 10 Choir `ch` · 11–20 year 2 · 21–24 Aetherion `a1`–`a4` · 25 Chains `gc` · 26 Neverending Punishment `bf` · 27–36 year 3 · 37–41 Pantheon `pw pa pv pq pi` · 42 Nivalor `fr` · 43 Vorakh `ir` · then the ten-season year again. Cyclic seasons carry `yr`; invasions follow the mapped cycle.
- Ten new sky seasons with the approved teaser + eight weekly lines, witnessed finales (EOFIN.WIT), sky pictures beside Nhalis, frost on the fields (`fr`) and black iron shards (`ir`) on the map (pictures only).
- EOARCS.SAYC3: the third round of weekly lines, used from year 3 on.
- Sky Records: The Dead Stars, The Gold Lines and the Blue Fire, The Giants of Light (9 records).
- Battle Lab → Seasons lists and previews every sky season.
- Not built: the Choir's dimmer daylight (map lighting is left alone).

## v177 Loose ends of the story from the ground
- Star-shards (UDF's Aetherion Fragments): from week 3 of the Season of the Waking Neighbour, half of the map caches near a ruler are `shard` caches (✨ Star-shard, 1–3 `star_shard`). The engine's `caches` op asks `EOAETH.shardSeason(now)` (owner previews don't count). They sell at the Market Square (value 6).
- The black stone beside the pyramid (`eo-blackstone`): there for good once the Season of the Black Stone has been, hidden during those seasons (their own arc shows the stone). Faint teal glow through the Falling Star, Waking Neighbour and Ring seasons.
- The Season of Dead Stars: from week 5 the map dims slowly, down to 78% by week 8, never in battles or the base.
