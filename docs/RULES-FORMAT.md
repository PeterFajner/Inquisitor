# The rules format

The rules are YAML files, one per entry, in a rule pack:

```
data/rules/<pack>/pack.yaml
data/rules/<pack>/archetypes/<id>.yaml
data/rules/<pack>/talents/<id>.yaml     # kind: talent
data/rules/<pack>/exotics/<id>.yaml     # kind: exotic
data/rules/<pack>/mutations/<id>.yaml   # kind: mutation
data/rules/<pack>/powers/<id>.yaml      # kind: power (psychic powers)
data/rules/<pack>/items/<id>.yaml       # kind: item (all equipment)
data/rules/<pack>/tables/<id>.yaml      # kind: table (anything rolled on)
data/rules/<pack>/rules/<id>.yaml       # kind: rule (prose-only rules)
```

The schema is `src/shared/rules/schema.ts` (the source of truth; this file
explains it). `npm run rules:check` validates every file and every
cross-reference. `data/rules` is its own git repository (the rules
database), not part of the code repo.

`pack.yaml` names the pack (`id`, `name`) and the packs it builds on
(`extends: [loyalist]`). Every pack applies to every character; a pack is
stacked after the packs it extends, and its entries replace theirs with the
same kind and id. The book is `loyalist`; each article the book defers to is
its own pack (`data/source/articles/<pack>.pdf`, its `source.page` counting
the article's pages). An article pack overrides a book entry only to fill in
what the book defers to the article; anything else it adds has new ids, and
optional rules it offers are options, not replacements.

`short` (optional) is a shorter name for the pack, the book's own words for
it ("Loyalist Edition", "Crone World"), used where the full name won't fit:
in the rules page's Table of Contents and search, a name another book's card
on the same tab shares is followed by its book's `short` (else its `name`) in
brackets. The books menu shows the full `name`.

## Principles

1. **Book text is sacred.** Every visible word in the app comes from the
   book, so names, labels, option names and prose are the book's own
   wording, verbatim, with only spelling, grammar and punctuation fixed (`Exoitc` → `Exotic`, "Character’s can’t" → "Characters can’t", list dashes dropped,
   `Sorotitas` → `Sororitas`, `Engineseers` → `Enginseers`, `Repnetais` →
   `Repentias`). Never paraphrase, summarise or invent wording.
2. **Structure what affects the character's build; prose for the rest.**
   Anything that changes stats, grants talents/abilities/items/powers/
   mutations, involves a roll or a choice during creation, or restricts
   what the character can have, should be effects. What only matters
   during play (how a talent works in a game) is prose.
3. **When the vocabulary can't express something, say so**: use
   `{ prose: <book text>, kind: unfit, proposal: <the effect that would> }`.
   Don't contort a clause into effects that mean something else.
4. **ids** are kebab-case, derived from the book name (`study-thy-weapon`),
   unique per kind, and permanent. Effect ids (on rolls and choices) are
   unique within their entry and named for what they decide (`type`,
   `wyrd`, `boons`, `gear`).
5. `source.page` is the PDF page (1–98). `source.text` holds the book's
   full wording of the entry (for archetypes: the whole profile below the
   stat table, sections joined with blank lines), verbatim.

## Entries

### archetype

```yaml
id: adeptus-astartes
kind: archetype
name: Adeptus Astartes
gmApproval: true            # asterisked in the book
characters: Adeptus Astartes # one character: the name the app shows ("Inquisitor", not the heading "Inquisitors"); the stat table header without "Characters" where it has one
human: false                # stats may exceed 100 (default true: "Human characters' stats can't surpass 100" caps the roll and what creation adds, not gear, exotic abilities or powers; none of it if the character has a mutation: then they're a mutant)
source: { page: 6, text: "…" }
subtypes:                    # the stat table rows; one row → one subtype
  - id: space-marine
    name: Space Marine
    stats: { WS: 65+2D10, BS: 65+2D10, S: 185+4D10, T: 125+4D10, I: 70+3D10, Wp: 60+3D10, Sg: 60+3D10, Nv: 85+2D6, Ld: 70+2D6 }
sections:                    # the profile rows, in book order, with the book's row names
  - name: Options
    effects: [ … ]
  - name: Equipment
    effects: [ … ]
  - name: Armour
    effects: [ … ]
  - name: Psychic Abilities
    effects: [ … ]           # an empty list for "N/A"
  - name: Exotic Abilities
    effects: [ { exotic: spit-acid } ]
  - name: Talents
    effects:
      - { talent: ambidextrous }
      - { talent: awareness }
      - { talent: nerves-of-steel }
      - when: { option: [grey-knight] }
        then: [ { talent: deny-the-witch }, { talent: channel-the-mind }, { talent: force-of-will } ]
  - name: Mutations
    effects: []
  - name: Alignment
    effects: [ … ]
```

Cherubim-style fixed stat lines use numbers: `stats: { WS: 10, BS: 0, … }`.

### Hidden entries

Any entry may be `hidden: true`: it stays in the data (and `npm run
rules:check` checks it) but appears nowhere. The server leaves it out of
the rules it serves, so it is in no picker, random roll or balance
simulation, and not on the rules canvas. Use it for material an article
prints that isn't for building characters (Crone World's Bestiary and
Special Characters, Hivequake's Newpitt Bestiary). Nothing visible may
refer to a hidden entry: `rules:check` also checks the rules without them.

```yaml
id: newpitt-bestiary
kind: archetype
name: Newpitt Bestiary
hidden: true
```

A subtype chosen by a roll ("Roll a D10. On a 1-3: they're a Rookie…")
gives the archetype a `subtypeDie` and each subtype a `range`; the builder
rolls it with `rollSubtype()` (key `<archetype>/@subtype`):

```yaml
subtypeDie: D10
subtypes:
  - { id: rookie, name: Rookie, range: [1, 3], stats: { … } }
  - { id: tracker, name: Tracker, range: [4, 8], stats: { … } }
```

### talent / exotic / mutation / power

```yaml
id: academic
kind: talent                # talent | exotic | mutation | power
name: Academic
group: Psyker Talents       # optional: the book's sub-heading (Psyker Talents, a discipline…)
difficulty: 10              # psychic powers only; a formula is a string: "TT/2", "Wp/2"
source: { page: 24 }
text: This character can re-roll failed Sagacity Tests.
effects: []                 # only for build effects, e.g. a mutation's "+10 Initiative"
```

### item

```yaml
id: needle-pistol
kind: item
name: Needle Pistol
group: Ranged Weapons       # the book's section
category: Pistol            # the equipment generator category it belongs to
availability: Rare
alien: false
source: { page: 40 }
profile:                    # the book's table columns, verbatim header → cell
  Type: Pistol
  Rng: "…"
  Mode: "…"
text: "…"                   # Special Qualities / description
effects: []                 # what having it does: armour, stats, picks into it…
```

Optional item fields:

```yaml
tags: [power-weapon, bladed]   # names for filters and restrictions (not shown; no book item has tags yet, so these are illustrations)
product: Chaos                 # "Chaos Product." / Radical / Xenos (matched as Chaos, Radical, Xenos)
unrestricted: true             # "Combat Stimms don't have availability restrictions"
availabilityWhen:              # "only counts as Rare for characters that are part of … the Ecclesiarchy.
  when: { archetype: [ecclesiarchy, adepta-sororitas] }   #  Otherwise, the GM will say"
  else: gm                     # an availability, or gm (none: never generated or offered by availability)
  # then: Rare                 # (default: the item's availability)
requires: { archetype: [ecclesiarchy] }   # "Only characters who are part of … may take this weapon."
profileWhen:                   # cells that change with the wielder (final stats); the first that holds
  - when: { stat: S, below: 75 }
    profile: { Damage: 3D10+2, Parry Penalty: "-35" }
```

Profiles keep the book's column names: ranged weapons `Type Rng Mode Acc
Dam Shots Rld Wt`, grenades `Type Range Area Blast Dam Weight`, melee
`Reach Damage Parry Penalty` (+ `Weight`). The GM sheet reads them as they
are (docs/ENGINE.md, "The sheet").

### table

Anything rolled on: boons, random exotic abilities, mutations, the
equipment generator, availability, bionics, psychic discipline tables…

```yaml
id: boons
kind: table
name: Boons
group: Boons                # the book's section it's printed under (its shelf on the rules canvas)
die: D100
columns: [fighter, marksman, scout, sage, psyker]   # multi-column tables only
rerollDuplicates: true
source: { page: 22 }
rows:
  - ranges: { fighter: [1, 7], marksman: [1, 3], scout: [1, 5] }   # a missing column = "–"
    label: +10 WS
    effects: [ { stat: WS, add: 10 } ]
  - ranges: { fighter: [97, 100], marksman: [91, 100] }
    label: Roll again on Fighter table
    effects: [ { id: again, roll: boons, column: fighter } ]
  # single-column tables use range: [lo, hi]; "00" is 100
```

A row of the equipment generator may say how many of the chosen item the
character gets, by its availability ("For grenades, the character has D3 of
a Common type, or one of a less available type"):

```yaml
  - ranges: { fighter: [71, 78], … }
    label: Grenade
    qty: { Common: D3 }
    effects: []
```

and the bionic quality of what it makes, by the rolled availability
("Crude Quality Bionics are Common, Average Bionics are Rare, and Advanced
Bionics are Exotic"):

```yaml
  - ranges: { … }
    label: Bionics and implants
    quality: { Common: Crude, Rare: Average, Exotic: Advanced }
    effects: [{ id: bionics, roll: bionics-table }]
```

### rule

Prose-only material (the warband steps, the house rule) as
`kind: rule` with `text`, and `group`, the book's section it's printed
under (an article's rules have none: they shelve under the article). A rule whose effects apply to every character
says where they run among the archetype's sections with `apply`:

```yaml
id: creating-a-character
kind: rule
apply: { after: Talents }       # or { before: Equipment }; `apply: true` = after the last section
effects:
  - when: { subtype: [fighter, marksman, scout, sage, psyker] }
    then:
      - { id: boons, roll: boons, times: D3+3, column: $subtype, rerollDuplicates: true }
```

Step B of Creating A Character ("they generate D3+3 Boons … Reroll any
duplicates of Talents or Exotic Abilities") comes after step A's profile
talents and exotic abilities, so it is `after: Talents`. Rules without
`apply` only show their text.

## Effects (the chips)

| Effect | Meaning |
|---|---|
| `{ stat: WS, add: 10 }` | change a stat; `stat` may be a list or `all`; `add` may be dice (`-D10`), rolled once and applied to every listed stat (or per stat with `each: true`) |
| `{ stat: WS, set: 0 }` / `{ stat: [WS, BS, S, T], max: average }` | set, or clamp (`max: average` = can't be higher than the subtype's average) |
| `{ talent: dodge }`, `{ exotic: fearsome }`, `{ item: medikit, qty: 5 }`, `{ mutation: … }`, `{ power: … }` | grant a specific thing |
| `{ id, pick: 2, from: [ … ] }` | "Pick 2": choose among effects or named options `{ id, name, text?, effects }` |
| `{ id, pick: 3, pool: talent }` | "any three Talents" (optional `filter: { group, availability, discipline, maxDifficulty }`) |
| `{ id, optional: [ … ] }` | "May have …" |
| `{ id, chance: 5, then: [ … ], else: [ … ] }` | "5% chance of …" |
| `{ id, roll: boons, times: D3+3, column: $subtype }` | roll on a table |
| `{ when: <condition>, then: [ … ], else: [ … ] }` | conditional |
| `{ id, alignment: [Puritan, Radical] }` | allowed alignments |
| `{ id, gear: { count: D6+3, availability: [Common, Rare], alien: { alignment: [Radical] }, downgrade: 1, exclude: [power-weapon] } }` | generate equipment |
| `{ id, powers: { count: D6, maxDifficulty: 10, crossDisciplinePenalty: 1, table: starting-powers-for-each-discipline } }` | generate psychic powers (`table`, `column`: the book's generation table, rolled in random mode; see ENGINE.md; `wyrd: true` for a Wyrd's power, below) |
| `{ prose: "…", kind: gameplay \| gm \| unfit, proposal: "…" }` | uninterpreted book text |

The extended vocabulary (below) adds `armour`, `restrict`, `exclusive`,
`derived`, `attribute`, `wielded`, `remove`, `reloads`, `trade`,
`upgrade`, `bionics`, `weapon`, `access`, `psyker`, `companion`,
`warband` and `location`, and new fields on picks, grants, chances, rolls
and gear.

Conditions: `{ alignment: [Radical] }`, `{ subtype: [psyker, sage] }`,
`{ option: [deductor] }`, `{ archetype: [...] }`,
`{ has: { talent: leader } }`, `{ not: … }`, `{ any: [ … ] }`, `{ all: [ … ] }`,
and:

| Condition | True when |
|---|---|
| `{ stat: S, below: 75 }` / `{ stat: WS, above: 90 }` | the stat's value so far (final values in `profileWhen`) |
| `{ rolled: [random-armor-types] }` | the character has a result on any of these tables ("If a character generates at least one piece of armor from the table above") |
| `{ psyker: true }` | it has powers (not only a Wyrd's), has met a powers effect (not a Wyrd's), has the psyker subtype or a `{ psyker: true }` effect |
| `{ generates: [Rare] }` | a gear effect so far may generate any of these availabilities ("Pick a quality you can generate") |
| `{ availability: [Common] }` | in an equipment generator row's effects: the result being made is of one of these (Armour: "Common Armour" for a Common result) |

A condition on an option (`{ option: [the-seer] }`) met before the pick
that offers it (the Seer is chosen under Cherubim Roles, after the
Equipment row's auspex) looks ahead, like one on the alignment: the build
runs again knowing what was chosen, so "the Seer cannot be fitted with an
Internal-Auspex" is `when: { not: { option: [the-seer] } }` on the auspex
pick, wherever the rows put it. Once the pick is made, the condition is
whether it chose the option.

Dice: integers and `[N]D<M>` terms joined by `+`/`-`: `60+2D10`, `D3+3`,
`-D10`, `D100`. A dice term may be multiplied: `D6x10` ("+ [D6 x 10]
Strength"), `D3x20`.

Hit locations are the core rulebook's: `Head`, `Chest`, `Abdomen`,
`Groin`, `Left Arm`, `Right Arm`, `Left Leg`, `Right Leg`, and the groups
`all`, `non-head`, `arms`, `legs`.

Names are compared exactly: every name a filter, restriction, `access`
list or row reference uses is spelled exactly as the entries (or rows)
spell it. `group`/`discipline` name an entry's `group` (`Melee Weapons`,
`Telepathy`), `category` an item's `category` (`Close combat weapon`).
The names in `tag`, `exclude`, `only` and `except` lists, a restriction's
scope and a gear effect's `exclude` match an entry's id, its `group`, its
`category`, its `tags`, its `product` (`Chaos`, `Radical`, `Xenos`) or
`alien` for alien items (`exclude: [alien, Armour]`). Row references
(`require`, `downgrade.only`, `bionics.only`, a roll's answer in `set`)
are row labels. `npm run rules:check` reports any such name that matches
nothing.

## The extended vocabulary

Each addition is small and in the book's terms. Every shape below is
exact; `id` is required wherever the effect rolls or asks.

### Armour

```yaml
- { armour: { av: 5, locations: [Chest, Abdomen] } }        # Breastplate: a piece
- { armour: { av: 2, locations: non-head } }                 # Robes of Office
- { armour: { av: 1, locations: [arms, Groin, legs] } }      # "the arms, groin, and legs"
- { armour: { as: carapace-armor } }                         # "This counts as Carapace Armour"
- { armour: { as: power-armor, add: 3 } }                    # Daemonic Armour: PA with +3
- { armour: { as: power-armor, av: 14 } }                    # Pre-Heresy Terminator: "AV of 14"
- { id: cover, armour: { av: 2, choose: 3, locations: [Left Arm, Right Arm, Chest, Abdomen, Head] } }  # Light Shield
- { id: av, armour: { add: D3+1 } }                          # Chitinous Hide: extra AV everywhere
- { armour: { add: 2, locations: non-head } }                # Culexus: "+2 on all non-head hit locations"
- { armour: { field: D10 } }                                 # Warpshield: a D10 force field
- { id: plating, armour: { av: D6+1, locations: [Head] } }   # dice need an id
```

A piece (`av` or `as`) covers `locations` (default `all`); per location
the best piece counts. An effect with only `add` is extra AV on top of
whatever is worn. `field` is a force field's dice, shown, not rolled.
`choose: N` lets the player choose N of the listed locations. Items' armour
counts while the character has them; abilities' always.

### Restrictions

```yaml
- { restrict: { pool: item, group: [Armour], only: [power-armor] } }      # "Battle Sisters only wear Power Armour."
- { restrict: { pool: item, group: [Armour], except: [power-armor] } }    # "any kind of armor except for Power Armour"
- { restrict: { pool: item, group: [Armour], maxAV: 3 } }                 # "Flak Armour or lighter"
- { restrict: { pool: item, alien: false } }                               # "can never use alien technology"
- { restrict: { pool: item, except: [combat-stimms] } }                    # Kroot: "never use combat drugs"
- { restrict: { pool: item, tag: [power-axe, power-sword, …, bolt-pistol, storm-bolter, …], only: [] } }  # Enforcers: no power or bolt weapons (ids are names too)
- { restrict: { pool: power, only: [Telepathy], taken: true } }           # Puppetmaster: "can only take powers from the Telepathy Discipline" (a discipline is a power's group, spelled exactly)
- { restrict: { pool: power, only: [the-lidless-stare, warp-gaze, temporal-distortion, inertia] } }  # The Third Eye
- { exclusive: { pool: talent, group: [Psyker Talents] } }                 # Natural Psyker
- when: { not: { alignment: [Radical] } }                                  # "Only radical Inquisitors can wield heretical crafts."
  then: [{ restrict: { pool: item, except: [chaos, xenos], alien: false } }]
```

`pool` and `group`/`category`/`tag` say which entries it is about (all of
that kind when none is given); of those, `only` allows just these names,
`except` none of these, `maxAV` only armour whose best AV is at most that,
`alien: false` no alien ones. `exclusive`: while the character has the
entry the effect belongs to, it can't have any other entry in that scope.
Pools, gear, powers and table results never give what a restriction
refuses (table results are re-rolled), nor anything that would give what a
restriction refuses or whose own picks would have nothing to choose from
(Archeotech Wargear's power, The Third Eye's powers or an Alien Teleport
Rune Stone's for a character who "can never have Psychic Powers");
anything breaking one anyway (an override, a fixed grant) is flagged and
warned. A restriction in a later
row (Armour after Equipment) still applies to the gear generated before it.
`taken: true` ("can only take"; Puppetmaster, Pyromancer) holds only what
is chosen or rolled: what is granted outright, outside any decision (a
Tech-Priest Sage's Machine Empathy), stays and isn't flagged (owner,
November 2026). Without it ("can only use", The Third Eye) a fixed grant
breaking it is flagged.

### Picks

New fields on `pick`:

```yaml
- { id: pistol, pick: 1, pool: item, filter: { category: [Pistol] } }                      # "any pistol of your choice"
- { id: weapon, pick: 1, pool: item, filter: { tag: [power-weapon], availability: [Common, Rare, Exotic] } }  # "non-Legendary power weapon"
- { id: blade, pick: 1, pool: item, filter: { group: [Melee Weapons], tag: [bladed] } }    # "a bladed melee weapon"
- { id: exotic, pick: 1, pool: exotic, filter: { exclude: [daemonic, possession] } }       # "except Daemonic or Possession"
- { id: ammo, pick: 1, pool: item, filter: { group: [Special Ammo] }, qty: 10 }            # "ten rounds of special ammunition"
- { id: implant, pick: 1, pool: item, filter: { group: [Melee Weapons] }, implanted: true } # "any implanted close combat weapon"
- { id: grenades, pick: 1, pool: item, filter: { owned: true, category: [Grenade] }, qty: D3 }  # "D3 extra grenades"
- { id: toxin, pick: 1, pool: item, filter: { group: [Gases, Toxins, And Viral Effects] }, into: self }  # needle weapons
- { id: power, pick: 1, pool: power, filter: { maxDifficulty: 10 }, into: self }          # Archeotech
- { id: weapon, pick: 1, pool: item, filter: { owned: true, category: [Close combat weapon, Pistol, Basic weapon, Heavy weapon] }, into: self }  # Study Thy Weapon
- { id: gear, pick: any, pool: item, filter: { availability: [Common] } }                  # "any Common gear of their choosing"
- { id: powers, pick: { max: 2 }, pool: power }                                            # "can have up to 2 psychic powers"
- { id: gear, pick: any, pool: item, filter: { availability: [Common] }, random: D6 }      # open pick, D6 of them in random mode
```

`filter` gains `category` (the generator's categories), `tag`, `exclude`
and `owned` (true: only what the character has; false: only what it
hasn't). `qty` gives each picked item that many; `implanted` marks them.
`into: self` (or an item id the character has) puts the choice on that
item or ability instead of the character. A pick among what the character
owns into something (Study Thy Weapon's weapon, a mount, an MIU's
equipment) is made at the end of the build, once all its gear is made
(the book's p38: "Generate the types of gear first before rolling for
specifics"), under the same key. `pick: any` / `pick: { max: N }`
let the player take as many as they like; random mode takes `random` of
them (default: none for `any`, 0 to N for `max`).

`sameDiscipline: true` on a pick among options: the psychic powers its
options' own picks take are all of one discipline, the first one taken
fixing it ("You may select more than one Psychic Power with your three
bonus choices, but they must be from the same discipline"). An override
of a later pick still bends it.

```yaml
- id: psyker-bonuses-3
  pick: 3
  sameDiscipline: true
  from:
    - { id: psyker-psychic-power, name: Psychic Power, effects: [{ id: psyker-psychic-power-3, pick: 1, pool: power }] }
    - { id: psyker-psychic-power-2, name: Psychic Power, effects: [{ id: psyker-psychic-power-2-3, pick: 1, pool: power }] }
```

`required: true`: the entry is of no use without this pick ("Must be
mounted onto a Basic weapon"). A pool doesn't offer it while the pick
would have nothing to choose from, counting the gear made after it
(docs/ENGINE.md); a gear result (or a roll on a table,
Dead Or Alive's equipment) that made it is rolled again when, once all the
gear is made, there is still nothing to choose from:

```yaml
- { id: mount, pick: 1, pool: item, filter: { owned: true, category: [Basic weapon] }, into: self, required: true }   # Chainblade
- { id: weapon, pick: 1, pool: item, filter: { owned: true, category: [Close combat weapon, Pistol, Basic weapon, Heavy weapon] }, into: self, required: true }   # Study Thy Weapon
- { id: equipment, pick: 1, pool: item, filter: { owned: true, exclude: [miu] }, into: self, required: true }   # MIU
```

The owner's rulings (November 2026): Study Thy Weapon with no weapon at
all, and an MIU with nothing to link, are rolled again like a mount-only
weapon. One granted outright (an Inquisitor Acolyte Lector's Study Thy
Weapon) can't be, and keeps the empty pick (a warning).

A named option (or a grant among `from` effects) is offered only when the
character could have what it gives: its fixed grants are allowed and its
own picks (not open ones, nor picks among what it owns into something)
have something to choose from. "D3 extra grenades" (`{ owned: true,
category: [Grenade] }`) isn't offered to a character with no grenade, nor
"Legendary weapon" when no Legendary heavy weapon is allowed. When no
option could be had, all are offered, and the pick shows what it led to
(ENGINE.md, `empty`).

Named options may carry `when`: the option is offered only when it holds
(Bionic Organs: "Pick a quality you can generate"):

```yaml
- { id: average, name: Average, when: { generates: [Rare] } }
```

Inside a roll that re-rolls duplicates (boons), picks among grants don't
offer what the character already has (an expansion talent instead of
"Roll again on another subtype's table").

Each unit of an item makes its own picks (a second Executor Pistol has
three toxins of its own, any of them the first's). A grant with `again`
(another variant: a second Word of the Emperor) offers what's left.

### Grants

Every grant may carry `set` (answers for the granted entry's own decisions,
by effect id: option ids for a pick, a row label for a roll, `then`/`else`
for a chance, `yes`/`no` for an optional; its effects run again for this
grant) and `again: true` (its effects run once more: another choice).
Items also take `quality`, `implanted`, `reloads` and `alterations`:

```yaml
- { item: bionic-organs, set: { quality: [advanced], organ: [Heart] } }   # "Advanced Secondary Bionic Heart"
- { item: bionic-organs, set: { quality: [advanced], organ: [Lungs] } }
- { exotic: word-of-the-emperor, again: true }                            # an additional variant (another prayer)
- { item: bionic-eye, quality: Crude }                                    # "a Bionic Eye of crude … quality"
- { item: bolt-pistol, implanted: true }
- { item: executor-pistol, reloads: 4 }                                   # "with four Bolt Weapon Reloads"
- { item: power-sword, alterations: [master-crafted-weaponry] }           # a step more available per alteration
- { item: bionic-limb, variant: Left arm }                                # shown with it: "Bionic Limb (Left arm, Average)"
- { item: flak-armor, covers: { locations: non-head } }                   # "Flak (All non-head locations)"
- { item: padded-clothing, covers: { choose: D6 } }                       # "Padded Clothing (D6 locations)"
```

`variant` is listed with that one (like its quality). `covers` makes the
item's armour cover these locations instead of its own, or `choose` (dice)
of them, for this grant only.

An item granted with a `quality` answers its own `quality` pick with that
quality (lower-case option id: `crude`, `average`, `advanced`).

### Rolls, chances, gear

```yaml
- { id: legendary, chance: { die: D6, on: [6] }, then: [ … ] }            # "Roll a D6. On a 6, …"
- { id: type, roll: type-of-stimm, qty: D10 }                             # "Inhaler (D10 doses)"
- { id: type, roll: type-of-stimm, rerollUnless: { profile: Allowed Dispenser Types, includes: Inhaler } }
- { id: implant, roll: random-other-implant, matchAvailability: true }   # p61's Scarcity: from a gear result, only its availability
- id: ammo                                                                # "Random Special Ammunition By Weapon Type"
  roll: random-special-ammunition-by-weapon-type
  matchAvailability: true
  column: { owned: { bolter: [bolt-pistol, storm-bolter, …], shotgun: [shotgun, …] }, else: other-weapons }
- id: gear-downgraded                                                     # "downgrade the availability of all other weapons generated"
  gear: { count: D6+3, availability: [Common, Rare], downgrade: { steps: 1, only: [Close combat weapon, Pistol, Basic weapon, Heavy weapon, Grenade] } }
- id: gear                                                                # Elucidators: "at least one melee and ranged weapon, and one piece of armour"
  gear: { count: D6+3, availability: [Common, Rare], require: [[Close combat weapon], [Pistol, Basic weapon, Heavy weapon], [Armour]] }
- when: { generates: [Common, Rare, Exotic, Legendary] }                 # Implant Weapon: "generates an extra weapon … and it becomes implanted"
  then:
    - { id: weapon, gear: { count: 1, require: [[Close combat weapon, Pistol, Basic weapon, Heavy weapon]], implanted: true } }
  else:                                                                   # "(or if allowed to choose their equipment, choose one …)"
    - { id: weapon-choice, pick: 1, pool: item, filter: { category: [Close combat weapon, Pistol, Basic weapon, Heavy weapon] }, implanted: true }
```

A roll's `repeats` says what happens to a row an earlier of its `times`
already gave: `reroll` rolls it again ("an ability from D3 different
disciplines"), `may` lets the player keep it or roll again ("If you roll
the same trait twice, you may accept the additional bonus or re-roll"),
`{ or: <table> }` rolls it again or, as the player chooses, on that table
instead, and does the same for a duplicate a `rerollDuplicates` roll would
re-roll ("you must either roll again on this table or roll on the Alien
Abilities table instead"):

```yaml
- { id: traits, roll: crone-world-traits, times: 2, repeats: may }
- { id: psychic, roll: dead-or-alive-psychic-discipline-table, times: D3, repeats: reroll }
- { id: abilities-hunter, roll: dead-or-alive-standard-abilities, times: D6+3, rerollDuplicates: true, repeats: { or: dead-or-alive-alien-ability } }
```

`adjust` lets the player move a roll's total by up to `by` either way
("You may add or deduct up to 10 from your roll on the Mutations table"),
or with `full: true` by exactly `by` or not at all ("Trackers can modify
the roll by +/-10% … you must apply the modifiers in full"); past the die's
range it lands on the first or last row. A list takes the first whose
`when` holds:

```yaml
- { id: scavvy-mutation-3, roll: newpitt-mutation, adjust: { by: 10 } }
- id: equipment
  roll: dead-or-alive-equipment-table
  times: D3+3
  adjust:
    - { when: { subtype: [dogged-tracker] }, by: 10, full: true }
    - { when: { subtype: [experienced-hunter] }, by: 20, full: true }
```

`into: <item>` puts the rows' labels on that item the character has (it is
granted before), instead of applying the rows' effects ("An open helm has a
25% chance of containing D3 randomly generated autosenses"): the helm shows
"Open Helm (Hearing, Right eye)".

```yaml
- item: open-helm
- id: autosenses-open
  chance: 25
  then: [{ id: autosenses-open-senses, roll: bionic-senses, times: D3, repeats: reroll, into: open-helm }]
```

What the book says the player *may* do (`repeats: may`, `adjust`, the stat
re-roll below) is declined in random mode and whenever nothing answers it
(docs/ENGINE.md): it is never left open, so a character saved before the
rule was there builds as it did.

A roll the book makes at the start of each game, not when the character is
made, carries the book's sentence as `eachGame`:

```yaml
- id: gifts                                                              # Gifted Of Chaos
  roll: gifted-of-chaos-table
  eachGame: At the beginning of each game, this character makes a roll on the Gifted Of Chaos table.
```

The builder doesn't roll it: the character shows the sentence where the
result would be, and the GM's sheet lists the table unrolled under it
(docs/ENGINE.md, "The sheet"). A chance rolled each game that changes
nothing at creation (Reptilian's "30% chance that it's cold") stays prose.

A gear effect's `alien` and `exclude` hold for everything its results
make, also the items of a sub-table's rows (rare-miscellaneous-gear's Teef
for a character who can't have alien gear): such a row is rolled again.

`downgrade` stays a number for every result. `only` and `require` name
generator rows. `matchAvailability`: under a gear result, rows whose items
are of another availability are rolled again (items with none fit any).
`column: { owned, else }`: the column whose names match an item the
character has (chosen among several), else `else`; a gear result rolling
one is made after the gear effect's other results. A gear effect without `availability` uses the previous gear
effect's (for "roll again on the equipment table").

`implanted: true`: every item the gear effect's results make is owned
implanted (as a grant's `implanted`), also when a trade chooses a result's
piece again. A gear effect may sit in an item's own effects (the Implant
Weapon's weapon): its results are made then, of the previous gear effect's
availability when it gives none (under a gear result, not that result's
availability), and they go with the item (the item lost in a trade, or
its result raised, takes them with it). A record made before such a gear
effect was in the rules lacks its dice: as for any new roll they are
rolled (previewed at a middle face when only shown) and the piece is
chosen like any gear result's (random mode at random; freeform asks when
there are several).

### Trades

"May downgrade the availability of an item generated to take …", "May
replace one of the Talents they generate with …":

```yaml
- id: rare-weapon                                   # Rogue Trader
  trade:
    give: { downgrade: 1 }                          # one generated gear result, a step down (Common: lost)
    get: [{ id: weapon, pick: 1, pool: item, filter: { availability: [Rare], group: [Melee Weapons] } }]
- id: wards                                         # Ecclesiarchy: "any kind of Wards … for each ward"
  trade:
    give: { downgrade: 1 }
    get: [{ id: ward, pick: 1, pool: item, filter: { group: [Wards] } }]
    times: any
- id: detection                                     # Imperial Guard
  trade: { give: { lose: talent, generated: true }, get: [{ talent: detection }] }
- id: reroll                                        # p.38: "lose two items … to roll again on the equipment table"
  trade: { give: { lose: item, count: 2 }, get: [{ id: again, gear: { count: 1 } }], times: any }
- id: upgrade                                       # p.38: "downgrade … two of your items … to choose one … one step higher"
  trade: { give: { downgrade: 1, count: 2 }, get: [{ id: up, upgrade: 1 }], times: any }
- id: squig                                         # familiar swap
  trade: { give: { lose: item, filter: { group: [Cyber Creatures & Familiars] } }, get: [{ item: attack-squig }] }
- id: word                                          # house rule: "trade in … Talents or Exotic Abilities … for additional variants"
  trade: { give: { lose: [talent, exotic], generated: true }, get: [{ exotic: word-of-the-emperor, again: true }], times: any }
```

`give` is `lose` (kinds, `count`, `filter`, `generated: true` = only what
came from a roll or a choice) or `downgrade` (steps, `count` results; the
downgraded result's item, or sub-table row, is chosen again). `{ id,
upgrade: N }` raises one generated result N steps and chooses its
item (or row: Rare Armour to a Conversion Field). A trade is offered only
when it can be made (docs/ENGINE.md). Random mode never trades.

### Derived values and attributes

```yaml
- { derived: BIV, add: 1 }                              # Scales
- { derived: BIV, counts: { T: 20 } }                   # Autosanguination: "counts their Toughness as 20 higher"
- { derived: SS, counts: { T: -10 } }                   # Electro-grafts
- { derived: Spd, add: 1 }                              # Glavian Bio-circuitry
- { derived: Cnc, add: 5 }                              # Piloting Suit
- { derived: [Spd, BIV, SS, Cnc], set: [3, 7, "No", "No"] }   # Curse of Thlezzloath
- { stat: Ld, add: { stat: S, divide: 10 } }            # Bigga Is Betta: "[Strength/10]"
- { stat: S, multiply: 1.2 }                            # Power Armour: "increase their Strength by 1/5th"
- { stat: I, multiply: 0.5 }                            # Servo-harness
- { id: bulk, stat: T, add: D6x10 }                     # Superhuman Endurance
- { attribute: Warp Strength, set: -50 }                # Daemonhosts
- { attribute: Encumbrance Limit, set: { stat: S, add: 50 } }   # "Strength + 50"
```

Derived values are Kbk, BIV, SS, Cnc, Spd. A formula is `{ stat, times?,
divide?, add? }`, rounded off. A `set` wins over every `add`, whatever order
they came in (Curse of Thlezzloath with Scales is BIV 7; owner, November
2026), on stats and derived values alike.

### Stat re-rolls

```yaml
- { id: emperors-blessing, reroll: { stats: 2 } }   # "you may call upon the Emperor's Blessing and re-roll two of your results"
```

The player may roll up to `stats` of the stat line's characteristics again
(those it rolls dice for), keeping the new results. Random mode doesn't.

### Weights

```yaml
- { weight: { add: 10, on: mount } }       # Bayonet: "Adds +10 to weight." (on the weapon its pick `mount` chose)
- { weight: { difficulty: power } }        # Archeotech: "a weight equal to the difficulty rating of the power it uses"
```

At the top of an item's effects. `add` is added to the weight (the sheet's
Enc, the profile's `Wt` or `Weight`) of the item this item's pick `on` put
it into; `difficulty` makes the item weigh the difficulty of the power its
pick chose, a formula ("TT/2") as it is. `rules:check` checks the pick is
the entry's.

### Item behaviour, reloads, natural weapons

```yaml
- { wielded: [{ talent: butcherman }, { stat: Wp, add: -20 }] }   # Axe of Khorne: only while wielded (listed, not applied)
- { remove: { talent: [nerves-of-steel, force-of-will, heroic, leadership] } }   # Warp Disruptor
- { reloads: { add: 2 } }                                         # Truants: "two extra clips of ammunition"
- { reloads: { multiply: 2 } }                                    # Skitarii: "double the starting ammunition"
- { weapon: { profile: { Reach: "4", Damage: D6+3 } } }           # Barbed Tail (name: the entry's)
- { weapon: { name: Choking Pseudopod, profile: { Reach: "…", Damage: "…" }, qty: 1 } }
```

A mounted item ("Must be mounted onto a Basic weapon") is a pick into it:
`{ id: mount, pick: 1, pool: item, filter: { owned: true, category: [Basic weapon] }, into: self }`.

### Bionics

```yaml
- { id: bionics, bionics: { count: D6+1, quality: Crude, upgrade: 50 } }   # Servitors
- { id: bionic, bionics: { count: 1, quality: Average } }                  # Skitarii
```

Rolls `count` times on `bionics-table` (or `table:`); each bionic is of
`quality` (`Crude`, `Average`, `Advanced`), with an `upgrade`% chance of
the next quality up. `only: [Bionic Limb, Bionic sense]` re-rolls rows not
named ("A random body part is replaced …").

### Wyrd powers

A Wyrd's power ("This character may use those powers listed even if they
aren't a psyker", p33; "a random Wyrd power from the Telekinesis
discipline", p93) is a powers effect with `wyrd: true`: it doesn't make the
character a psyker (the `psyker` condition, p83's Chaos disciplines), and
disciplines opened by `access` don't widen it.

```yaml
- { exotic: wyrd }
- id: wyrd-power
  powers: { count: 1, disciplines: [Telekinesis], table: random-psychic-power-2nd-roll, column: telekinesis, wyrd: true }
```

### Access, psykers, companions, warbands, hit locations

```yaml
- { access: { pool: talent, group: [Space Marine Talents] } }   # Strong: in every talent pool
- { access: { pool: power, group: [Chaos Undivided] } }         # in every power pool and powers effect
- { psyker: true }                                              # "All Navigator Characters are psykers"
- { companion: { archetype: servitors, subtype: servitor, option: technical } }   # "May be accompanied by a Technical Servitor": built as its own character (docs/ENGINE.md "Companions")
- { warband: { max: 1, archetype: [inquisitor] } }              # "never have more than one Inquisitor" (recorded; nothing checks it)
- { id: hand, location: { from: [Left Arm, Right Arm] } }       # Club Hand: "Choose one of the character's hands"
- { id: limb, location: { from: [Left Arm, Right Arm, Left Leg, Right Leg], random: true } }  # Atrophied Limb
- { location: { add: Arm } }                                    # Extra Arm
```

### Still prose

What the check report keeps for the GM stays `prose` with `kind: gm`:
"deep ties to the Ecclesiarchy" beyond the archetype list (use
`availabilityWhen` with `else: gm`), gear by purpose, GM approval, things
the GM invents, the house rules as campaign toggles, play-time effects
(Variable Profile's time of day), and anything the book doesn't define.

## Example: an Acolyte type (page 5)

> -Deductor (You get -20 WS & BS and -10 S & T. After generating stats,
> choose to increase either Sg or Ld by 10. Then roll a D100. *On a 1-50,
> increase the chosen stat by 15 instead of 10.)

```yaml
- id: type
  pick: 1
  from:
    - id: deductor
      name: Deductor
      effects:
        - { stat: [WS, BS], add: -20 }
        - { stat: [S, T], add: -10 }
        - id: deductor-stat
          pick: 1
          from:
            - id: deductor-sg
              name: Sg
              effects:
                - { id: deductor-sg-roll, chance: 50, then: [{ stat: Sg, add: 15 }], else: [{ stat: Sg, add: 10 }] }
            - id: deductor-ld
              name: Ld
              effects:
                - { id: deductor-ld-roll, chance: 50, then: [{ stat: Ld, add: 15 }], else: [{ stat: Ld, add: 10 }] }
```

Effects for one option often come from several profile rows (Type,
Equipment, Talents…). Define the option once, in the row that introduces
it, and put the other effects in the row where the book states them,
guarded by `when`, so each section keeps the book's order:

```yaml
- name: Equipment
  effects:
    - when: { option: [deductor] }
      then:
        - { item: pict-recorder }
        - { item: arco-stylus }
        - { item: data-slate }
        - { prose: "Each game they have a 50% chance of having an Enforcer character join the Warrior Band for that game.", kind: gameplay }
- name: Talents          # the book prints this under the Talents row
  effects:
    - when: { option: [deductor] }
      then: [ { talent: hunter } ]
```
