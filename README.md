# Castle Wars

A first-person medieval castle-siege game that runs in the browser. It's inspired by the look and feel of
Mount & Blade II: Bannerlord, and by the lane waves of a MOBA. Four lords each hold a castle. When the
preparation time is over, every castle sends a fresh army marching out every 30 seconds, for as long as it
stands. The armies meet in the field, fight, and push on to the enemy gates, while you lead from the front as
a hero of one of six classes, spend gold on your army, castle and siege engines, and break the other lords'
gates, walls and keeps.

## Game modes

Pick the mode in the menu (and, for an online game, in the lobby); **Conquest** is the main one.

- **Conquest** (the main mode): break the other houses' castles. **The last castle and hero standing wins.**
  The hill in the middle of the map is only scenery here: a mound ringed by standing stones, with a banner.
- **King of the Hill**: the same war, with the hill in the middle of the map live. A house takes the hill by standing on it
  alone: a lone soldier takes an empty hill in about eight seconds, more soldiers are quicker (a hero counts for two,
  a giant for four). While soldiers of two houses are on it, it is **contested** and nothing changes. Whoever holds it
  earns **2 gold a second** (paid in lumps of ten) and the seconds add up: **hold it for 2:30 in all and you win
  outright**, wherever the rest of the war stands. A house that is destroyed loses its hold. The **hill bar** under the
  top panel has a segment for each side in its house colour, filling toward 2:30 as its time adds up: the holder's is lit,
  the header says who holds it and how long they still need, a capture shows on the taker's segment, and a contested
  hill pulses red on the sides standing on it. Every screen (guests and spectators too) shows the host's numbers. The
  scoreboard has the times as well, and the map marks the hill in the holder's colour. Each rival lord sends three of his first soldiers up to the
  hill at once, and men of every wave after that (more as the war goes on) to keep them there, so nobody can sit on it
  unopposed and it is fought over all game long. **Y** sends your own army up to
  hold it. In co-op, allies share the hold and the time, and win together.
- **Hero Game Mode**: three heroes against three, out of one castle each, with nothing to control but your hero and its
  talents while the armies march by themselves, round after round tougher. Win by 25 hero kills, by destroying the enemy
  keep, or by the most hero kills in 20 minutes (see **Hero Game Mode** below). Single player for now.
- **War Mode**: no castles, one great battle: every army musters on a hill of its own and marches down into the field
  between. Two minutes to buy an army of up to 500 with 30,000 gold and set it out (your hero stands in front of it from the
  first moment), then the armies fight to the last man; your hero fights too.
  Single player against AI generals or online with 2 to 4 players (see **War Mode** below).
- **Specialty Battles** (their own card on the menu): set pieces with a map and rules of their own. The first is
  **Stonecleft Hold**, 1 vs 3: your fortress seals a mountain gorge and three allied Orc lords march on it together
  (see **Specialty Battles** below). Single player.

## Play

### Play in your browser (GitHub Pages)

**https://darkstalkermap-prog.github.io/Experimental-Game/**

This link works once GitHub Pages is switched on (a one-time setting): go to the repository's **Settings → Pages**,
under **Build and deployment** choose **Deploy from a branch**, pick **main** and **/ (root)**, then **Save**. After
a minute or two the game is live at the address above, and every push to `main` updates it. Multiplayer works on
this link too, with no server (see **Online** below): one person clicks **Multiplayer → Host Online Game**, copies the
invite link and sends it to friends.

### Single player

The game is plain static files with no build step. Serve the folder with any static web server and open it
in a desktop browser (Chrome, Edge or Firefox):

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

### Practice courtyard

The **Practice Courtyard** button in the main menu takes you to a walled yard on its own flat ground, with nothing at war: no waves, no
rival lords, nobody wins or loses. It is for trying things out on **training dummies**. A dummy cannot be beaten: it only counts what it
takes, and shows it above its head (the damage per second over the last 5 seconds, the last blow, the best, the total), and the HUD keeps
your own damage per second in the top left. Dummies come in five armour tiers (Straw 0, Mail 3, Plate 7, Champion 11, Fortress 15), so you
can see what armour does to a blow. The floor has chalk lines every 10 m and distance boards on the walls, for the bow, the spells and the hawk.

Press **P** for the practice panel (the mouse is free while it is up, and the yard carries on behind it):

- **Your hero**: any of the six classes at level 1 to 5, with full health and ready abilities each time. **All talents** gives the whole tree of
  the class at any level (**No talents** clears it, **Talent tree (N)** spends the points the level gives), **Heal and refill** tops everything up (a Knight's Wrath too, to try the shockwave on the dummies).
  The line below shows what your hero is now (health, armour, sword, bow, spells, speed, recharge).
- **Soldiers**: any kind (swordsman, spearman, archer and cavalry; knight, longbowman and lancer; lord and giant) at any **veteran rank** (1 to 5,
  +12% health, +10% damage, +1 armour per rank above the first) and any **training tier** (0 to 5, +15% health and damage and a better kit), one, five,
  ten or twenty at a time (40 in the yard at most). They stand behind you and charge the nearest dummy by themselves. They keep the rank and tier they
  were sent in with, and the panel tells how many damage per second each group does, each and in all, so kinds, ranks and tiers can be compared.
- **Dummies**: the armour of the row, the crowd and the far targets, and which stands are filled: a **ladder** (one of each armour, side by side),
  a **row of five** (alike: the fair test for soldiers, who choose the nearest dummy), a **crowd of twelve** (for the Whirlwind, fireballs, the
  Explosive Arrow and the Ultimates), **far targets** (46 and 56 m) and three **on the far wall** (63 m up on its top: heads over the stone for the Ranger's Sniper Shot, and
  a wall walk the Berserker's Leap can reach). **Reset counters** starts the counting again.

The yard is part of the world, so entering and leaving it rebuilds the map (the small one); it is single player only.

### Online (up to 4 players)

The game picks the first connection that works: your own **Castle Wars server** when the page was served by
one (Render or `npm start`, below), the **claude.ai live room** when the game is opened as a claude.ai
artifact, and otherwise **browser to browser** when it is plain static files (GitHub Pages). All three
use the same host, invite code and lobby. Before the battle starts, the host picks a mode in the lobby (Conquest, King of
the Hill or Hero Mode, below) and:

- **Versus**: every castle for itself. (In Conquest the last castle and hero standing wins.)
- **Co-op** (2 to 4 players): the human players are allies. With 2 or 3 players everyone fights on one side
  against the AI lords that hold the empty castles. With 4 players there are no AI lords, so the lobby makes
  **two teams of two: castles 1 + 2 against castles 3 + 4**. Allied troops, towers, arrows and spells never hurt
  each other, allied gates open for each other, and armies never march on an allied castle. Allies are marked
  **ally** in the castle list. A side wins when every rival house has fallen, and loses when every allied
  castle has fallen.
- **AI difficulty** (Easy / Normal / Hard, the **AI** row of the lobby, in every mode): the host chooses, guests see it read-only.
  It is the single-player scale (`DIFFICULTY` in config.js): the AI lords' and rival lords' gold, bounties and troops, War Mode's
  AI generals (their gold, their soldiers' and their own strength) and the hero bots' aim, reaction and guard. It travels in the
  start message (and stays for a Rematch); the host's simulation plays by it, guests only display. Remembered for the host
  (`cw-mpdiff`, apart from the menu's difficulty, which only single player uses).

  **Calling a fallen ally back (co-op Conquest).** A house is finished when its keep has fallen and its hero is dead:
  that player can only watch. Any ally still in the battle can pay **500 gold** to bring them back to life.
  Open the shop (**B**): under the tabs, on every tab, a red bar names each ally who is out of the battle, with a
  **Call back to life** button (it says how much gold is missing if you are short). **U** does the same for the first
  fallen ally without opening the shop. The ally rises in the courtyard of their own keep, ruin though it is, with
  two seconds of protection and at full health, and fights on. There is no keep left to raise them again, so if they
  fall again they are out again until somebody pays again. A toast when the house falls, a callout that comes back now and
  then while the ally is out, and the fallen player's own screen all say that it can be done. It is not offered in King of the Hill, in Versus, or for a player who has left
  the game. The price (and the protection) are `SUMMON` in `src/config.js`; the rules are `Game.summonBlock` and
  `Game.summonAlly` (a guest rises by itself, in its own courtyard, as soon as the host says it is alive again).

**On the GitHub Pages link (or any plain web hosting): no server needed.** One person hosts, the others join:

1. The host opens the link, clicks **Multiplayer**, types a name and clicks **Host Online Game**.
2. The host clicks **Copy Invite** and sends the link (it looks like `.../?join=ABCD`) to friends.
3. Friends open it, type a name and press Enter. If they only have the code, they can use **Multiplayer** and
   type it in.
4. The host picks **Versus** or **Co-op**, and **Conquest** or **King of the Hill**, and clicks **Start the Battle**.

Players' browsers connect straight to each other (WebRTC, using the free PeerJS matchmaking service only to
introduce them), and the host's browser runs the battle. Everyone needs internet access. On rare strict networks
(some mobile data or corporate Wi-Fi) a direct connection can't be made; the claude.ai link or your own server
below work around that.

**Easiest: the claude.ai link.** When the game is opened from its claude.ai artifact link, online play works
with no server: the host clicks **Host Online Game** and gets a 4-letter invite code, and friends open the same
link, enter the code and click **Join**. Friends must be signed in to claude.ai and have access to the
artifact (invite them from the artifact's **Share** menu). Visitors who are signed out, or who arrived through a
public link only, can play single player but can't join a room. The players' pages talk through claude.ai's
live room, so updates are a little less frequent than with the server (about 7 per second instead of 10, and slower for large battles).

**Or run your own server:**

Online play needs the small Castle Wars server, which serves the game and relays messages between players.
It requires Node.js 18 or newer:

```bash
npm install
npm start
# Castle Wars running at http://localhost:8080
```

1. The host opens the game from the server's address, types a name and clicks **Host Online Game**. A
   4-letter room code appears.
2. Friends open the same address, type the code and click **Join**. Each player gets a castle. Any empty
   castles are taken by AI lords.
3. The host picks a mode (see above) and clicks **Start the Battle**.

Friends on the same Wi-Fi can use the host's local IP address, for example `http://192.168.1.20:8080`.

### Put it online so anyone can join with a link

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/darkstalkermap-prog/experimental-game)

1. Click the button above, sign in to Render (free) and connect your GitHub account. If this repository is
   private, Render will ask for permission to read it.
2. Render reads `render.yaml`, builds the server and gives you an address like
   `https://castle-wars-xxxx.onrender.com`.
3. Send that address to your friends. One of you hosts, the others join with the room code.

Render's free plan sleeps after about 15 minutes without visitors, so the first load after a break takes
around a minute. The included `Dockerfile` also works on Fly.io, Railway or any Docker host.

The host's browser runs the whole battle. Other players control their own hero and receive about 10 updates
a second. If the host leaves, the game ends. If someone else leaves, an AI lord takes over their castle.

A Host or Join that has not been answered yet (a wrong code takes the claude.ai room 8 seconds and a browser-to-browser connection up to 25 seconds
to give up on) is dropped when you press the other button or try another code, so its late answer cannot close the room you are in by then; pressing
the same button twice, or Enter and the button, is one press (`connect` in `src/main.js`).

## How it works

- **You are the hero** of your castle, in first person, with a sword and shield or a bow, and optionally a
  warhorse. Before the battle you pick one of six **hero classes** (below).
- **Preparation**: every match opens with a 1:00 countdown (0:36 in a Short match) and 500 gold to recruit and upgrade
  before the first wave. It is no longer locked: press **Enter** (Ready) and the first wave marches at once; online it
  marches when every lord has pressed Ready, or when the countdown runs out (see "Between matches"). In single player,
  time stops while the shop or the game menu is open.
- **Map size**: choose Small, Medium or Large in the menu. Small puts castles close for early clashes, and
  Large leaves long marches through more forest. Online, the host's choice applies to everyone.
- **Waves**: when preparation ends, every castle that still stands sends a new army out of its gate every
  30 seconds, for the rest of the game, and nobody has to buy it. The first wave is four soldiers (swordsmen,
  a spearman and an archer). Later waves are bigger and a little tougher every time, and add cavalry and
  knights; a battering ram rolls out with every third wave and a catapult joins now and then, and the engines
  and soldiers of later waves hit gates and walls harder. A castle stops sending waves when its keep falls.
  Every house also gets a wage in gold with each wave, and soldiers who live through a wave learn from it.
  The exact numbers are in `WAVES` in `src/config.js`.
- **Lanes**: each army marches on one enemy castle. By default the waves alternate between your two neighbours
  so that every wave meets one coming the other way: odd waves pair Blue with Green and Red with Gold, even
  waves pair Blue with Gold and Red with Green (an ally or a fallen partner is skipped). In the shop's **Siege**
  tab, **Auto lanes** is that default. Pick a castle instead and every wave and engine goes there until it
  falls; **T** sends your troops at it too. The top of the screen says where your armies march. **When a castle
  falls, every army that was marching on it moves on to the next one by itself**: waves, your army on an assault
  order, giants and siege engines, and the rival lords' pushes too (you are told which castle is next).
- **Garrison, army and lane**: every soldier you own has one of three jobs, and you choose who does what in the
  shop's **Army** tab (**B**):
  - **Garrison**: stays home and defends the castle; the archers man the wall walk.
  - **Army**: follows you and takes your orders (follow, hold, charge, defend, assault, formations).
  - **Lane**: marches out with the waves, by itself, on the enemy. The soldiers that leave your gate on the wave
    timer start out as lane soldiers.

  The tab lists every soldier with a health bar and three buttons, so you can move them one at a time, move
  everyone, or move every soldier of one type (all the archers up on the walls, all the swordsmen into your army).
  A switch decides where **new recruits** go: the garrison or straight into your army. Orders only reach your
  army, and a soldier drafted into it later takes up the army's standing order. The garrison and the army each
  have a limit of their own: the **garrison** limit is 12, raised by Expand Barracks up to 36; the **army** limit is
  50 (`TROOP_CAP.army` in `src/config.js`) and does not change. The shop, the roster and the HUD show both
  ("Army 32/50 · Garrison 18/36"). A recruit for a full role is refused ("Army full 50/50"; the recruit card says to
  switch new recruits to the other role), and a roster move into a full role moves only as many as fit. Lane soldiers
  count against neither (the waves have their own size). The rival lords keep to the same limits, and online every
  guest's buys and roster moves are checked by the host. War Mode has its own limits (up to 500), Hero Mode buys none.
- **Round the keep**: inside a courtyard soldiers go round the keep by its corners rather than walking into its wall
  (a defender sent to a place behind it, the army behind a lord who stands with his back to it), and a place that
  would fall inside the keep is moved to the foot of its wall. Attackers strike the keep from a spot of their own
  along its walls: a small band stays together on the face it comes at, a big host fans out over that face and the two
  beside it (`src/nav.js`).
- **Slopes**: soldiers and riders do not walk up ground steeper than 45 degrees (the hills that ring the map; every battlefield
  stays under about 35), and they stay on the ground coming down any slope (`SLOPE_MAX` in `src/units.js`).
  A soldier's place is always a number: a step that would come out as NaN (a bug) leaves him where he stood, and the
  game says so once in the console ("a soldier's step was not a number").
- **Gold** comes from kills, a wage with every wave, a small steady trickle, breaking gates and destroying keeps.
  Spend it in the shop (**B**):
  - **Army**: your soldier roster (above), and swordsmen, spearmen, archers, knights, cavalry and lancers to
    recruit. **Expand Barracks** raises the garrison limit and adds a soldier to every wave. **Elite Levies** has
    3 levels, and each adds one more elite to every wave: a knight, then a cavalry rider, then a lancer.
    **Drill Sergeants** give all your troops, waves included, +15% health and damage per level. Veterans can
    be promoted.
  - **Class**: change your hero class, at your own castle (see **Hero classes**).
  - **Castle**: repair or reinforce the gate, repair or thicken the walls, restore the keep, and add tower archers.
    Repairing the gate (or rebuilding a broken one) costs **1500 gold**, the same for every house, so a gate that falls
    is a real loss (`GATE_REPAIR_COST` in `src/config.js`). The Iron-Banded Gate upgrades are priced on their own.
  - **Items** (greyed out for now): better swords, a kite shield, a war bow, arrows and healing draughts. The tab is
    disabled in the shop until the items come back.
  - **Warhorse** (on the Class tab, **400 gold**, `HORSE_COST` in `src/config.js`): a horse for your hero, whatever the class
    (a Cavalier starts with one). It is yours until it is killed; then you can buy another. Online, a guest's purchase goes
    through the host like every other.
  - **Siege**: battering rams, catapults and the giant, plus where your armies march (Auto lanes, or a castle you choose).

  **Every upgrade changes how things look**, so you can see what you bought (and what a rival has built) from across
  the field, and a burst of dust and house-coloured motes marks the new work:
  - **Thicken Walls**: level 1 adds a stone plinth and buttresses, level 2 taller buttresses with caps and iron bands,
    level 3 dresses the whole outer face in paler stone with corbels, iron-banded pilasters and a crest on every wall.
    The new stone is solid: soldiers and engines can't walk into it, and it goes when a wall is breached.
  - **Iron-Banded Gate**: level 1 three iron bands, level 2 vertical straps and rivets, level 3 spikes on the outside,
    heavy hinge stiles and a gold crest.
  - **Tower Archers**: level 1 house shields on the tower walls and an archer on every tower roof, level 2 more shields,
    a second archer and a ballista, level 3 a third archer, braziers, gold-rimmed shields and wooden hoardings.
    The archers are men like any other: an arrow, spell or blade that reaches one hurts him (70 health), and a tower
    shoots slower for each of its archers that has fallen until another takes his place 30 s later (`src/towerarchers.js`).
  - **Expand Barracks**: racks of spears and shields line one more wall of the courtyard with every level (back,
    left, right, then the front).
  - **Elite Levies**: one more pair of tall standards beside the keep door with every level, topped by a spearhead,
    then a gold ball, then a gold eagle.
  - **Drill Sergeants**: every level puts your soldiers in better kit: 1 steel pauldrons and a white cross, 2 a cloak
    in your colour, 3 gold at the throat, on the cloak and on the shield, 4 gold wings on the helm and gold pauldrons,
    5 a gilded breastplate, a long cloak and a little more height.
- **Rival lords** (AI) buy troops, repair, upgrade, and spend spare gold on rams, catapults and giants. After the
  first few minutes they also now and then send their whole garrison, and sometimes their hero, on a push at
  the weakest castle (yours included), and their waves and engines follow it. A push **marches as a body**: it musters
  before its own gate, halts once or twice on the way (the last time about 80 m from the target, out of reach of its
  walls) until most of it stands formed up (infantry in front, archers behind, riders at the back, the lord in the front
  rank when he goes), fights an enemy band it meets there where it stands, then goes in together (`march` in
  `src/rivals.js`: the Reckless musters in a hurry, the Patient and the Ironclad wait for the whole host). They pull back
  to defend when their gate falls, and do not march while their own gate is down or their keep is burning.
- **Melee** (simple on purpose):
  - Left click swings your sword; hold it to keep swinging. The swings take turns (from the right, from the left, now and
    then overhead) just for the look of it: you never choose a direction, and every swing reaches and hits the same.
  - Right click raises your shield. It stops any blow from in front (each one costs a little stamina; with too little
    left the shield only softens it), and softens arrows and spells from in front. Blows from the side or behind get through.
  - Raise the shield just as a blow lands to **parry**: the attacker staggers and is open.
  - Heavy blows stagger enemies and interrupt their swings. Shielded troops sometimes block. Enemy lords block and
    circle you, looking for your side, and use their class's Q and R as heroes do (see **Rival lords**).
  - **Spears stop riders**: a spearman's thrust does 50% more to anyone on horseback, and a rider who charges straight onto
    the front of his spear at a gallop is checked (staggered 0.6 s, his charge stops there). A hero on horseback takes the
    damage but is not stopped. Riders still win where they pick the fight: a flank, the rear, archers, a line already at
    grips (`SPEAR` in `src/config.js`). War Mode's AI generals put their spearmen in the front rank when riders come at the line.
- **Hero classes**: pick one in the main menu (online, in the lobby, where everyone sees each other's choice).
  Each class changes your health, armour, speed and damage, and gives you two abilities on cooldowns: **Q** is an
  attack and **R** mostly a defence (the Berserker's Leap, the Knight's Challenge and the Ranger's Hunting Hawk are not). The numbers are in `src/classes.js`.
  - **Knight** (130% health, +5 armour, 115% sword damage, slower). He carries a tall kite shield (so do knight soldiers and the AI lords), painted
    with your arms; in first person it is carried low and turned aside, and on guard its top sits just under your eyes. It blocks
    as any shield does, and more: a blast or a sweeping blow from in front (a Fireball, a Whirlwind, an Explosive Arrow), which goes
    round anyone else's shield, his softens (60% of what it takes off an arrow). Blocking is how he builds his big hit (`src/knight.js`):
    **Retribution** (passive): every blow your raised shield takes fills the **Wrath** bar under your stamina (4 blocked blows fill
    it; a parry counts 1.6x, an arrow or a spell on the shield, or a blow the shield only softened, a little). It fades slowly after
    12 s without a block. Full, it glows and your shield glints with a ring of steel (everyone sees and hears it), and your **next
    swing releases a shockwave**: a cone 9 m long in front of you (60 degrees either side) that deals 2.6x your sword damage (55% at
    the far end), staggers everyone in it (heroes briefly) and throws soldiers back. **Q Shield Throw** (10 s): the shield flies where
    you aim (as far as a Mage's Fireball flies, 120 m) at 55 m/s, spinning flat with a gleam behind it. It bounces between up to 3
    enemies (each next one the nearest within 10 m, with nothing in the way), dealing 1.5x your sword damage and stunning each
    (1.1 s, a hero 0.8 s; a hero who meets it with his own raised shield keeps his feet), then flies back to your hand. A wall, the
    ground or the end of its reach sends it back early. While it is away you cannot block: in first person your arm follows
    through and hangs empty until you catch it. **R Challenge** (16 s): every enemy within 12 m, heroes too, has to attack you for
    3 s, and you take 50% less damage; a hero it binds is held, 25% slower (a Ranger or a Mage cannot simply walk backwards out of
    your reach). Soldiers and the computer's lords turn on you, hero bots too (a bot that shoots stands its ground); a person you challenge sees
    a red warning ("Challenged!", with an arrow toward you) and a red tether to you, and everyone sees the tethers. Keep your shield
    up: the blows it draws fill your Wrath. (The old Q, Shield Bash, and R, Bulwark, are gone: the throw is his reach, Challenge his
    defence; Avenging Wall and Bastion Strike now work under Challenge.)
  - **Berserker** (130% sword damage, light armour, quick; hits 15% harder below half health), built on momentum
    (`src/berserker.js`). **Rage** (the red bar under stamina): every blow you land fills it (9 a sword blow on a soldier, 13 on a
    hero, 5 for each foe a Leap or an Execute hits), and so does every blow you take (55 for a blow worth all your health, less in
    proportion); 3 s after the last blow either way it ebbs at 12 a second. **Whirlwind** (hold the right mouse button): with 20
    Rage or more the button spins you with the axe out instead of raising your guard. You keep walking (at 70% pace) and cut
    everyone within 4.2 m about three times a second (half your sword damage a cut; soldiers stagger, a hero only at the first cut)
    for as long as you hold it and Rage lasts: it drains 22 a second, and each foe a cut reaches gives 1 back (2 a cut at most), so
    full Rage spins about 4.5 s alone and 6 to 7 s in a crowd. In a press of more than 12 soldiers a cut is shared out among them
    (heroes take it in full): it goes round through a Conquest wave, not through a whole block of War Mode's hundreds. Let go and it stops; with too little Rage the right button blocks as
    always. Others see the whole body turning. **Q Execute** (8 s): the axe goes up over your shoulder and comes down a quarter of
    a second later, a heavy overhead chop (1.7x sword damage) at whoever is in front of you, up to three (the others for half).
    Anyone it leaves below 25% health dies on the spot, heroes too (a Frost Ward or a Cleric's Sanctuary still saves a man), and a
    kill gives Execute back at once (0.35 s for the axe to come up), so a wounded crowd falls one chop after the other. EXECUTE
    shows under the crosshair when the foe in front would die of it. In the practice yard a dummy counts as below a quarter once it
    has taken three quarters of a knight's health (180) in the last 5 s. **R Leap** (11 s): hold R and a circle on the ground shows
    where you will land, up to 120 m away (as far as a Mage's Fireball flies: `FIREBALL_RANGE` in `src/config.js`); let go and you
    leap there in a high arc over the soldiers (longer leaps go higher, up to 7 m over the line, and take up to 2.3 s; nothing staggers
    you in the air). Walls, towers and hills in the way cut the leap short in front of them (the circle turns to the warning colour), and
    it never ends on an enemy castle's walls or towers, inside anything, or more than 6 m above where it began (no leaping up a
    cliff); an enemy's walls are never leapt over, whatever the arc. Your own wall walk is fine. Landing slams the ground: 2.2x
    your sword damage at the centre (half that at the rim of 5 m), a 1 s stagger (0.7 s for a hero) and soldiers thrown back. Not on
    horseback. Numbers: `LEAP` in `src/classes.js`.
  - **Ranger** (150% bow damage, draws 20% faster, quick, frail), a sharpshooter: her bow makes the most of **headshots**
    (any hero's arrow in the top sixth of a body deals double damage, 1.5x into a hero, with its own sharp sound and a
    skull over the cross: every class's bow does it, but the Ranger hits hardest and Eagle Eye adds more). **Piercing
    Shots**: a fully drawn arrow goes on through the first body into up to two more behind it (70%, then 50%). Ranger
    arrows hit engineers, siege crews and engines 50% harder, and an arrow comes back to the quiver every 4 s.
    **Q Explosive Arrow** (8 s): a short held draw (0.4 s), then a glowing arrow trailing fire flies at 60 m/s (it falls a little
    slower than an arrow) and bursts where it strikes, a body, an engine, a wall or the ground: the body it hits takes the arrow, then
    everyone within 3.8 m takes 2.1 arrows of damage (40% at the rim; splash, so armour counts half; walls shelter), soldiers are thrown
    back and staggered, a hero staggered a moment, engines take 1.6 times the blast and a gate 1.2 times. The ground under it burns for
    4 s (3.4 m round, 0.4 arrows a second to every foe in it, engines too): the Mage's Meteor's own fire (`burnGround` and `burnLook` in
    `src/ultimate.js`). It must fly 7 m before it will burst: loosed into a foe at arm's length it is only an arrow, so a Ranger caught
    in melee cannot blast her way out. Not on horseback.
    **R Hunting Hawk** (16 s): hold R and a circle (9 m) follows the crosshair out to 75 m; let go and a hawk leaves your arm and flies
    there (32 m/s), over walls and all. Every foe in the circle when it arrives is **marked** for 6 s: your side sees a gold marker over
    each, through walls and trees, and every blow on him, from anyone, deals 25% more (a hero sees "Marked" in his effects). Then it
    circles a moment and dives on the nearest enemy hero within 15 m of the spot: 1.3 arrows of damage, slowed to 60% of his pace for
    2.5 s (a horse too; a soldier or a lord walks at half pace), and marked as well. The hawk is an original bird of a few flat-shaded
    pieces in the catapult stone's material (no new shader), three of them pooled; the markers are one point sprite each, drawn in one
    call. Numbers: `XARROW` and `HAWK` in `src/ranger.js`.
    **Sniper Shot** is now the tree's capstone (below), and the old Power Shot is retired: Piercing Shots already sends a full draw
    through a line of men, and the Explosive Arrow breaks a rank better than a flat heavy arrow could.
  - **Mage** (125% spell damage, abilities recharge 15% faster, very frail). **Q Fireball**: a ball of fire that
    flies where you aim and explodes on impact, burning gates and engines too. Stone walls shelter anyone behind
    them (95 damage at the heart of the blast, half at its edge). **R Frost Ward**: a shell of ice that soaks up the next 170 damage for 8 s, and chills and staggers
    enemies close to you.
  - **Cleric** (some armour, 110% spell damage, heals 2.5 times faster out of combat). **Q Smite**: a bolt of
    holy lightning out of your open hand (first person: the mace goes down and the hand is thrust out) to the first thing along your
    aim, as far as a Fireball flies (120 m), blasting everyone near where it strikes; a crackle as it leaves the hand, thunder where it
    lands. Chain Smite (talent) arcs it on to two more foes. **R Healing Light**: heal yourself for 45% and
    every ally within 14 m for 40%.
  - **Cavalier** (starts with a warhorse and armour; mounted, the horse shields you, 30% less damage, and tramples 25% harder): the
    horse is the star. **Momentum** (passive): the faster you ride, the harder your sword blows, your trampling, Sweeping Strike and
    Lance Charge land, up to +60% at a full gallop. It counts from 6 m/s and is full at a full gallop (13.5 m/s); it rises 0.55 a
    second toward what the speed gives (about 2 s from a canter to full), falls 1.4 a second when you slow down, and a turn faster than
    1.3 rad/s above a walk gains nothing and bleeds 0.6 a second: long straight runs and wide curves keep it high. A horseshoe gauge low
    in the middle of the screen (only in the saddle) fills with gold as it builds, a thin inner arc shows the speed of the moment, and
    the bonus is written in it. **Q Sweeping Strike** (6 s): for 1.2 s the blade sweeps out to one side as you ride (a crescent of
    light that sweeps from across the horse's head round to behind you, three times, and a band of light on the ground), cutting every
    foe you ride past within 3.6 m on that side once for your sword's damage times Momentum (soldiers staggered and thrown out). The
    side is chosen as you press Q: glance left or right of where the horse runs (more than about 11°) and it goes that way; looking
    straight ahead it goes to the side with more foes, and to the sword side (right) when that is even. On foot it is one wide cut
    (100° either side, 3.2 m) in front of you. **R Lance Charge** (14 s): hold R for where the charge ends, up to 120 m away (as far
    as a Fireball flies), let go and gallop there with the lance couched (27 m/s; on foot a rush at 17 m/s), flattening everyone in
    your path and going on through them; its blows carry Momentum (it builds during the gallop). Q during the charge sweeps as you go.
    Against rival heroes the gallop is held in check (`CAV.hero`): a sword blow from the saddle hits a hero at most 1.6x a standing
    one, however fast you ride and however high Momentum stands (soldiers feel all of it), and the charge rides a hero down for 55% of
    what it does to a soldier. (A charge and the blow after it used to take a Ranger from full health to nothing in a twentieth of a second.)
    Walls, gates, trunks and steep rises stop it short; R again reins in. Numbers: `RUSH` in `src/classes.js`, `CAV` in
    `src/cavalier.js`.

  **The Ultimate (Z)**: every class has a third ability, its one huge moment. It does not come round on a timer: a ring round its
  icon (the round tile beside R) fills as you fight, from the damage you deal (rival heroes count most, castle stone least), the
  damage you take and the health your abilities restore in you and your allies; each class at its own pace (`ULT.rate`), so that
  every class fills it in about 80 s of steady fighting (measured in 5-minute bot battles: 70 to 85 s for each class; before, a
  Ranger, a Cavalier or a Cleric filled theirs in under a minute, a Knight in a minute and a half). When it is full the icon glows, a chime sounds and a line says
  "Ultimate ready"; press Z (aimed ones: hold Z to place the circle, let go to cast). The charge is kept when you fall and lost
  when you change class. Online the host checks the charge and runs it; hero bots and the lords the computer plays as heroes
  (rival lords, War Mode's generals) use theirs too, when it counts. Numbers: `ULT` in `src/config.js`; the code, and how a class
  adds its own, at the top of `src/ultimate.js`.
  - **Mage: Meteor**: hold Z and a circle marks a spot up to 135 m away (further than a Fireball flies); let go and 1.25 s later a
    huge burning rock comes down on it out of the sky, a streak of fire and smoke with its shadow growing on the ground. 260 spell
    damage (times the Mage's spell bonus) in 9 m, 35% of it at the rim; soldiers knocked flat and thrown out, heroes staggered;
    castle walls, gates, keeps and engines take 380 (a catapult stone is 140, a gate has 1400). The impact shakes the view nearby
    and leaves a scorched crater, and the ground burns for 6 s: 22 damage a second to every foe in 6.5 m of it. In a packed host the
    rock and the fire are shared out: with more than 18 soldiers under the rock (10 in the fire), each takes his share (heroes always
    take it all). A Conquest wave feels all of it; one of War Mode's great blocks is broken open, not wiped out (a Meteor there did
    some 13 000 damage, more than any other general did in a whole battle; now about 2 000).
  - **Cleric: Sanctuary**: a dome and circle of golden light 10 m round you for 5 s, with a soft hum: no one of your side inside it,
    hero or soldier (co-op allies too), can be brought below 1 health. A chime when it ends.
  - **Knight: Banner of the Realm**: you plant your house's banner where you stand (a pole with a gold finial and your arms on a
    hanging cloth that stirs in the wind, a ring in your colour round it, centred where you stood) for 12 s. The banner itself goes
    into the ground at your shield side, a little ahead, so its cloth never hangs in front of your own eyes or your aim. Allies within 10 m of it heal over time (heroes
    2.5% of their health a second, soldiers 4%; they glint green), and enemies inside the ring move 40% slower (a cold mist at their
    feet). Bots and the computer's Knight lords plant it where the fight is thick and their side is in it, or when hard pressed.
  - **Ranger: Rain of Fire**: hold Z for a great circle (12 m) up to 85 m away, let go and a flight of burning arrows climbs from the
    bow; from 0.7 s they come down on the circle for 2.6 s, 72 of them, each 0.9 of her arrow's damage, most of them each on a foe
    inside it (the one picked least so far, and no more than five on any one: a lone hero is scorched, not shot to pieces). They trail
    fire and flare where they land, and from 1.1 s the ground catches: 11 m of it burns for 5 s, 0.6 of her arrow's damage a second to
    every foe in it, half that to engines; with more than 14 soldiers in the fire each burns for his share (in a War Mode block the
    fire did most of the 9 000 damage a cast did there) (`RAIN` in `src/ultimate.js`).
  - **Berserker: Unstoppable**: a roar that hurts everyone within 4.5 m and throws the soldiers among them through the air, and for
    8 s you are twice your size (everyone sees it; your eyes rise 30%, your body is 0.25 m wider and 65% taller to hit and to walk,
    still well under a gate's 6 m arch). Nothing can slow, stagger or knock you back, your reach is 45% longer, Rage does not ebb,
    and every soldier you hit, with the axe, the Whirlwind or Execute, is sent flying in an arc (alive or dead; heroes, riders,
    giants, engine crews and men on the walls stand). Embers rise off you while it lasts.
  - **Cavalier: Call the Charge**: hold Z to point at a spot up to 60 m away, let go and blow the horn (a brass call, then the
    thunder of hooves). The old Rally Cry goes out with it: every ally within 28 m takes 30% less damage and moves 25% faster for 8 s
    (you take 40% less). Six armoured lancers of your house and race ride out in a wedge behind you (two by two, each pair further back
    and wider), each in a puff of dust, and charge through the spot at 15 m/s in that wedge (drawn in to half its width, the leading
    pair 9 m beyond it), each riding down every foe within 2.3 m of him once: 1.4 times your sword's damage (a hero 60% of that),
    staggered and thrown on. Then they fight there as any riders do, and after 15 s from the horn they ride off in a cloud of dust
    (the fallen stay where they lie). They are no part of your army: they count to no garrison, army or War Mode limit, take no
    orders and are worth no gold to whoever kills them. On foot the horn calls them all the same. Online the host runs them; every
    screen has them as soldiers and plays the horn, the cry and the dust.

  **How the classes look** to the others (and to you in spectate): each a silhouette of its own, with the house's colour on each.
  The Knight wears full plate (layered pauldrons, couters, cuisses, greaves, sabatons) under the house's surcoat, with a great helm and
  the kite shield; the Berserker is bare-chested under a ruff of pelt, crossed straps and a studded leather kilt, with a horned cap, a
  wild mane and a plaited beard, and a great war axe (a long ash haft bound in leather for both hands, iron langets riveted down from a
  broad bearded head of dark iron with a bright honed edge); the Ranger a hood and short mantle of the house's colour over a laced jerkin and green sleeves, the
  quiver and the longbow slung on her back while the sword is out; the Mage a long blue robe and cowl edged in gold, the house's stole
  and cloak, a long beard; the Cleric mail and the house's tabard over cream robes, a cream stole and a golden sun; the Cavalier a
  brigandine of the house's cloth riveted in brass, a crested sallet and a long cloak. Faces, hair and beards are sculpted, and every
  piece is weathered: worn steel, oiled leather, faded cloth and mud that climbs from the boots (`src/shapes.js`, `src/heads.js`).

  **Switching class**: open the shop (**B**) and choose the **Class** tab. A class can only be taken up **at your own
  castle**: inside its walls or within 14 m of them (the card says "Only at your own castle" anywhere else, in the
  field or at another house's castle). A hero waiting to respawn may choose from wherever they lie, since they
  rise at their own keep. Health keeps its proportion (a hero at half health stays at half health), buffs end, and the
  new abilities are ready after 6 seconds. After the first wave you also can't switch in the middle of a fight (within 4 s
  of being hit) or again within 15 s. A hero who has died comes back as the new class. Online, the host checks the
  position too, and everyone sees the new class on your name tag.

  **Talents**: every level after the first gives one talent point, and the shop's **Talents** tab (**B**, or **N** for
  short) spends it on your own class's tree: seven talents in four tiers, a branch for each ability, and a capstone.
  A talent needs the level shown beside its row (level 2 for the first tier, 5 for the capstone) and the talent above
  it, so the four points of a level 5 hero never buy a whole tree. Some talents are plain numbers (health, armour,
  speed, draw time); most change an ability: the Knight's Shield Throw stuns longer and bounces once more (Ricochet), his Challenge lasts longer and fills Wrath faster (Hold the Line), the Cavalier's Sweeping Strike reaches further and his charge goes faster (Wide Sweep, Thundering Hooves), the Berserker's Execute finishes
  foes below 32% (Headsman), his Rage fills faster and lasts longer (Seething Blood), his Whirlwind costs less and reaches further
  (Dervish), and his Leap slams wider and harder (Earthshaker, Death from Above), the Ranger's headshots and Piercing Shots
  hit harder, her Explosive Arrow bursts wider and burns longer (Wildfire) and her hawk marks wider and longer and strikes harder
  (Keen Eyes, Raking Talons); her capstone, **Sniper Shot**, is a third shot on the right mouse button: with it ready, holding the
  right button with the bow out raises the bow to your eye (an 8 degree view behind a spyglass ring; the aim sways and settles in
  0.8 s), and a click looses one heavy arrow that flies flat at 150 m/s out to 120 m: 3.4 full arrows of damage (a headshot
  multiplies it), on through the first body into one more (70%); 12 s to recharge, and while it does the right button is the plain
  zoom. Let go of the button and the bow comes down, nothing spent. The Mage's fireballs burn and fork, the Cleric's Smite chains on
  to more foes, the Cavalier's Momentum builds faster and climbs higher (Born to the Saddle) and every foe his sweep cuts takes time off his Lance Charge (Rider's Rhythm). A gold hint, "Talent point available", pulses on the HUD while you have a point
  to spend, and the icons of what you have learnt sit beside Q and R. **Respec** gives every point back, free, at your
  own castle. Talents stay through death; a new class starts a new tree. Online the host checks every request (class,
  level, parent, free point, castle) and says why it refused one. Every number is in the table at the top of
  `src/talents.js`.

  The two ability tiles and any effects running on you sit above your health bar.
- **Hero levels**: your hero earns **experience** and rises from level 1 to **level 5**. The host pays it out for
  what the hero, or the army fighting beside them, brings down:

  | For | Experience |
  | --- | --- |
  | A swordsman, spearman or archer / a longbowman | 8 / 14 |
  | A knight or cavalryman / a lancer | 18 / 26 |
  | A giant / a rival lord's hero / a rival player's hero | 150 / 70 / 80 |
  | A ram / a catapult | 30 / 40 |
  | Veterans (per rank above the first) / rival heroes (per level above the first) | +12% / +15% |
  | A kill by one of your allies within 28 m of you | 40% of the above |
  | Every wave you live through | 10 |
  | Breaking an enemy gate / opening a breach / breaking a keep | 40 / 15 / 250 |
  | Taking the hill (King of the Hill) while standing on it | 25 |
  | A Healing Light that really mends others / the Cavalier's Call the Charge | 5% of the health restored (at most 40) / 3 for each ally its cry reaches (at most 24) |

  It takes 120, 320, 640 and 1100 experience in all to reach levels 2 to 5. **Every level** adds health (+7% of the
  class's), armour, a little speed, faster healing out of combat, abilities that recharge sooner and more damage with
  the sword, the bow and spells, mends 30% of your health and gives you a **talent point** (see **Talents**, above). The damage is sized so that **at level 5 a hero's
  best weapon hits a little harder than the best veteran soldier** (a rank-5 Lancer hits for 42): a Knight's sword
  goes from 34 to about 46, a Berserker's from 44 to 50 and a Ranger's arrow from 45 to about 50 (the classes that already
  hit hard grow less in damage), while the casters' spells grow by a third. Your level stays through death and when
  you change class, and begins again in a new match. The bar under your health shows the way to the next level
  (purple, gold at level 5), `+XP` floats up under the crosshair, a banner and a flare mark each level-up, and your
  level shows on your name tag and the scoreboard. All the numbers are in `src/heroes.js`.
- **Siege crews**: every ram and catapult is worked by two engineers. They are real soldiers: they push the engine to
  its target, and enemies (and your own arrows) can cut them down one at a time. A short-handed engine is slower, and
  when both have fallen it stands **abandoned**, drawn as an empty box on the minimap. **Anyone can take over an
  abandoned engine**:
  - Marching soldiers of any house (wave troops, an army you told to charge or assault, the rival lords' men) walk
    over and take the empty seats. An engine nobody works for goes to whoever takes it, and rolls on that house's
    target. A friendly soldier can also replace a fallen crewman on an engine that still has one.
  - **You** can climb aboard: press **E** beside an abandoned engine (or one of your own). **W/S** roll it, **A/D**
    turn it, the **left button** swings the ram or looses a boulder at the spot you are looking at (a catapult
    reaches 62 m), and **E** climbs out. While you steer, you are inside the engine and can't be hit; the engine
    takes the blows. Your allies in co-op can do the same.
  - Soldiers don't waste time smashing an empty engine, they take it. An abandoned engine nobody takes falls apart
    after 90 seconds and doesn't count toward your engine limit.
- **Formations**: press **F** to cycle Line, Shield Wall and Loose. They shape how your troops follow and hold:
  infantry in front, archers behind, cavalry at the back. In a held **Shield Wall**, shielded infantry lock
  shields, block most blows and arrows, and keep their line instead of chasing.
- **Veterans**: soldiers earn experience from damage, kills and surviving waves, ranking up to ★★★★★ with
  more health, damage and armour. From rank 3 they wear a plume, which turns gold at rank 5. Rank ★★★★
  soldiers can be **promoted** in the shop (Army tab): Swordsman or Spearman to Knight, Archer to Longbowman,
  Cavalry to Lancer. They keep their rank.
- **Giants**: once you've saved 1,600 gold, your castle can **summon a giant** (shop, Siege tab). The
  6-metre giant, a hunched two-headed ettin in a fur kilt with a stone hammer (its house shows in the sash, the banner on
  its kilt and the rag on the hammer), marches on your target castle, smashing gates and keeps. Its hammer flattens and staggers
  everyone around the blow, and the ground shakes as it walks. It moves like the weight it is: long planted strides that land
  hard, a blow wound up over its heads and slammed into the ground, heads that look about, a stagger when struck and a fall that
  shakes the ground. You can have one at a time. Rich AI lords summon giants too.
- **Commanding your army**: while your army has soldiers, the orders bar at the bottom of the screen shows your orders and their keys.
  **5**, **6** and **7** (a key in each enemy house's colour on the bar, and a button each in the Orders menu) send the army, or the
  chosen group, at that house: it marches on its castle and fights whoever stands in its way, but leaves a fight with another house.
  **Charge** sends the army at the nearest foe: within 160 m, or else the nearest one out in the open (not behind his walls: that is
  Assault); with nobody anywhere, the army forms up behind you. Following you, the army keeps its place behind you the way you walk,
  not the way you look: you can turn and look round without your men running round you.
  Press **O** for the clickable **Orders** menu, which has orders, formations, army groups, the gate and an
  army count. Orders go to the soldiers in your **army** (see above); the garrison always defends the castle and
  the lane soldiers march on their own.
- **Gates are solid**: a closed gate stops everybody, your own side included. A castle's gate is the door of its
  marching troops: it swings open for the wave soldiers (and your lane), your army when you order it out, and your own
  soldiers coming home, and shuts behind them. It stays shut while enemies come at it (any enemy within 20 m, or within
  40 m and closing in: heroes, soldiers, riders, engines). Troops held back by enemies wait in the courtyard; after
  12 s, if there are enough of them and no enemy is within 9 m, the gate opens and they sally out to fight; an army you
  order to Charge or Assault goes out at once, however few, unless an enemy is within 9 m. The
  garrison never opens it (its swordsmen leave enemies outside the walls to the archers). You, the lord, have your own
  gate opened by walking up to it (within 6 m) unless an enemy is within 9 m, so you are never shut in or out (and
  nobody gets in behind you: see below). An open gate lets only its own side and allies through: an enemy never walks
  in, he has to break it, and a broken gate lets everyone through. A gate never shuts on its own man in the gateway
  unless an enemy is within 9 m. Your arrows pass an open gate, not a shut one. The numbers are `GATE` in `src/config.js`.
- **The gate lever**: stand at the lever just inside your gate and press **E** to bar the gate. A barred gate
  stays shut for everyone, your own troops included, until you unbar it. You can also do this from the Orders
  menu.
- **Rocks are solid** too: nobody walks through a boulder, and soldiers walk round rocks and trees. Only the
  knee-high ones are low enough to step onto.
- **Wall walk**: a 5 m wide walk (a wooden hoarding beside the stone wall top) runs all the way around the
  inside of the walls and over the gate. Stairs on both sides of the courtyard lead up to it.
- **Towers**: each corner tower is open to the wall walk. Walk into the tower at the corner of the walk, climb the
  two flights of stairs inside, and come out on the crenellated roof (13 m up): merlons stop enemy arrows and spells,
  your own fly through. The Tower Archers upgrade fills the roofs with archers, a ballista and braziers.
- **Battlements**: the wall tops have merlons with gaps between them, and your archers stand behind the gaps.
  Archers on your walls, your tower archers, and your own arrows and spells fly through the slots and over the
  stone. Enemy arrows and spells are stopped by the merlons, so only a head showing over the top can be hit. Whatever
  an arrow reaches is hit: a man on a tower roof, on a wall top or a merlon, in a crenel, or an archer of the towers.
  A wall that is badly damaged loses its merlons.
- **Gates** can be broken by anyone. **Walls** can only be breached with catapults. A catapult shells from about 52 m out, or from nearer
  where that would be off the land (the back walls of the castles on the Small map). When a keep falls its gate goes with it: the ruin stands open.
- **Death**: your hero respawns in the courtyard of your own keep, wherever you fell (in an enemy castle, at the
  wheel of an engine, on horseback). Each death makes the wait longer. Once your keep falls, you can no longer
  respawn (in co-op an ally can call you back: you rise in the ruins of your own keep).
- **Cavalry**: mounted troops ride through their targets, and their charges hit harder. Waves bring riders
  from about wave 7, and Elite Levies add them to every wave.
- **Your warhorse**: press **E** to mount or dismount. If you're far from your horse, or a wall or a shut gate stands between you
  (or you are up on the wall walk), E whistles it over: it comes round by the gate, the way the soldiers go.
  Shift gallops. Charging adds damage and tramples enemies on foot. The horse takes half the hits you'd take,
  and if it dies a Cavalier gets a fresh one the next time they respawn. Any other class can buy one in the shop
  (Class tab, 400 gold).
- **Music and sound**: the game makes its own medieval music as you play, with no audio files: a lute, a
  recorder, a drone, hand drums and a war horn in the old church modes. It is calm during preparation and
  builds into drums and a war horn when enemies are close, you are hurt, or an army is at your gate. Browsers
  only allow sound after a click or key press, so the music starts with your first one.
- **Big map**: press **M** for a large live map with the terrain, roads and forests, every castle with its towers, gate
  and name, every soldier and engine, your armies' marching lines and your own position. The battle goes on while it is
  up, and the mouse is free while you look at it so you can click it (markers, below). Press **M** again, press **Esc** or
  click outside the map to close it and take the mouse back (opening the game menu closes it too).
- **Game menu**: **Esc** opens the standard menu: **Resume**, **Options**, **Controls** and **Quit to Main
  Menu**. In single player the world freezes; online, the battle goes on while you are in the menu. Esc again
  resumes (it closes the shop, Options or Controls first). **Options** has master, music and sound-effects
  volume, mouse sensitivity, field of view, the **UI scale** (80-140 %), the **Alerts and sounds** and **Tips** switches
  (below) and graphics quality, all remembered in your browser. The main menu has the same Options and Controls.
- **Click to fight**: the browser hands the game the mouse only from a click. When it refuses (the start of a battle,
  Resume pressed too soon after Esc) or takes the mouse away without Esc (another window, alt-tab), the whole screen says
  **Click to fight** (spectating: Click to watch); one click anywhere and you are back. A single player's battle waits
  meanwhile; online it goes on. Esc still opens the game menu.

## Alerts and tips

The game tells you what needs you, even when you are looking somewhere else. All of it is worked out on your own screen
from what every player's screen already knows (castle parts, soldiers, engines, the hill, the wave clock and your own hero),
so it works the same in single player, as the host and as a guest.

- **Callouts** come down the left of the screen, each with an icon, a coloured edge (red danger, orange warning, green good
  news, gold information) and, when it happened somewhere, a pointer and the distance. "Your north gate is under attack!"
  (the gate, a wall or the keep losing health, named by the side of your castle it is on; once per part every 20 s),
  "Breach!" (a gate or wall falls), "Enemy army approaching from the north-east!" (five or more enemy soldiers or engines
  within 80 m of your castle, once, when they arrive, with the war horn), "Enemy battering ram spotted" (an enemy engine
  within 70 m), "Wave 4 marches in 10 s" with a tick for each of the last three seconds of the preparation and wave countdowns,
  "Low health" (under 30%, with a heartbeat that quickens; it mentions the potion, H, while you hold one), "Running low on
  arrows", "You have 400 gold to spend (B)" (250 or more unspent for 40 s while you are at your castle) and a faint tick
  when an ability with a long cooldown (14 s or more) is ready again. In King of the Hill the game's own messages about
  the hill (taken, lost, 60, 30 and 10 seconds to a win) get their sounds, and "The hill is contested!" a callout.
  North is up on the maps.
- **Kill streaks**: 3, 5 and 8 kills of your own within 12 seconds show "Killing spree", "Rampage" and "Unstoppable" with a brass fanfare.
- **Tips**: a slim hint line at the bottom of the screen (clear of the crosshair, the minimap and the health bars) shows
  one tip for nine seconds after about 25 calm seconds (nothing has hurt you for ten), and never more than one every 40
  seconds. There are about forty: controls, tricks for each of the six classes, climbing and ducking, the maps, orders and
  the Army tab, King of the Hill, upgrades and the shop, levels and talents, and (with a human ally in the game) pings. Tips about things you have already done are skipped, none comes
  round twice until every one that applies has been shown, and what you have seen is remembered in this browser. The
  respawn screen and the game-over screen show one too. The list is the `TIPS` array at the top of `src/alerts.js`. In Hero Game
  Mode (below) the gold, army, order, shop and castle-upgrade tips and the gold alert are left out, and hero tips (the way to
  win, the armies that come by themselves, talents, the fountain) come first.
- **While you look away**: when the tab is hidden or the window loses focus the game keeps a log. Something important (an
  attack, a breach, an army at the gate) flashes the browser tab's title ("⚔ (3) Castle under attack!") and sounds its
  alert, and when you come back a "While you were away" panel lists what happened for a few seconds: attacks, waves, kills,
  deaths, gold earned and any levels you reached. Browsers stop the render loop of a hidden tab, so an online game (host or guest) is stepped from a
  timer in 1/20 s slices meanwhile: a host who looks at another tab does not freeze the match for everybody. Single player
  simply waits for you.
- **Idle nudge**: after 25 seconds without touching anything while you are alive, "Still with us? Wave 4 marches in 0:21."
  and a soft chime, once per idle spell.
- **Options** has two switches: *Alerts and sounds* (callouts and their sounds, kill streaks, the nudge, the away panel and
  title flash) and *Tips* (the hint line and the tips on the respawn and game-over screens).

Code that wants to add an alert calls `game.alerts.raise(key, { text, icon, tone, sound, cooldown, away, pos })`: the same
`key` never fires twice within `cooldown` seconds, `tone` is `info`, `good`, `warn` or `danger`, `away` also puts it in the
away panel, `pos` adds the pointer. `game.alerts.tip(text)` shows a hint line, and `game.alerts.learn(flag)` tells the tips
that the player knows something now. The details are in the header of `src/alerts.js`, and the sounds (`alertLow`,
`alertDanger`, `tick`, `heartbeat`, `streak`, `chime`, ...) are in `src/alertsounds.js`.

## Big finishes

The end of a match is a short show, not a cut to a menu (`src/finale.js`). When the match is decided:

- **Slow motion.** In single player the world's step is really scaled: it eases down to about 0.3 in a sixth of a second, holds,
  and eases back to 1 over the last second, so soldiers, arrows and dust all slow together. Online nobody can slow the host's
  shared world, so only what you see and hear changes (the camera, the effects, the sound and the short wait).
- **The war horn** (`src/horn.js`, built from WebAudio nodes like everything else): a rising call and a long full chord over
  timpani for a victory, one low dark horn that sags at its end over a slowing heartbeat of drums for a defeat. The music is
  ducked under it and comes back, and the sounds of the world are dulled while time is slowed. (A shorter call sounds when the
  last rival keep falls but the match goes on, with a moment of slow motion in your own view; the horn that opens a battle and
  every tenth wave has the same brass voice now.)
- **The keep falls** (`src/castlecollapse.js`). The keep and the four corner towers are drawn again from the same shapes cut
  into blocks about 3 m across and roof patches; each block has a plan worked out once (the structure shakes and leans, the
  stone lets go from the top downwards, tumbles, lands in a ring of rubble and hops once), and a frame only evaluates the plan
  at the time `t`, so it is identical on every screen, takes a millisecond or two a frame while it plays, nothing afterwards,
  and uses three meshes in place of the keep's own. Dust clouds, fire bursts, a shock ring, a rumble and the camera shake come
  with it. A stump (with one tooth of wall left standing) and its rubble burn for the rest of the match, the same state a
  castle is redrawn in after a change of graphics quality.
- **The camera** frames the keep that decided it (the last rival keep for a victory, your own for a defeat) from the side you
  were on: high and wide at first, then pushing in over the wall and sweeping a little, under a letterbox (if you stand in sight of
  the keep, the first third of a second is your own view in slow motion before the cut); after the show it goes on drifting round
  the ruin behind the end screen. With no keep to look at (King of the Hill, a keep that fell long ago) the same slow motion, horn and
  banner play in your own view, shorter.
- **The banner** closes the show: Victory or Defeat and the best moment of the match, and the same line is the end screen's
  first section ("Moment of the battle").
- **Skip**: any key or click (after half a second, so that the blow that ended it does not skip it), or Esc, goes straight to
  the end screen. The end screen is built the moment the match is decided and waits see-through behind the show, so nothing
  that reads it is late. A concede, a lost connection and the practice yard have no show. Hero Game Mode has it when a keep
  decided the battle; a win on kills or on the clock gets the horn and the highlight line and the end screen at once.
  **Options → Big finishes** switches it all off.

The highlight line (`src/highlights.js`) is worked out from the match log (`src/matchlog.js`): gates, wall segments and keeps
remember who hurt them (a Fireball, a sword, a Smite, a catapult, a ram, the army), and the hero who did a fifth of the damage
or more is named before the army that did the rest. Lords slain, several foes to one sweep of an ability, the first blood and an
engine burned are recorded too, and a gate that held through the whole match is told when nothing better is. Each moment is
scored (a keep falling > a lord slain > a gate > a sweep ...; more when you did it, most when a named ability did) and the best
is put in words from your side: "Your Fireball broke the north gate at 8:42", "House Varr's army brought down your keep at
14:48". In an online game the host sends the notable moments with the end of the match, and every screen tells them for its own
player. Code that wants a moment in the line records a `matchlog` event of one of the types in the header of
`src/highlights.js`; code that hurts a gate, wall or keep passes the ability's name as the third argument of `takeDamage`.

## Battle Decrees and comebacks

**Battle Decrees.** When a battle ends, the game rolls one or two *decrees* for the next one: random rule changes such as
"Giants cost half" or "Double waves: every house sends twice the soldiers". The end screen shows them under **Next battle**,
each with its effect in a line, and two buttons: **Reroll** (key **R**; as often as you like, it is a hook and not a currency) and
**Classic battle** (play the next one without decrees). The main menu has the same row, and Play Again, Single Player and
hosting all start with what you saw. At the start of the battle a banner names the decrees, a line under the wave timer keeps
them in view, and the Esc menu lists them with their effects. The first battle you ever play is classic, and
**Options -> Battle Decrees** switches the whole thing off (no roll, classic battles) and back on. Decrees rule every house,
the AI lords included. Hero Game Mode and the practice courtyard have none.

| Decree | What it does |
| --- | --- |
| Giants' Bargain | Giants cost half |
| The Great Muster | Double waves: every house sends twice the soldiers (and has room for them) |
| Gold Rain | Income +50% (the trickle and every wave's wage) |
| Hard Winter | Soldiers cost 25% more and the waves come 25% less often |
| Swift March | Soldiers march 20% faster |
| Blood Price | Every kill pays double |
| Siege Season | Battering rams and catapults cost half |
| Iron Discipline | Barracks, Drill Sergeants and Elite Levies cost half |
| Smiths' Holiday | Swords, shields, bows, horses, potions and arrows cost half |
| War Chest | Start with 600 more gold, but earn 20% less |
| Cavalry Fever | Cavalry and Lancers cost 40% less |
| Heroes' Return | Heroes and lords rise in half the time; heroes walk 10% faster |
| Lean Times | Income -30%, but every kill pays 50% more |
| Long Siege | Waves come 40% less often and are 60% bigger |
| Eager Armies | Waves come 30% faster |
| Mercenary Fair | Soldiers cost 30% less, but kills pay 40% less |
| Masons' Holiday | Gate, wall, keep and tower works cost half |
| Archery Contest | Archers cost half |

The wave wage comes with each wave, so a decree that changes the pace changes the wages with it. Two decrees rolled together never push the same rule (a pace decree with a gold decree, never two of a kind), and a roll never
repeats the decrees of the battle just played. In the shop a price that a decree changed shows the usual price struck out beside
the new one. Online the host rolls and rerolls; the decrees travel to the guests in the start message (`options.decrees`), the
guests set the same rule modifiers and see the same prices, banner and line, and their end screen shows the host's roll read-only.

**How it is built.** `src/decrees.js` holds the catalogue (`DECREES`: id, name, icon, one-line text and the rule modifiers each
sets), the roll, the end-screen section (order 50) and the menu row; `Game.start` puts the decrees of `options.decrees` in force
as `mods` sources (`decree:<id>`, see `src/mods.js` for the keys and where each is read: wave size and gap, income, bounty, march
and hero speed, respawn time, starting gold, and the shop prices in `src/economy.js`). A new decree is one more entry.

**Comeback mechanics** (`src/comeback.js`, numbers in `COMEBACK` in `src/config.js`). Losing should be a fight, not a slow defeat.
All three rules are decided by the host and apply to the AI lords exactly as to people.
- **Underdog's wage.** From wave 3 on, every second the game weighs each house: the health of its keep, gate and walls, what its
  soldiers and engines are worth (their price, by health) and half its purse (up to 3,000 coins: a hoard is not strength). A house far behind the average of its enemies
  (below 60%, until it climbs above 80%) is paid a bonus wage, 30% to 80% of what it already earns without fighting (the more it
  is behind the more it gets, about 60 to 200 gold a minute by mid-game), paid out in a lump every ten seconds. The HUD shows
  "Underdog's wage +N gold/min" beside the gold, and a toast explains it the first time.
- **Cheaper gate.** Rebuilding a gate that has fallen costs 750 instead of 1500 (stacking with decrees). The shop's Repair Gate
  card says so and shows both prices.
- **Last Stand** (**L**, or the glowing button above the minimap). Once a match, when your keep is below 25% of its health: your
  hero is healed and refreshed (and rises at once at the keep if it had fallen), and for 20 seconds your soldiers and your hero hit 30%
  harder and move 25% faster (the hero also takes 40% less damage for 10 s), and six militia rise in the courtyard. A war horn,
  golden rings and a flash across the screen mark it, a banner says so. The AI lords call theirs the moment their keep drops that low.
  Online a guest's L is sent to the host. There is none in Hero Game Mode (no gold, and a fallen keep ends the mode).

The log (`matchlog`, see its header) records `decrees` and `comeback` events (`underdog`, `gate`, `last_stand`, `stand_held`),
and the end screen adds a "Comeback" ribbon when they did something for your house. Online, the host tells each guest its house's
part with the end message (`packComeback` / `absorbComeback`), so a guest's ribbon matches what happened to it.

## Rival lords

Every battle the three rival houses are led by **named lords with a style of their own** instead of three copies of the same AI: "Lord Varric
the Reckless" does not play like "Lady Morwen the Patient", so each match asks for a new plan. The lords are drawn at random when a match starts
(never two alike, and no house gets the lord it had last time); the house keeps its castle and its name (House Varr is castle 2 whoever leads it).

| Lord | Style | How to meet him |
| --- | --- | --- |
| **the Reckless** (Rusher) | Strikes at about 2:30 with swords and riders, guards the castle thinly and mends it late. | Hold the gate through the first push, then hit back at the thin walls. |
| **the Patient** (Turtler) | Raises walls, gate and towers first (its masons work cheap), calls the army home when a host stands at the gate, marches after about 8:30 with a big army. | Do not feed an army to the walls: break the others first, or bring engines. |
| **the Breaker** (Siege-lover) | Buys rams and catapults from about 2:30 on (its engineers work cheap), keeps spearmen with them and does not march without an engine. | Kill the engines before they reach the gate (riders and archers do it best). |
| **the Swift** (Raider) | Fast riders raid the field again and again, never for long, and leave the waves on their lanes. | Archers on the wall and riders of your own: raiders flee a fight they cannot win. |
| **the Gilded** (Merchant) | Invests before it fights: Elite Levies, Drill Sergeants, a bigger barracks and thick walls first; marches after about 8 minutes, with waves that are better trained than yours. | Hit early, before the levies pay off. |
| **the Vengeful** (Zealot) | Every wave, engine, giant and push marches on the human houses and nobody else. | Stand your gate: the other houses are left in peace. |
| **the Ironclad** (Warlord) | Few soldiers but knights and veterans, promoted early, the lord at their head. | Archers and engines hurt plate best; stay out of the open. |
| **the Giantsworn** (Giant-caller) | Saves every coin for a giant (its retinue pays two fifths), keeps a thin guard and calls the next one when the last has fallen: one every few minutes. | Kill the giant (600 gold) or hit the thin guard while the next one is paid for. |
| **the Cunning** (Opportunist) | Drills its men and waits until a castle is broken (a gate down, a keep burning), then pounces on the wreck. | Do not leave your gate broken or your keep burning. |

Each lord has six names (three Lords, three Ladies) to go with the epithet. They are shown wherever a lord is named: a **card at the start of the
match** with each rival and how he plays, a small tag next to every house in the top-left list ("House Elden  Patient"), the **Rival lords** list in the
game menu (Esc) with a plan against each, the scoreboard (**Tab**), the big map (**M**) under each castle, the announcements ("Lord Varric the Reckless
charges out against House Elden!", "Lord Brokk the Breaker sends a battering ram against ..."), the kill feed, and the online lobby's AI slots. The end screen
has a **Rivals next battle** row (with *Draw other lords*) and says how the rivals fared this time; **Play Again** starts with exactly the lords it showed.

**Options -> Named rival lords** (On by default, remembered in this browser) switches them off: every house then has the plain old lord ("Lord Varr", "Lady
Elden", "Lord Sol") whose numbers are the ones the AI always had. The difficulty stays the strength scale (Easy, Normal, Hard make every lord slower or
quicker to attack, in the same way); the lords differ in style, not in cheating (the Patient's masons, the Breaker's engineers and the Giantsworn's retinue
each pay a share of what their plan buys, which is what keeps those plans a match for the others). Bot-versus-bot matches were used to tune them so that no lord
is far ahead of or behind the rest. Online, the host draws the lords and sends the ids in the start message
(`options.rivals`), the guests only show them; a player who leaves is replaced by the plain lord. Hero Game Mode and the practice courtyard have no rival
lords.

**Lords fight as heroes.** Every lord the computer plays (a rival lord, a plain lord, the lord who takes over a house whose player left, and War Mode's
AI generals) is a hero of a class: he wears its look under a lord's long cape and uses its **Q** and **R** as a hero bot does (`src/lordkit.js`). The
Reckless and the Giantsworn are Berserkers (Whirlwind held in a crowd while his Rage lasts, Execute on a man low enough to die of it
and again at once after a kill, Leap into a knot of foes or at a rival hero, Unstoppable in a crowd or at a rival hero), the Patient and the Ironclad Knights
(Shield Throw at a hero or a knot of foes up to 40 m off, Challenge into a crowd or when pressed, the shockwave when their Wrath is full: a lord's shield turning a blow aside fills it), the Breaker a Mage (Fireball, also at a gate he is breaking; Frost
Ward when foes close in), the Gilded and the Vengeful Clerics (Smite; Healing Light for himself and his hurt men), the Swift and the Cunning Rangers (she
fights with the bow from 34 m, never from a wall post; Hunting Hawk on a hero or a knot of five, Explosive Arrow at a hero, an engine or a knot, Rain
of Fire on a crowd, and with the capstone the Sniper Shot at a far hero, giant or siege crew). The plain lords:
Aldmoor a Knight, Varr a Berserker, Elden a Cleric, Sol a Mage; a War Mode general draws a class. No lord is a Cavalier (a lord has no horse). The
abilities are the heroes' own: the same runs and leaps (never through a wall, never onto enemy battlements) and the same effects on every screen. A
lord's health and blows are what they always were. A lord who defends his castle or holds a place only runs or leaps at foes near it. He rises a level
every five waves (5 at most; a War Mode general is level 1, 2 or 3 by the difficulty) and learns a hero bot's talents. On Easy a lord looks for an
opening less often, waits a moment once an ability is ready and aims worse; on Hard he uses them as soon as they are worth it.
A lord is a commander, not a raid boss (`BITE` in `src/lordkit.js`): his abilities do less to soldiers than a hero's (Easy / Normal / Hard: 30 / 40 /
70 %; a hero, yours or a rival's, takes them in full), heal less of his own wounds (25 / 35 / 70 %; his men are healed in full), and come round more
slowly than a hero's (1.6x / 1.4x / 1x the cooldown), slower again (1.6x / 1.5x / 1.2x) while no foe is within 50 m of his castle. A lord who rises
again has them half a cooldown to a whole one later. A Fireball or a Smite wants two foes in its blast (Easy three) or a hero. A War Mode general's
hero is held to the same, so he leads his army but does not sweep yours away alone.

For modders: a personality is a table of parameters in `src/rivals.js` (the key list is in its header; `CLASSIC` is the old lord), played by `LordAI` in
`src/ai.js`; `options.rivals[team]` is `''`/`'classic'` for the old lord or an id like `rusher` or `rusher3` (the digit picks the name). A lord's waves follow
his style too (`Game.waveList`). `src/rivalsui.js` is everything the player sees. The match log records `rival`, `push` and `rivalFell` events.

## Spectating

Nobody stares at a death screen. Whenever you are out of the fight (dead and waiting to rise, your house destroyed, or in War Mode your
hero fallen while your army fights on) the camera is yours to watch the battle with, and it hands itself back the moment your hero rises.
The end of the match brings the end screen as ever.

- **Follow** (the start): behind a living hero or lord, with their name, house and health in a small bar at the bottom left.
  **Left / right click** (or **Q / E**) steps to the previous / next one; the mouse turns round them, the wheel moves in and out. When the one
  you follow falls, the camera stays on them a moment and then moves on.
- **Free camera** (**Space**, again to go back): fly with **WASD** and the mouse, **Shift** for speed. It stays inside the map and above the
  ground.
- **Overview** (**C**): high above the battlefield, turning slowly; **WASD** moves it, the mouse turns it, the wheel goes up and down.
  (**1 / 2 / 3** pick the three cameras too.)

While spectating the HUD is the bar (who you watch, the camera, its keys), the minimap (its arrow is the camera), the houses or the hero
scores or War Mode's standings, **Tab** for the scoreboard, the kill feed, the banners and the toasts; the hero's own panel, the abilities
and the crosshair go. A lord who is out still has the shop, the map and the orders.

**Spectate a whole battle.** **Spectate** in the quiet row of the main menu starts the battle the setup describes with nobody of yours in
it: every house an AI lord (castles set to empty stay empty), War Mode's armies all AI generals', Hero Mode's seats all bots. The first
preparation is short (10 seconds, War Mode's build 6: the AI has its armies at once). Nothing is earned (no Renown, no records, and no
War Mode army is remembered for Repeat last army); the end screen names the winner and offers **Watch Again**.

**Online: the spectator seat.** In the room's lobby, under the castles (or the hero seats), a **Watching** line lists who watches; **Watch
instead** takes you off your place (it takes no castle or hero seat), **Play instead** (or **Take** on a free place) brings you back. The host
can watch too: it then runs the battle without a hero of its own. Somebody who joins when every free place is closed now joins as a
watcher instead of being turned away. A watcher gets the host's snapshots and news (toasts, banners, the kill feed) like a guest and uses
the same cameras; it sends nothing (the host only listens to the people behind the heroes, and the watcher's page never sends a game
action). The room stays at **4 people in all, watchers included**: every transport already caps a room at the host and three guests
(`server.js` MAX_PLAYERS, `peernet.js` and `roomnet.js` MAX_CLIENTS), and the host sends each guest its own snapshot, so a fifth person
would add a whole snapshot stream to a host that is already the busiest page (and the claude.ai room's outbox is small).

The cameras, the bar and its CSS are `src/spectate.js`; a spectator is `game.spectator` (it is not one of `game.humans`, never spawns, and
the texts it is shown read as for nobody's house: `Game.viewers` / `viewTeam`); the host's watchers are `game.watchers`.

## Castles, seats and colours

**Castles (the lobby).** The room's list (right under the invite link, with *Your colour* at the top of the other column, so both
stay on screen on a short window) has a line per castle (1 to 4). A free castle is **open**: anybody may press **Take**
to move there, and when nobody does an AI lord holds it. Each line tags a free castle *open seat* or *closed*. The host can close a free castle with the **Seat:** button on its line, which
cycles **Open → AI → Empty**: *AI* keeps people out and gives it to an AI lord, *Empty* leaves the castle standing with nobody
in it (no lord, no soldiers, no waves; nobody marches on it; it counts as out of the war from the start). A war needs two
houses, and co-op needs an enemy: the host's **Start the Battle** stays off and says why until it has them. Somebody who joins
gets the first open castle; when the host has closed every free one, they join as a watcher (**Spectating**, above). A guest's
Take goes to the host, who checks it (the castle must be open and free); the host's lobby message carries the castles' states.

**One player** picks the same on the main menu: the **Castle** row (which of the four you play) and the **Others** row (each
of the other castles holds an AI lord or stands empty; the last AI lord stays). All of it is remembered in the browser.

**Colours.** Everybody picks a colour from eight (Blue, Red, Green, Gold, Purple, Orange, Teal, Rose) under the class in the
lobby, or in the **Colour** row of the menu; it is remembered in the browser. No two people fly the same one (the host keeps
the first who asked; a taken swatch is greyed); the AI houses keep their usual colour when it is free and otherwise take one
nobody flies. The colour is the house's everywhere: banners, the soldiers' tabards and the heroes' cloth, the engines, the
shield in first person, the minimap, the castle and hero lists, the kill feed, the hill and the end screen. The start message
carries the four colours, so every page builds the same; a world is built in its colours (`teams.js` `setPalette` changes the
shared `TEAM_COLORS` / `TEAM_CSS` and repaints the shared banner and cloth materials before the world is built, and the world's
key carries the colours, so a match in other colours builds its world again).

The rules of who may sit where are `src/seats.js` (pure functions, with unit tests in `test/seats.test.cjs`), the drawing is
`src/lobbyui.js`, the colours are `src/teams.js`, and the host's decisions are in `src/main.js`.

## Army races

Each house's army can be one of five **races**: **Human** (the look the game always had), **Elves**, **Dwarves**, **Orcs** or
**Undead**. A race changes the look and the **size** of its soldiers, nothing else: every soldier keeps the same health,
damage, speed, reach, collision radius and timing whatever its race.

**Sizes.** Each race stands at its own height, and what can be hit is what you see (`src/races.js` RACE_HEIGHT, drawn by
`src/raceshapes.js` RACE_LOOK): **Dwarves** 0.76 of a man (1.41 m against 1.85), broad and stocky (1.3 wide); **Elves** 1.1 (2.04 m),
slender; **Orcs** drawn 1.13 tall and bulky (1.2 wide) but hunched, the head carried low and forward, so they stand 1.08 (2.0 m);
**Undead** a man's height, gaunt. The height the game measures follows it: an arrow over a dwarf's head misses, an arrow at an elf's
drawn head is a headshot (the top 17%, as for every body), and archers aim at the drawn chest. Riders sit on their race's mount (an
elf's finer, taller horse, a dwarf's stout pony, an orc's heavier beast: the horse's build only) and stand that much lower or higher;
tower archers and siege crews take their race's height too. Walls, roofs and gates still test a soldier as a man-sized body, so every
race goes where it always went. The men are 1: a battle of men plays exactly as before (the same seed, the same battle); a battle with
other races differs where an arrow now hits or misses a taller or shorter soldier.

- **Elves**: tall and slender, long faces with pointed ears and flowing hair; fine curved silver plate with gold leaf work, tall
  crested helms, long green cloaks, leaf-bladed swords and spears, almond shields and long recurved bows; white and grey horses.
- **Dwarves**: short and broad, with great braided beards; heavy banded plate and riveted mail in iron and bronze, round helms
  with spectacle guards and face plates, axes where the men carry swords, heavy round and oblong shields, short thick bows.
- **Orcs**: big and hunched, heavy-jawed and tusked, green skin; crude black iron lashed on with leather, spikes, bone and fur,
  cleavers, barbed spears and plank shields, a ragged hanging of the house's colour.
- **Undead**: skeletons with a cold light in the eye sockets, ribs showing through rotted mail and grave rags, rusted and
  green-tarnished ancient helms and arms, tattered cloth.

The house's colour stays on every race (tabards, shields, cloaks, pennons, plumes, barding), so friend and foe read at a glance.

**Picking.** On the main menu, **Your army** picks your house's race; **Other armies** (under *More options*) makes the other
houses each a random race (rolled for every battle), the same as yours, or human. Both are remembered in the browser. Online,
each player picks their own army in the lobby (*Your army*, under *Your colour*; the castle list shows each player's race); the
host sends every house's race with the match start and every page builds the same looks. In Hero Mode a side's armies take
the race of its first player. War Mode, King of the Hill, Hero Mode, spectating and the practice courtyard (its *Race* row in
the soldiers section, so races can stand side by side) all use them; `?races=elf,dwarf,orc,undead` in the address sets all four
for a single-player battle. The six heroes, the AI lords (who are drawn as heroes), the giants and the raiders stay as they are.

**How.** `src/races.js` holds the choice (pure: the menu, the lobby and the match start share it; the look is never rolled with
`Math.random`, which the battle's rules draw from). `src/raceshapes.js` holds each race's build (drawn proportions on the same
rig and poses: the dwarf 0.88 tall and 1.2 wide with his head set high, so the upper half of it is still in the headshot zone of
the man-sized body the game measures), skin, hair, faces (four more cells of the face atlas) and its own heads, trunks, weapons,
shields, bows and cloaks, built only when a race is first worn. Parts a race has none of (the thighs, forearms and the foot
near by) are the men's, their bare metal and leather tinted in the shader for the race (silver, bronze, rusty black iron,
verdigris): the race rides in the whole part of a per-instance number the shader already reads, so all races draw with the one
crowd material and program, and a battle draws only the batches of the races in it.

**Armour of each race.** Beyond the heads and trunks, every race has its own upper arms (with the pauldrons), lower legs (greaves
and boots) and hips, for mail, plate and cloth, and its own trained-soldier pauldron trim (`kit.arm`), so an army reads as a
different army by its outline and not only by its tint:
- **Elves**: flowing scale under rings of leaf-shaped lames, pauldrons swept up over the shoulder in a gilt-crested curve, slim
  greaves drawn to a leaf over the knee with a gilt line down the shin, long soft boots, a surcoat split to below the knee.
- **Dwarves**: massive pauldrons of banded iron (bronze at every lame, a comb along the top, rivets), the rerebrace in bronze-
  edged bands, a chain skirt to the knee with a great bronze belt plate, heavy wide boots with folded cuffs and bronze bands,
  banded greaves under a round knee cop.
- **Orcs**: bare green arms daubed with war paint, crude faceted pauldrons with a jagged edge and spikes, tusks and bone hung on
  thongs, scavenged plates strapped askew over the shins with a spiked knee, a loincloth of the house's rag torn in points with
  odd iron plates swinging at the hips.
- **Undead**: bare bone (the arm's and shin's bones, the pelvis) under rotted sleeves and corroded plate grown through with a ridge
  of vertebrae and horns of bone, a cold light set in each pauldron, half-greaves eaten through, a shroud in strips at the hips.
The far bake of each kind takes the race's parts too. Each race's part is one more batch only while that race is in view (a
4-race battle draws a handful more instanced batches; the counts are in the round's report).

## Hero Game Mode

Two sides of **2, 3 or 4 heroes** (2 v 2, 3 v 3, 4 v 4: the **Teams** row; 3 v 3 at first), fought out of **one castle
each**: castle 1 against castle 2, each side named after its colour. Alone, you play one hero (the **Side** row picks the castle)
and the others are bots (`src/herobot.js`), each a full hero with a class, levels, talents and abilities. The other two castles
of the map stand empty: no lords, no soldiers, no waves.

**Online.** Pick *Hero Mode* in the lobby: the room shows two columns of seats (one line each) and the host chooses how to
win and the team size. People take free seats (**Take**), the host moves a guest to the other side (**Switch side**) and can
close a free seat (**Bot**: a hero bot always, **Empty**: nobody, so the sides can be uneven); every other seat gets a hero bot.
Up to 4 people (the room's limit, below), so 4 v 4 is up to four people and four bots. A side flies the colour of its first
person (by seat). The host runs the rules and the bots; a guest's `HeroMode` is a mirror filled from the snapshots: every hero
of the match travels with its seat, hero kills, deaths, bot flag and respawn timer (five numbers at the end of the hero entry,
left off in a war), plus one score line (kills and deaths of both sides, the clock). A guest who leaves is replaced by a hero bot
where they stand. The end screen, Rematch (back to the lobby, still Hero Mode: change the size there) and Leave work as in a war.

Everything but your hero is taken away. There is no gold, no shop, no castle upgrades, no army and no orders, and you
cannot change class. You move, strike, guard, shoot, use **Q** and **R**, drink, ride, climb, duck, look at the map, ping
and spend your **talents**. The armies march by themselves: both castles send a wave every 30 seconds (after a short
preparation), each round tougher than the last (tougher soldiers, elite levies and training tiers, then rams and
catapults), the same for both sides, so a match always ends. A hero who falls rises again at their own keep after 8 seconds
(3 more for every earlier death, 24 at most), is untouchable for 2 seconds, and mends quickly near the keep (the fountain: 8% of
their health a second within 16 metres, which also refills stamina, arrows and a spent healing draught); experience comes
1.5 times as fast as in the war modes, because the match is short. The numbers are the `HERO` table in `src/herogame.js`.

**The rounds.** The first army marches after 30 seconds, then one every 30 seconds from each keep. Soldiers get 6% tougher with
every round and hit gates, walls and keeps 6% harder; Drill Sergeants' training arrives from round 5 (a step every 5 rounds), a
barracks upgrade from round 6 (a bigger army, one more soldier per wave) and an elite in every wave from round 8 (a knight, then
a rider, then a lancer); rams and catapults roll out as in the war modes. Both houses get the same, so by round 20 (ten minutes)
a soldier has about 3.4 times the health and damage of a round-one soldier and a wave is five times as big.

**The bot heroes** (`src/herobot.js`) play like a careful human: they walk the road behind their own soldiers and never run ahead
alone, melee classes close in, the Ranger and the casters keep their distance, the Cavalier rides through its target and wheels round for another pass (never standing still beside it: his Momentum), sweeps when two foes or a rival hero are about to go past, Lance Charges at a knot of foes and Calls the Charge on a knot of seven or more (five when his own men are in the thick of it), a wounded
rival is picked first and the guard goes up against blows and arrows they can see coming. Q and R have rules per class (a Ranger
sends her hawk at a rival hero or a knot of foes first, so that what follows hurts more, then an Explosive Arrow at a hero, an engine
or a knot 8.5 m and more off (at a lone foe once Q has waited ready a few seconds), and with the capstone a Sniper Shot at a far
rival hero, giant or siege crew when nobody is
close; a Berserker Leaps into a rival hero or a knot of foes 9 to 45 m off, never into a wall, holds the Whirlwind in a knot of foes
or on a rival hero while his Rage lasts, and Executes a foe in reach who is low enough to die of it, chaining kills), they retreat
to the keep below 30% health, drink their draught, come back at 70 to 85%, hit the enemy gate and keep when no one is left to
fight (to a sword, foes in an enemy courtyard behind a gate that will not open for them, with no breach, are out of reach), and spend
their talents from a list for each class. Their stamina drains and returns as a person's does. Reaction time, aim and how often they decide scale with the difficulty; an Easy bot
also looks for a chance to use Q or R less often, waits a moment once one is ready, wants a bigger knot of foes and leads them less.
They do not climb, duck or drive engines.

**Three ways to win**, chosen in the menu: pick *Hero Mode* in the Mode row and a second row offers them (the last choice is
remembered in your browser):

- **Hero kills**: the first side to **25 hero kills** wins. A hero kill is a hero who falls to the other side, to a hero,
  a soldier, an engine, whatever hit last.
- **Castle**: destroy the enemy keep. Hero kills only count on the scoreboard.
- **Timed**: **20 minutes** of battle (the clock starts when the first army marches). The side with more hero kills wins,
  then the stronger keep; if those are level too, it is a draw.

In every way of winning, a keep that falls ends the match at once, and no match runs past **30 minutes** of battle (a warning
comes 5 minutes before): then it is decided as the timed mode is, on hero kills, then keeps.

**Controls.** **B** or **N** open the **Talents** panel and nothing else: the shop with only its Talents tab, no gold and no
other tabs. In single player the world waits while it is open, and closing it gives the mouse back as usual. **O**, **F1-F4**,
**X**, **V**, **T**, **Y**, **G**, **F** and the class switch do nothing (**Z**, the Ultimate, works as everywhere), and the key hints and the Controls sheet leave
them out and list the Hero Game Mode keys. **M** (the map), pings, **Tab** and **Esc** work as usual, and **Enter** is Ready:
the 30 seconds before the first round can be skipped like the war modes' minute. There is nothing to concede here (a keep that
falls ends the match) and the Short / Standard length does not apply.

**The HUD.** The orders bar, the army line, the gold box, the castle list and the hill box are gone. A panel at the top centre
shows the score (Blue's hero kills : Red's), the goal of the chosen mode, the battle clock (the time left in the timed mode), the
round with the seconds to the next army ("Prepare: 24 s" during the preparation), and both keeps and gates as slim bars. A roster
of the six heroes sits at the top left: class icon, name, level, kills/deaths and a health bar, or "respawn 7 s" while down, with
your own hero highlighted (on a narrow window or a large UI scale the roster and the key line move below the score panel). Your health, stamina, level and experience bar, abilities, potions and the talent-point hint stay.
**Tab** shows the score and a table of the six heroes (side, hero, class, level, kills, deaths, status). A callout says when a
hero falls ("Enemy hero slain: 12/25", "Your ally Mara was slain"), and the end screen gives the reason, the score and what each
of the six did (class, level, kills, deaths).

Code: the rules (`HeroMode`: the sides, respawns, fountain, kill count, the three wins and `escalate` for the rounds) are in
`src/herogame.js` and the bots in `src/herobot.js` (a bot is a remote `Player` with `isBot` and a `bot`, steered through the same
movement, swing, shot and ability paths as a person); `Game.start` switches the mode on when the setup has
`hero: { win: 'kills' | 'castle' | 'timed' }`, and `game.hero` is null in every other mode. The menu, HUD and
controls read `game.hero` (`index.html`, `src/ui.js`, `src/main.js`, `Game.handleInput`).

## Specialty Battles

The **Specialty Battles** card on the main menu (under the Battle setup) lists set pieces with a map and rules of their own.
A click starts one at once with the hero and the difficulty chosen on the menu; **Watch** watches AI lords play it. Quick Play
and Play Again repeat it like any other mode. Single player only (the tooltips say so; the lobby does not offer them).

**Stonecleft Hold** (1 vs 3). *Your fortress seals a mountain gorge. Three lords march on it together. Hold the wall.*
- **The map.** A range of mountains runs across the north of the field, its face a cliff far too steep to climb (for
  soldiers, heroes, horses and engines alike). One gorge is cut into it. Across the gorge runs one long curtain wall from
  cliff to cliff, with a wall walk, four stairs up to it, four towers and a single gate; behind it the yard on the gorge
  floor, and at the back the keep on a rock shelf with a ramp up to it. The three lords' castles stand out on the open field
  (left, centre, right), and their roads meet before the gorge's mouth.
- **The armies.** Your army is **Human** or **Elves** (the card's *Your army* row; a saved race the battle does not offer
  falls back to Human), the three lords are **Orcs**. Only the look, as everywhere (see **Army races**).
- **The rules.** Conquest underneath (waves every 30 seconds, gold, the shop, engines, tower archers, the hero classes). The
  three lords are allies: they never fight each other, and all their waves and pushes go for the hold. The hold is built
  stronger (walls x2.5, gate x3, keep x2.5), its tower archers start at level 2, its barracks holds 18, its purse is 1,200
  gold and six more men stand on its walls from the start.
- **Winning and losing.** Break all three of their keeps, or hold your keep until the clock runs out: 18 minutes on Easy,
  22 on Normal, 25 on Hard, counted from the first wave and shown in the top panel ("Hold for 18:20"). Your keep falling
  loses. The end screen says how long you held and how many keeps you broke; personal bests are kept apart from Conquest's.

Code: `src/specialty.js` (the list: name, blurb, map size, races; plain data), `src/specialui.js` (the menu card),
`src/stonecleft.js` (the map's shape as pure functions: the ground, the gorge, roads, where trees may stand),
`src/holdphysics.js` (its ground), `src/holdcastle.js` (the fortress, built from the castle's own pieces), `src/holdgame.js`
(the sides, the hold's advantages `HOLD_RULES`, the clock and the ends). Every other map is built exactly as before: the
world key carries the battle's id, so leaving it rebuilds the normal map.

## War Mode

Pick **War Mode** in the Mode row of the menu (or of the lobby). There are no castles, waves, upgrades or income. Every army
starts **on top of a hill of its own**: a broad, flat-topped ridge (about 26 m high on a medium map) with open slopes no
steeper than about 26 degrees, so infantry, riders and heroes all walk up and down them. The armies march down their hill and
meet in the low field between, and may push up the other side. Two armies get two hills face to face; three or four get one
hill each round the field; allies (Two against two, Co-op) get **neighbouring hills of their own**, close together with a
saddle between them, so no two armies (and no two heroes) ever start in the same place. Each hero is **there from the first
moment**, in his own eyes with his arms and weapon in hand: he stands a few metres in front of his army's front rank, facing the
enemy across the field, his army at his back (the army panel opens over this view; online every other player sees him standing
there). The panel's **Your hero** row lets you take up any of the six classes while the armies muster (a guest asks the host); once they
march, your hero keeps his class. Behind the hills the ground climbs into the chosen land's mountains and forest; the field and the hills
stay open. The hills come from the match's sides (one digit per side, the armies on it: `'22'`, `'1111'`, `'31'`), so they are
part of the world and of its key (`small+war22`, `src/warmap.js`; the same ground on every screen): a world laid out for other
sides (the menu's, the last match's for a Play Again or a rematch of another format, a guest's own menu) is always built again,
so no army is ever set on a hill another army holds. Every hero starts at least 100 m from the nearest enemy hero on a small
map (about 130 m in a duel; 145 m on medium, 200 m on large), every soldier of another side at least 85 m away (130 m on
medium). The air is clearer than in the war modes (`WAR.haze`):
the battle is watched across 150 to 300 m from a hilltop. The Armies row picks how they are set against each other:
**Free-for-all** (four armies), **Two against two** (Blue and Green against Red and Gold) or **One against one**.
Online, Co-op in the lobby puts the players on one side against the AI; houses nobody plays are led by AI generals. An AI general fights as a hero of a
class with its abilities (see **Rival lords**); a player who leaves during the battle is replaced where his hero stood by an AI general's hero, as
hurt as the hero was.

**The timer.** The two minutes are the **army-building phase** (`WAR.buildTime` in `src/config.js`): a countdown in the bar at
the top and in the army panel. When it runs out, or as soon as every player has pressed **Ready** (Enter), the battle begins
and is fought to the end: the **last army standing wins** (allies win together). Heroes fight in it and do not rise again
once they fall (the camera then circles the battle, and a lord whose army is gone may concede from the game menu). A fight
still going after six minutes is decided on the worth of what each side has left. Nobody can be hurt during the build.
A lord who has bought nobody when the battle begins (a new player who pressed Ready before finding the army panel) is not sent
alone against hundreds: his gold buys a balanced army as an AI general's would, and a message says so (`autoArmy` in
`src/warmode.js`).

**The army panel** (open during the build over the hero's own view; B closes it to walk among your soldiers and opens it again)
sells soldiers for gold (30,000 to start; the AI generals get more or less with the difficulty). Each type has a cap that falls
with its power (the caps are the old 200-soldier army's times 2.5), and every army has at most 500 soldiers in every format, so
a free-for-all can field 2000:

| Soldier | Gold | Cap |  | Soldier | Gold | Cap |
| --- | --- | --- | --- | --- | --- | --- |
| Footman | 30 | 500 |  | Knight | 100 | 150 |
| Spearman | 35 | 375 |  | Cavalry | 120 | 125 |
| Archer | 45 | 250 |  | Lancer | 170 | 60 |
| Longbowman | 70 | 150 |  | Giant | 1500 | 2 |

**Repeat last army** (beside Soldiers) buys the army you led into your last War Mode battle of the same format again, with
its formation and battle plan (remembered in this browser), as far as the gold and the caps allow, and says what it could
not buy. Online it goes through the host like any other purchase.

Soldiers appear in their places at once (+1, +10, +50); −1 / −10 dismiss them for a full refund. Three **formations**: Battle line
(infantry in front, archers behind, cavalry on the wings), Wedge (an arrowhead of infantry with the knights at the tip) and
Archers behind (a deep infantry block, the archers on a long line well behind it, the riders held back). The **battle plan**
says what infantry, archers and cavalry do when the battle begins: **Hold** (the default: they stay where they were set out
and fight what comes, archers shoot from where they stand, until you give an order; your hero is free to walk the field),
Charge, Advance or Follow me. The AI generals keep their own plans. No place of any soldier is ever up the mountains round the map
(`fieldHalf` in `src/warmap.js`, a few metres inside their foot): a big army whose formation would reach them from a hill near the edge
(a small map, Archers behind) is set out wider and shallower, and a group sent towards them (Move here, Fall back, an AI general's
place) forms up at their foot, its shape kept.

**The command bar** (bottom of the screen in the battle, between your hero panel and the minimap; its rows wrap at a large UI scale, and
where that gap is narrow its buttons pack tighter, without the row labels and the groups' line of numbers; it never reaches above the top bar, and the
toasts and the kill feed keep clear of it) gives orders, as in Bannerlord but fewer of them. Choose a group:
**1** Infantry, **2** Archers, **3** Cavalry, **4** Everyone (the same number twice also picks everyone). Each group has a colour of
its own, the same everywhere: **yellow** infantry, **green** archers, **blue** cavalry (pale, so they are never taken for a house's).
The chosen soldiers get a small arrow in their group's colour over their heads (Everyone: each man his group's), and the button lights
up; the others none. The bar is there in the build too (with the army panel closed): its orders are then the **battle plan**, carried
out when the battle begins (Hold, Charge, Advance, Follow me and Attack; Move here and Fall back are for the battle). Then:

| Key | Order | What they do |
| --- | --- | --- |
| F1 | Move here | March to the spot on the ground under your crosshair (a ring in the group's colour shows it while a group is chosen), form up there and hold. A banner in the group's colour with its number (under a band of your house's colour) marks the spot. Everyone: the infantry on the spot, the archers behind it, the riders on its right. |
| F2 | Follow me | Form up behind your hero and follow him (archers behind the infantry, riders on the right), facing the way he walks: he can turn and look round without his men running round him. |
| F3 | Charge | March on the enemy army nearest the group and fight: each man looks round himself (anyone within 20 m), then marches on a man of that army wherever it stands; archers stop where their bows reach and shoot. |
| 5 / 6 / 7 | Attack | The **Attack** row has a button for each enemy army in its house's colour, named by it and with its soldiers left (Red 312, Green 280, ...), on 5, 6 and 7 in house order (a beaten army's is struck through). The group marches on that army and fights it: other armies only when they stand in its way (5 m). |
| F4 | Hold | Stop: form up where they are, facing the enemy. A group whose block would stand in another's (riders set out on both wings have their middle among the infantry) forms up where Everyone's Move here puts it: the archers behind the infantry, the riders on its right (else its left); Everyone's middle stays where the order puts it. The same for Advance and Fall back. |
| T / G | Advance / Fall back | 25 m towards / away from the nearest enemy army (`WAR.forward`), formed up, then hold. |
| F | Formation | The next formation for the group (or click one): **Line** (a broad front a few ranks deep), **Shield wall** (shoulder to shoulder, shields locked when holding: blocks far more, melee men keep their place, marches slower), **Loose** (3.4 m apart: a giant's club or a fireball catches fewer; good for archers), **Wedge** (an arrowhead that closes a little quicker). |

Each group's button shows how many are left, its order (Attack Red, ...) and its formation; the buttons can be clicked while the mouse is
free, and an order given before any group is chosen goes to everyone. The spacing of each formation is in `WAR.formations`
(riders take `WAR.ride` times it). Because 1 to 4 are the bar, the hero's sword and bow switch with the **mouse wheel or X**
in War Mode. Online a guest's orders and formations go to the host like its purchases (the Move here spot is checked to be a
point inside the field, an Attack's army to be a house of another side still in the field); a spectator has no bar and no marks.

**The AI generals** (`src/wartactics.js`) read the battle every second or so (every 2.5 s on Easy, 0.6 s on Hard) and give their groups
orders as a player would, only when they change. Their infantry is the body of the army: it either waits on its own hill for the enemy
(when its bows outshoot the enemy's or the enemy is the stronger: the high ground, the enemy climbing to it under arrows; never when the
enemy's archers would shoot it to pieces where it stands, and not for long when nobody comes), in a line, or a shield wall when there are
archers or riders to face, and fights where it stands; or it marches in bounds of about 20 m, formed up at each and waiting for the
stragglers, and charges all together from 25 to 40 m. Riders coming at the line are received standing, shoulder to shoulder, not chased.
The archers keep a few steps behind the infantry, move up behind the fight once it begins and fall back behind the line when an enemy
band comes for them. The cavalry waits beside the infantry for a mark worth the ride: the enemy's infantry locked in a fight with ours,
struck from the side (no shield guards it there), or its archers out in the open near the fight; it rides round to the mark's flank, then
charges it; it meets riders at grips with our line and bands that come for our archers; cut down to a third, it rides back to gather.
A general fights the army at its throat, else the nearest (Normal and Hard: the weakest for the distance, or one already at grips with
a third army), and when the enemy is broken, or the time is nearly up, everybody charges. **The AI lord commands from behind his
line** (`lordOrders` in `src/wartactics.js`, `LORD`): he keeps a few steps behind the middle of his infantry (else his riders or
archers) on its hill, on the march and in the charge, and once his men are at grips he stands close behind them and fights only
what reaches him or is at grips with them beside him (9 m), not the army beyond; a Ranger general stands further back with her
bow. Below 45% of his health he falls back behind his archers and mends there as a hero does (4 health a second after 8 s
unhurt, the Cleric's faster) until he has 75% again; outnumbered where he stands (four foes or more, half as many again as his own
men within 10 m: his line broken or overrun) he falls back there for 5 s whatever his health. His abilities pick their fights (`src/lordkit.js`): a Knight calls a
Challenge only with at least as many of his men as foes within its 12 m, a Berserker leaps only with 70% of his health, where
his men outnumber the foes and out of reach of the enemy's bows (one who leapt in at the clash was shot down by their archers in
seconds), and leaps back to his lines when he is caught below 40%, or outnumbered, with foes on him. Before, a
general went in with the first charge and fell alone among the enemy: Knights and Berserkers within 10 s of the clash.
Measured (`r14/X/tests/generals.js` in the test scratchpad: 8 one-against-one battles before and after, the classes in turn,
Normal; seconds alive past the moment his army first struck, survivors, damage dealt):

| General | Before: alive past the clash · survived · damage | After |
| --- | --- | --- |
| Knight | 10 s · 0 of 4 · 2475 | 38 s · 2 of 4 · 941 |
| Berserker | 18 s · 0 of 4 · 3523 | 45 s · 2 of 4 · 2340 |
| Cleric | 38 s · 3 of 4 · 2538 | 35 s · 0 of 4 · 2653 |
| Mage | 21 s · 1 of 4 · 5395 | 34 s · 2 of 4 · 6310 |
| Ranger | 38 s · 0 of 4 · 7369 | 43 s · 3 of 4 · 4249 |

A general who falls now mostly falls with the last of his army (a one-against-one battle is over some 40 to 60 s after the clash);
the melee generals trade some of their damage for it, and a player who goes for one still finds him behind his line. Each general has a temper that follows the army it bought: a balanced army is *steady*, a host of footmen
*bold* (charges from further, never waits), a mass of bows an *archer's* general (waits on its hill longest), a horde of riders a
*raider's*. Easy does none of the waiting, walls, flanking or picking: its infantry and riders charge the nearest army at once and its
archers stay on their hill for the first 22 s (or until an enemy comes within 60 m), then come up behind the infantry, which is the old
generals' strength. Measured AI against AI (the same armies of 200, the sides swapped every battle, four makes of army): Normal beat the
old generals in 15 battles of 16 with 63% of its army left (they kept 2%), Hard 12 of 12, Easy 7 of 12 (22% left against their 26%);
Hard beat Normal in 6 of 8; in six free-for-alls of two new generals and two old ones a new one won every time.

**Talents.** **N** opens the Talents panel (alone, as in Hero Mode) in the build and in the battle; B goes back to the army
panel. A hero earns experience from kills (and a share of those of soldiers fighting near them) and 10 more for every 30
seconds of battle lived through (`WAR.xpEvery`), so the levels and talent points come in the fight. Respec is free until
the battle begins (there is no castle to go home to).

Online the host decides everything: a guest's purchases, formation and plan go to the host and come back in the snapshots
(nothing a guest sends is trusted: types and counts are checked). With up to 2000 soldiers the snapshot does not list them all
(`src/warnet.js`): it carries the roster (runs of soldier ids), an alive bit each, and 9-character records only for the soldiers
whose turn it is: every snapshot for one who changed within 30 m of a guest's hero, every 2nd to 6th for one who changed further
off (as few as keep the records near 7 KB), every 10th for one who stands still. Each guest says with its pose which snapshots it
got, and what went in one it missed is sent again; a guest shows each soldier as far in the past as his own records come apart
(`src/interpolation.js`), so the far ones still move smoothly. Only a few blood, sound and arrow effects ride in each snapshot.
Four armies of 500 marching and fighting make snapshots of about 8 to 14 KB (relay and room alike; the room sends them in 4 or 5
pieces, one round), against 13 to 15 KB for four armies of 200 before. The end screen has a table of the
armies (mustered, standing, lost, kills, the lord) above the usual sections. A War Mode battle counts towards the same
**personal bests, class mastery and Renown** as the war modes (kills, streak, damage, army kills, the longest battle, the
fastest victory; it has no waves or gold), shown in Your battle and Renown below the table. Play Again starts War Mode again
on fresh ground.

## Biomes and seeds

The same battlefield (castle sites, roads, the hill in the middle, the valley and every height) can be dressed four ways, each with one small rule twist. The
**Land** row of the menu (and the host's lobby) picks the biome; **Seed** varies the land inside it. Heights, castles, gates and the hill never change, so a
biome never makes the war easier to read or harder to reach.

| Biome | Look | Twist |
| --- | --- | --- |
| Meadow | the classic land (seed 0 is exactly the old arrangement) | none |
| Snow | white ground and drifts, frozen ponds, snow-laden pines and bare birches, pale overcast sky, falling flakes, snow on the castle roofs | **Deep snow**: soldiers off the roads march 12% slower; the roads, the castle yards and the hill in the middle are trampled |
| Marsh | mud, standing water and reeds, dead and mossy trees, green-grey mist that hides the far hills | **Fens**: the mist cuts archers' range by 20%, and soldiers wading through a pond (the dark water you can see) march 22% slower |
| Desert | sand and bands of dunes, red sandstone mountains, palms, cacti and dry shrubs, a hot orange haze and a long clear sight, drifting dust | **Scorching sun**: a hero's sprint drains stamina 50% faster and it returns 35% slower |

The opening banner names the twist, and the Esc menu keeps it in view (a box above the Battle Decrees in force).

**Seeds** (0 to 999999) move the trees, the rocks, the forest on the mountains and the colour patches and ponds of the ground. Seed 0 is each biome's classic
arrangement; a random seed gives a new arrangement every time. Nothing is placed on a road, in a castle's yard or on the hill, whatever the seed
(`okForProp` in `src/scatter.js`), and the same biome and seed always build the same world: nothing in a build uses `Math.random`, so the host and its guests
each build their own copy from the `biome` and `seed` of the match options. Types of land the game does not know (an older client) play as the meadow.

**Choosing.** The first battle is the classic land. After it the choice turns to **Random** (unless you picked a biome yourself): every battle ends with the land
as the second half of the **Next battle** panel of the end screen, right under the Battle Decrees (the two share one frame): a little picture of the land that comes
next, its name, its twist, and a **Reroll land** button (a fixed biome only rerolls its seed). Hero Game Mode has no decrees, so there the land is the whole panel.
Play Again and Quick Play start on what the preview shows. The page also opens on `?land=snow:4321` (a biome and a seed), which is also how to share a land. The
practice courtyard is always the meadow. Online, the host picks and the guests see it in the lobby (their end screen says that the host picks the next land);
Hero Game Mode takes biomes too.

**How it is built.** `src/biomes.js` is the table of everything a biome changes (the ground colours and the splat shader's palette, the haze, the sun and sky
light, the plants, the grass, the weather, the twist) and the land state; the world is built after `setWorldLand(biome, seed)` (main.js `ensureMap` builds it
again when the biome or the seed differs). The colours of the splat shader are uniforms, so every biome shares one program; the fog is a linear `THREE.Fog`
whose colour and near distance carry the haze tint and the murk (see `atmosphere.js`). The twists are mods like the decrees' (`offroadSpeed`, `mudSpeed`,
`archerRange`, `staminaDrain`, `staminaRegen`, each its own source `biome:<id>`, see `src/mods.js` and `src/biometwist.js`), so they multiply with the decrees' keys
wherever both apply: Swift March (+20%) in the snow is +20% along the roads and +5.6% across open ground. `src/landui.js` has the menu row and the end-screen
section; `src/weather.js` the flakes, the
mist banks and the dust (written into the smoke layer of the effects: no extra draw call; 1024 slots at the top of that layer are kept
for the weather, so a big fight cannot wipe the snow out of the air); `src/biomedust.js` the snow on the castles.

## Renown, unlocks and records

Every match you play to its end earns **Renown**, won or lost, and the end screen says how much and how far it takes you
("340 / 500 to unlock the Wolf banner"). Renown only ever accumulates: it has no deadline, nothing to keep up and nothing that
can be lost, and what it unlocks is for show or a different choice, never for power, so a new player is never behind. It all
lives in your browser (`localStorage['cw-progress']`, one versioned JSON object; a damaged or missing record is a fresh account,
a browser that keeps nothing plays on with the account in memory for the visit). Delete that key to start again.

**What a match is worth** (`RENOWN` in `src/progress.js`, shown on the end screen as "The fight 30 · Time held 53 · Waves 39 ·
Kills 18 · Victory 50"): 30 for the fight (in full from the fourth minute), 3.5 for each minute held (up to 25), 1.5 for each wave
(up to 30), 0.6 for each kill of yours (up to 100) and 50 for a victory, times 0.8 on Easy, 1 on Normal, 1.2 on Hard. That is about 80
to 250 for an ordinary match, so the first unlock comes in two or three. The match is counted once, when it ends; a conceded or
lost match counts, a match you leave or reload before it ends does not, and the practice courtyard grants nothing. Hero Game Mode
counts like the others (its rounds stand in for waves, and it has no gold or army).

**The unlock track** (`src/unlocks.js`): 18 steps in a fixed order, so there is always exactly one next unlock and a bar that only
fills. A step costs the Renown shown (counted from the previous step; what you earn beyond it carries over): Raven banner 250,
Wolf banner 500, Crimson Mantle 450, Stag banner 500, and so on up to 900, 11,250 in all.

- **Banners** (Raven, Wolf, Stag, Boar, Dragon, Bear, Crown, Rose): more sigils for your arms (below). `src/emblems.js` draws
  every sigil with canvas paths; there are no images.
- **Cloaks** (Crimson Mantle, Greenwood Cloak, Wolfskin Mantle, Midnight Cape): a cloak on your hero's body, which the other
  players see. In first person you cannot see your own back, and in single player nobody else is looking, so the Renown panel
  shows it on a small figure.
- **Alternate capstone talents**, one for each class, in the capstone's own place in the talent tree. Each costs one point like
  the capstone it can stand in for, replaces it (a hero has one or the other, and Respec lets them change their mind) and is a
  **sidegrade**: a different effect that is no bigger than the original's (`ALT_TALENTS` and its numbers, in `src/talents.js`).
  Knight, *Bastion Strike* (instead of Avenging Wall): 30% of every melee blow taken under Challenge is stored, and when Challenge ends
  the shield slams down and the store strikes the foes around (about what Avenging Wall hands back during it, at once and to
  the one who struck, here shared out and with a stagger). Berserker, *Blood Tithe* (instead of Reaper): every foe an Execute kills heals 8% of your health (Reaper gives 0.6% for each
  foe each cut of a Whirlwind, up to 4). Ranger, *Steady Aim* (instead of Sniper Shot): zoomed in, the bow draws
  25% faster and the arrow flies 25% faster, and the right button stays the plain zoom. Mage, *Cold Snap* (instead of Shatter): when the ward breaks, the next Fireball within 6 s hits 50%
  harder. Cleric, *Mercy* (instead of Second Dawn): Healing Light heals those below 40% health 60% more. Cavalier, *Shieldwall
  Charge* (instead of Vanguard!): allies within 20 m, and you, take 20% less damage for 5 s after a charge. They show in the talent
  tree, under the capstone, only for an account that has earned them (and in the practice yard, where anybody may try them), and
  they stay out of the lists that walk the tree (bots, the practice yard's "All talents").

**Your arms** (`src/heraldry.js`): in the Renown panel you choose a **sigil** (ten are free from the first match: Lion, Eagle,
Tower, Crossed Swords, Cross, Sun, Crescent, Fleur-de-lis, Star and Oak; the eight banners above come with Renown; "House" is
your house's own emblem), how the **field** is divided (plain, per pale, per fess, quarterly, per bend, a chevron, per saltire or
a bordure) and a **second tint** (silver, gold, black, red, green, blue, purple or orange: on a plain field it colours the sigil,
on a divided one the other part of the field). The field's main colour is always your house colour, so houses can still be told
apart, and a sigil that would vanish on its field is drawn in silver or black instead. A click wears it; the choice is kept in
the browser with the rest of the account. Your arms fly on your castle's hanging banners, flags and levy standards; your
soldiers wear them on their surcoats and shields; your hero carries them on his shield (the Knight's kite is painted with them
whole, the other classes show the sigil on a plaque) and a Renown cloak carries the sigil on its back; the lobby and the
scoreboard show each lord's arms as a small shield. AI lords of the men keep their house's emblem (tower, crossed swords, oak,
sun; the raiders a skull), which is now the same on their banners and on their soldiers.

**Race heraldry.** Each race other than the men has six **sigils** of its own, free to all (`src/unlocks.js` RACE_SIGILS, painted
in `src/racesigils.js`): the Elves a crescent moon with a leaf, a swan wing, a nine-rayed star in a ring of leaves, an arrow through
a ring, an oak crown and a leaping hind; the Dwarves an anvil and hammer, a peak with a rune, a forge flame, crossed mattocks, a
bearded face and stacked ingots; the Orcs a fanged maw, crossed cleavers, a broken skull, a jagged war-axe, three claw slashes
and a great tusk; the Undead a crowned skull, an eclipse, a raven on bones, a broken sword, a hollow lantern and a coffin cross.
All are our own designs. Each race paints in its own **hand** (worked into the sigil's pixels as it is painted): the Orcs daub
theirs, edges bitten by the brush and paint running in drips; the Elves and Dwarves engrave and gild theirs (a bevel lit from
above, a line cut inside the edge); the Undead's are faded and flaking. Each race also flies two **banner cuts** of its own
(`src/bannercut.js`; the men's swallowtail is open to all): the Elves' long swallow-tailed silk pennant edged in gilt leaves and a
silk drawn to one leaf point; the Dwarves' square standard in a riveted iron frame with a band of runes and a stepped plate banded
in bronze; the Orcs' ragged hide, laced and daubed, and a war rag hacked into strips; the Undead's holed and stained shroud and a
pall in five tongues. The cut is painted into the banner's alpha, so the castle's banners, flags and levy standards all show it,
and the levy standards' poles carry the race's furniture (`src/upgrades.js`: a leaf blade and gilt crescent, a framed cloth and a
hammer head, spikes, a skull and horns, a bone crossbar and a crowned skull). The lobby and scoreboard chips use the race's shield
(heater, leaf, cut-cornered square, round planks, cracked heater). In the Renown panel, *Your arms* shows your army's race (the
menu's *Your army*) first, its sigils and cuts, with tabs to look at the others'; the cut is kept with the account (`bs`, '' is the
race's own first) and travels with the rest of your look online (sanitised to known ids). With no sigil chosen a lord of a race
bears one of its sigils (by castle). **AI lords** of a race bear one of its sigils at random: the host draws them once
(`aiSigils`, never with `Math.random`) and sends them with the races in the match start, so every screen flies the same arms. In the world the arms are cells of the soldiers'
emblem atlas (`src/unittex.js`): eight for the houses and eight painted at the start of a match for the lords who bear their own,
their tint and sigil colour given to the shader as two small uniform arrays, so no draw call or material is added.

A new banner or cloak is put on at once if you wear nothing in its place (so it is seen in the very next battle, even if you
never visit the menu); what you chose to wear is never swapped.

**The Renown button** on the main menu (next to Options) opens the panel: your Renown, the next unlock with its bar, every banner,
cloak and capstone (the locked ones say how much Renown they still need), what you wear with a small preview (click an unlocked
card to wear it, "House" and "None" take it off), the mastery rank of each class and your records. A dot on the button counts
unlocks you have not looked at.

**On the end screen** two sections (`src/endprogress.js`, registered with `registerEndSection`): *Your battle* shows kills, the
longest run of kills without falling, damage dealt, waves, army kills, gold, deaths and time, each with your best beside it, and
"New best: 47 kills!" with a flourish when a record falls (the first match sets its records quietly), then the mastery of the
class you played rising ("Knight rank III → IV: Sergeant!"); *Renown* shows what the match earned and how it adds up, the
unlock if the bar was filled, and the bar towards the next one. The counters (damage, streak, gates and walls broken, heroes
slain, engines destroyed, keeps felled) come from small hooks in `Game.damage` and the `on...` handlers (`src/stats.js`); a
guest is sent its own numbers by the host with the end message.

**Class mastery**: each match adds mastery points to the class you played (shared by the time spent in each, if you changed
class on the way): 20 for the match, 1 per kill, 1.2 per wave, 2.5 per minute, 30 for a victory. Ranks I to X (Squire, Footman,
Veteran, Sergeant, Captain, Champion, Banneret, Marshal, Warden, Warlord) begin at 0, 100, 250, 450, 700, 1000, 1400, 1900, 2500
and 3200 points; a rank rises on the class's button in the menu and the lobby as a small numeral. Mastery opens nothing: it is a
record of how long you have fought as that class.

**Online.** Each player's look (arms, cloak and the capstones they have earned) travels in the lobby entry as `cos`
(`{ banner, cloak, div, tint, alts }`: `banner` is the sigil; ids only, cleaned on receipt) and in the start message, so every
screen draws your arms on your castle, soldiers and shield and your cloak on your hero; the host lets a guest learn an alternate capstone only if the guest's entry says they have it.
Bots and AI houses keep the default look. Your account is yours alone: nothing is shared between players.

## The screens

One look throughout: parchment cards with ink for the menus, dark glass with gold edges for the HUD and the in-battle panels;
Cinzel for names and buttons, Garamond for what you read. Long explanations sit behind a small **?** and open when asked for.

- **Main menu**: Quick Play first, with the setup it will start written under it; then Single Player, Multiplayer and the
  Practice Courtyard; then a quiet row: Spectate, Renown, Options, Controls and **What's new**. Below, two panels side by side:
  **Battle setup** and **Your hero**. The setup shows Mode, Difficulty and Length; Castle, Others, Colour, Map, Land (and its
  seed) and Next battle are folded under **More options** (open or closed is remembered). The **?** in its corner shows what
  each choice means. **How to play** (top right) opens the short guide to the war.
- **What's new**: the changes of every update, newest first, in plain words. The button carries a *New* mark until you have
  looked since the last update (and the panel marks the updates that are new to you). The list is one array at the top of
  `src/whatsnew.js`: add an update by putting a new entry first.
- **HUD**: bottom left, the abilities over the hero's own panel (class and level, health, stamina and experience, weapon,
  potions, where your soldiers are), and over the abilities a row of labels for the buffs on you; top left the houses, top centre
  the wave and its clock, top right the gold. The orders bar shows only while your army has soldiers; it sits centred in the gap
  between the hero panel and the minimap (as War Mode's command bar) and wraps onto a second row when the window is narrow. On a window
  under 470 HUD pixels tall (1024 × 600 at the largest UI scale) the castle panel is not shown: the hero panel reaches up to it. The tip line and the
  toasts stand over the orders bar and its row of colour keys however many rows it takes; a tip is centred in the gap between the hero panel and the minimap
  (as the bar) and never wider than it at the UI scale (it wraps), and where not even a narrow one fits (1024 × 600 at the largest scale) it is not shown. On a
  narrow HUD (a small window at a large UI scale) the bars under the top panel start below the houses' panel, the kill feed starts below them, the kill feed
  shows only the newest lines that fit above the minimap (or a command bar that reaches its column) and the toasts only the newest that fit under
  those bars (measured a few times a second:
  `stackBottom` and `clearFeed` in `src/flow.js`). HUD text is at least 14 px, on dark panels. The key reminder (top right) and the
  minimap's ping hint show in the preparation of your first two battles; after that only a small **I keys** note stays, and
  **I** shows or hides the full line at any time (not F1: F1 is an order key in the war modes). One scale sizes the HUD: a
  base (1, or 1.2 on screens of 1800 × 1000 and up) times **Options → UI scale** (CSS `--hud-zoom` in index.html). Near a
  castle (about 75 m from its middle, or looking straight at one up to 150 m away) a small **castle panel** fades in under
  the top panel: the house, its keep's hit points, its gate (strength, or open, barred, broken) and its walls (sections
  standing and their strength), for any castle, yours or a rival's, and while spectating; not in War Mode or the Hero Game
  Mode (whose top panel shows both keeps and gates).
- **Shop**: one size for every tab (it does not jump as you switch), a tab strip, the gold at the top right.
- **Options** come in four groups (Sound, Mouse and view with the UI scale, Graphics, Battle) with their notes behind a **?**; **Controls** in
  five (Move and fight, Your castle and army, Map and markers, The battle, Hero Game Mode).

## Controls

| Key | Action |
| --- | --- |
| WASD / Shift / Space | Move / sprint / jump |
| Space (at a castle wall) | Jump at a castle wall from outside, or at the edge of the wall walk from its courtyard, to climb up and over the battlements onto the wall walk; on the wall walk or a tower roof, jump at the battlements to mantle up onto the top of the wall (a prompt shows when you can; your own side's castle only, enemy walls cannot be climbed) |
| C (hold) | Duck: your head and hitbox drop (arrows fly over you, a merlon covers you), you move at half pace, and you can't sprint or jump |
| Mouse | Look |
| Left click | Swing your sword (hold to keep swinging); with the bow, hold and release to shoot |
| Right click | Block with your shield (stops blows from in front; just as a blow lands, it parries); zoom with the bow (a Ranger with the Sniper Shot talent, when it is ready: the scope; click to loose). Berserker: with 20 Rage or more, hold to Whirlwind instead (spin and cut all round you while Rage lasts) |
| 1 / 2 / mouse wheel | Sword & shield / bow |
| Q | Class ability: attack (the Ranger's Explosive Arrow draws and looses itself) |
| R | Class ability: mostly a defence (the Berserker's Leap, the Ranger's Hunting Hawk and the Cavalier's Lance Charge are attacks on R: hold to aim, let go; R again reins the Cavalier in) |
| Z | Ultimate, once its ring is full (it charges as you fight; aimed ones: hold to place the circle, let go to cast) |
| H | Drink a healing draught |
| E | Use the gate lever when next to it; take over an abandoned siege engine (or one of yours) beside you; otherwise mount, dismount or call your horse |
| W / S / A / D, left click, E (inside an engine) | Roll / turn / strike or fire / climb out |
| O | Orders menu (click to command troops) |
| B | Open the shop (the Army tab is where you choose garrison, army and lane; the Class tab switches your hero class, at your own castle) |
| N | Talents: the shop on the Talents tab (press again to close) |
| U | Co-op Conquest: call the first fallen ally back to life for 500 gold (the bar under the shop's tabs has a button for each) |
| L | Last Stand, once a battle, when your keep is below 25%: you are healed, your soldiers hit harder and march faster for 20 s and militia rise at the keep (the glowing button does the same) |
| R (end screen) | Roll the next battle's Battle Decrees again |
| P | Practice courtyard only: the practice panel (hero class, level and talents; soldiers by rank and tier; dummies) |
| M | Big map (the mouse is free while it is up; press again to close) |
| Middle click | Ping what the crosshair is on: a foe or an enemy castle part is **Attack** (red), your own castle or an ally is **Defend** (blue), plain ground is **Go here** (gold). Allies see it |
| Middle button (hold) | Marker wheel round the crosshair: move the mouse towards Go here / Attack / Defend / Danger / Need help and let go to place a marker there; let go in the middle for the ordinary ping |
| Map click | On the big map or the HUD minimap, while the mouse is free: left click puts down a marker of the kind chosen in the palette beside the big map, right click removes your nearest one |
| Tab | Scoreboard |
| Left / right click, Q / E (spectating) | The previous / next hero or lord to follow (**Spectating**, above) |
| Space / C / 1 2 3 (spectating) | Free camera (WASD, mouse, Shift) / overview / pick follow, free, overview |
| Any key or click | At the end of a match: skip the ending (slow motion, the horn, the falling keep) and go straight to the results (see Big finishes) |
| F1 | Army: follow me |
| F2 or X | Army: hold the position you're looking at |
| F3 | Army: charge |
| F4 or V | Army: defend the castle |
| T | Army: assault the selected target castle |
| 5 / 6 / 7 | Army: assault the castle of the first, second or third enemy house (a key in its colour on the orders bar) |
| Y | King of the Hill: army takes the hill in the middle and holds it |
| G | Choose which group gets orders: everyone / infantry / archers / cavalry |
| F | Cycle formation: line / shield wall / loose |
| Enter | Ready: end the first preparation now (online: when everybody has pressed it). On the main menu: Quick Play |
| K | When the battle is decided (offered in the HUD and the game menu): concede and start the next one, or finish a war you have won. Press twice to confirm |
| Space / Enter (end screen) | Play Again (online, the host's Rematch) |
| Esc | Game menu: resume, options, controls, quit (closes the shop or a panel first) |

In **Hero Game Mode** (below) only some of these work: B and N both open the Talents panel (and nothing else), and O, F1-F4,
X, V, T, Y, G, F and K do nothing (Enter is still Ready; Z is the Ultimate as everywhere).

In **War Mode** B is the army panel (in the build), N the Talents panel, 1 / 2 / 3 / 4 choose infantry, archers, cavalry or
everyone on the command bar, F1 / F2 / F3 / F4 order them to move where you look, follow you, charge or hold, T / G advance or fall
back, 5 / 6 / 7 attack an enemy army by its colour and F changes the formation; the mouse wheel or X switch sword and bow.

**Pings and markers.** Team mates can call out targets and places. A **ping** is a quick middle click on whatever the
crosshair is on and lasts about 6 seconds; a **marker** (the held-button wheel, or a click on a map) lasts 45 seconds,
at most 3 per player (the oldest is replaced, and placing within 3 m of one of yours renews it). Each shows as a pulse on the
minimap and big map, a beacon with an icon and a distance in the world, an arrow at the edge of the screen when it is out of
view, a toast ("Gwen: Attack here!") and a sound that differs for each of the five kinds, and carries the colour of
whoever placed it. You always see your own (in single player it is a personal waypoint); online the host checks each one
(shape, range, and a rate limit of 1 per 0.6 s and 8 per 10 s per player) and passes it on to your allies only, so in
Versus nobody else sees it and in co-op the whole side does. The numbers are in `PINGS` in `src/config.js`.

Stairs on both sides of the courtyard lead up to the wall walk, which goes all the way around the castle and into the corner towers.

**Climbing and ducking.** The walls are 8 m high, far past a jump, so a hero who stands at the foot of a wall on the outside
and jumps at it (Space, facing it, within about a metre and a half) scrambles up it and mantles over the battlements onto the
wall walk. The hero goes over through a crenel, the gap between two merlons nearest to where they stand, never through the
stone. From the courtyard the same jump takes you up onto the edge of the wall walk (not from underneath its planking). It
takes about a second and 20 stamina, and a solid hit (a heavy blow, or an arrow or blow worth more than 8% of your health)
knocks a climber off until they are over the top. **Only your own castle's walls** (and an ally's in co-op) can be climbed:
an enemy castle is taken through its gate or a breach. At an enemy wall Space is an ordinary jump and a note says the walls
cannot be climbed; nothing of an enemy castle (its walls, towers, battlements or merlon tops) is ever a foothold for you.
Not on a breach, not while ducking or mounted. A "Space: Climb onto the wall walk" prompt shows when it will work, and other
players see the climb. **Up on top of the wall:** on your wall walk (or a tower roof), walk up to the battlements and press
Space facing them: the hero mantles up onto the top of the nearest merlon (1.3 m, a little more than a jump) in under half a
second for 8 stamina. From there you can look out, step back down, walk along the top (between merlons you drop back into the
crenel and onto the walk, never off the outside) or jump off the wall. "Space: Climb onto the battlements" shows when you can
(`BODY.mantle*`).
Holding **C** ducks: the head and the hitbox
drop from 1.8 m to 1.2 m, so an arrow aimed at head height flies over and a merlon (1.3 m) covers the whole hero, at the cost of
walking at half pace; a ducked hero can't sprint or jump. Other players see the crouch on the hero's body.

## Between matches

The gap between two matches is as short as it can be: nothing reloads, and what you chose last time is what starts next.

- **Quick Play** is the big gold button on the main menu. One click starts a single-player match with your last class, mode
  (Conquest, King of the Hill or Hero Mode), map size, difficulty and length; the small line under it says what that is
  ("Knight · Conquest · Medium · Normal"). Enter on the main menu does the same. Difficulty and mode are remembered in
  `cw-last`, the class in `cw-class`, the map in `cw-map`, the length in `cw-options`; a first visit opens on the defaults.
- **Play Again** is the biggest button on the end screen (Space or Enter also press it), with a small **Change class**
  beside it that opens the class picker right there (the choice is remembered and the next match uses it) and a quiet
  **Main menu** link. The page does not reload: a world is built for one match only (castles, soldiers, engines and upgrades
  are all spent by the end), so the next one is built while the end screen is up, a couple of seconds after the match ends,
  and Play Again only has to start it. Menu to match and end screen to match are both a single click. After a finishing
  show the world waits for the show, and the keys of the end screen for the moment it comes into view (the key that skips the
  show is never also Play Again). The row of buttons sticks to the bottom of the end card, however many sections it has.
  `src/flow.js` and `ensureMap` / `freshWorldSoon` in `src/main.js`.
- **Online**, the host's end screen has **Rematch**: everybody who is still in the room goes back to its lobby (same room,
  same lords; the room stays locked, so nobody new can join), picks classes again and the host starts the next battle.
  Guests see "Waiting for the host…" with **Change class** (sent to the host) and **Leave the room**.
- **Ready** (Enter, the button in the top panel or in the shop) ends the first preparation early by the same path as the
  timer running out. Online every lord has to press it ("Ready 2/3" shows in the panel); a lord who leaves counts as
  ready, a bot hero always is, and the timer still ends the preparation by itself. The Hero Game Mode's 30 seconds can be
  skipped the same way; the practice courtyard has no preparation.
- **Concede / Next battle** (K, twice to confirm, or the button in the game menu) is offered, never forced, when a battle is
  decided: your keep has fallen; or you are one of the last two castles (castles left empty do not count) and the other is clearly winning (the rule and the
  numbers are `DECIDED` in `src/flow.js`; not while your Last Stand can still be called, that comes first); or, the other way round, you are clearly winning, and the button says **Finish
  the war** (a victory at once). Conceding ends the match as a defeat with its own end screen (it skips any finishing show).
  Online, a lord who is out may **Leave · Next battle** while the war goes on for the others; the host never ends a battle
  for friends who are still in it. None of this applies to the Hero Game Mode, whose match ends when a keep falls.
- **Match length** (Standard / Short, a row under the difficulty and in the host's lobby, `options.length`). Short is a
  **timed war**. Its tempo is faster, by a `mods` source named `length:short`: a shorter preparation (36 s), a wave every 21 s
  instead of 30, and soldiers and engines that grow tougher a quarter quicker. And at **12:00 of play the strongest house
  wins**: the castles that still stand, then the health of their keeps, then the kills, then the soldiers alive (a dead heat is
  a draw; allied lords count as one side; a castle left empty is no side at all). A war that is won sooner ends sooner; the top panel shows the time left, with a word
  of warning at three minutes and at one. Why a clock and not the pace alone: in bot-vs-bot wars (see `LENGTHS` in
  `src/config.js`) the lords hold out, with the comeback rules even more than before: the first castle of a Standard war fell
  after about 12 minutes and only two wars in six were over within 30, while in Short wars the clock decided all six. A
  faster pace brings the early war forward but not the end of it, so only a clock guarantees an end. Standard has no clock: it is the war as it always was.
  The Hero Game Mode (its own timed match) and the practice courtyard keep their own pace.

## How the figures move

Soldiers and heroes share one rig and one pose function (`poseSoldier` in `src/models.js`), worked out afresh every frame from what the
man is doing, with a little kept on the rig between frames so that nothing snaps, slides or floats:

- **Planted feet.** Each foot stays where it was put down, in the world, until a gait clock lifts it for the next step. The cadence and the
  stride come from how fast the body really travels (its own movement, not the speed it was told), so a guest's view of another hero, a
  soldier shoved by the crowd or carried on an engine steps as he goes, a walk turns into a run with flight in it, and stopping brings the
  feet together in a last step or two. The legs reach the feet with two-bone IK (softened near full stretch so a knee never flicks
  straight); the hips come down where a stride is long; the heel lifts as the leg goes behind. Standing, a foot steps only when the body has
  turned or been pushed off it. Near the camera the foot turns at its own ankle to lie as it was set down (flat, or rolled onto the toe),
  so a planted toe or heel never dips into the ground while the shin leans over it. On a slope each foot finds its own ground. Going sideways or backwards at speed the hips turn part way into
  the stride. Past a sprint (a Lance Charge on foot) the steps stay a sprint's.
- **Blends, not snaps.** The guard, a stagger, a climb, a jump ease in and out by weights; anything abrupt (a blow cut short, a blow seen
  late on a guest, the bow taken out, mounting, landing, a burst of speed, death) is carried as an offset from the last pose drawn that
  fades out in a fraction of a second, so the new pose plays at once and only the difference eases away. A hero hops into and out of the
  saddle.
- **Weight.** A blow settles into its wind-up, is driven through the moment it lands and follows through before it comes back; the body
  goes back onto the rear foot and then in behind it. Men lean into a start and back from a stop and bank into turns; a hit throws the body
  the way it came. The arms' swing, the cape (swung by starts, stops and turns), its billow and the plume lag and settle.
- **Cost.** With the IK and the springs the pose costs about twice the old one (about 4 µs a man on a busy 4-core test machine, 1.2 ms a
  frame for the 300 an animated ring holds at most), and only the soldiers in that ring are posed. It is worked out in four steps whose
  numbers pass through typed arrays (one big function ran past what the engine inlines, and boxed the numbers of every call it did not), so
  it makes little garbage: a 1600-soldier War Mode battle makes about 9% more than before.
- **First person** (`src/viewmodel.js`): the guard, a stagger, the Whirlwind's spin, the Shield Throw's follow-through and catch and a blow cut short ease in
  and out; the wind-up and the strike leave their rest at a speed instead of jumping to it.

The giant keeps the old cycle under its own heavy layer (`poseGiantBase`, `src/giantmodel.js`).

## Code layout

| File | Purpose |
| --- | --- |
| `src/config.js` | All balance numbers: unit stats, prices, waves, difficulty |
| `src/game.js` | Game state, army waves and lanes, economy, kills, respawns, win and loss |
| `src/ultimate.js` | The Ultimate (Z): the charge (each class's pace: `ULT.rate` in config.js), the Mage's Meteor, the Cleric's Sanctuary, the Ranger's Rain of Fire, their looks and sounds, when the bots use them, and (at the top) how a class adds its own |
| `src/aimring.js` | The circle on the ground that shows where an aimed ability will land (the hawk, the Leap, the aimed Ultimates; it stays marked while a rain comes down) |
| `src/practice.js` | The practice courtyard: the walled yard, the training dummies and what they count, the soldiers sent in by kind, rank and tier |
| `src/practiceui.js` | The practice panel (P), its readout and the HUD box, and the floating damage numbers |
| `src/specialty.js`, `src/specialui.js`, `src/stonecleft.js`, `src/holdphysics.js`, `src/holdcastle.js`, `src/holdgame.js` | Specialty Battles: the list and the menu card; Stonecleft Hold's map, ground, fortress and rules (see **Specialty Battles**) |
| `src/hill.js` | The hill in the middle: the banner, and in King of the Hill the capture, scoring, gold and win |
| `src/hillbar.js`, `src/castlebar.js` | The King of the Hill timer bar (a segment per side), and the castle panel shown near a castle (keep, gate, walls) |
| `src/pings.js` | Pings and markers: the crosshair ray and what it hit, the marker wheel, map clicks, the beacons and edge arrows, the sounds, and the host's checks and relay to allies |
| `src/castle.js` | Castle construction, breakable gate, walls with merlons, climbable towers, keep, wall-walk posts |
| `src/upgrades.js` | What every upgrade level looks like: wall stone, gate ironwork, tower archers, racks, standards |
| `src/towerarchers.js` | The archers on the corner towers as men: hit by what reaches them, a slower tower while one is down, the next one 30 s later |
| `src/units.js` | Soldier and cavalry AI, combat and animation |
| `src/models.js`, `src/shapes.js`, `src/modelkit.js` | Soldier, horse and hero rigs (joint groups, two-segment limbs) built to human proportions (1.8 m, about 7.5 heads: neck, shoulders, elbows at the waist, fists at mid-thigh, knees, feet), their poses (walk, run, strike, block, duck, climb, ride astride, a shot with the bow (side-on, the bow arm at the mark, the string drawn to the jaw on a bent bow, the loose), three deaths; a cape hangs toward the ground and lies along the back of a man fallen on his face), and the catalogue of parts they wear, in layers as they are worn (a body of lofted rings that swells at the muscles and tapers at the joints; cloth, mail or leather over it; plates with rolled edges and rivets held on by straps and buckles; a surcoat, tabard or robe on top; helmets fitted to the skull; weapons, shields, heraldry; cloaks that wrap the shoulders and fall in folds) built from primitives with baked shading, small things only at the richest level. The models, their shapes, the crowd's batches and a giant's footfalls and fall are made with dice of their own (`quietly` in `src/modelkit.js`): three.js draws four numbers from `Math.random` to name every object it makes and the battle's rules draw from it too, so a change to how soldiers look never changes a seeded battle |
| `src/races.js`, `src/raceshapes.js` | The army races (Human, Elves, Dwarves, Orcs, Undead): who is which race in a match, and each race's build, colours, faces and own shapes (see **Army races**) |
| `src/heads.js` | Heads with a shape: the skull, brow, cheekbones, nose, lips and jaw as one smooth surface (ellipsoids blended in a distance field, found along the rays of a sphere and lit by its gradient), and the hair cuts and beards grown out from it |
| `src/giantmodel.js` | The giant: a two-headed ettin rig with the soldier's joints, a second head and two ankles (drawn by the same crowd batches: both heads are one shape, the feet one more), its own sculpted shapes (smooth lofts swelled by muscles, the grooves shaded: bald scowling heads with deep-set eyes and long shaggy beards, a bare muscled trunk with scars and veins, a kilt of ragged hides with tufts, the iron boss and the house banner, layered rag wrappings tied with cord, bare feet with toes that turn at the ankle, a chipped stone hammer lashed to a knotted haft) and its own motion, which sets every joint: a gait whose feet stay planted (two-bone leg IK, the hips riding the planted legs, each foot landing on its heel and leaving on its toes), a body that sinks as each foot lands, heads that glance about, blows with a wind-up, an impact held with the hammer on the ground and a recovery, a spring that rocks it when hit, and falls that are set down on the ground, bounce once and settle; its LODs are a rich near model, a plain mid one and a baked far one |
| `src/crowd.js`, `src/unitmat.js`, `src/unittex.js` | Every soldier, horse and hero body drawn as instances of shared shapes (a few batches, not hundreds of meshes); the one shader they share (patterns, mottled skin with a warm translucent edge, unevenly worn and scratched steel, leather with pores, creases and oiled patches, cloth with uneven dye and fading, fur and hair in strands, mud and dust climbing from the feet (baked per vertex); cloth that sways, capes that stream behind a runner, skirts and tassets that ride up onto the thighs in a crouch) and its face and emblem atlases |
| `src/nav.js` | Routing around castles, through gates and breaches, and round the keep inside a courtyard; where soldiers stand to strike a keep |
| `src/siege.js` | Battering rams and catapults: crews, abandoned engines, takeovers, driving |
| `src/classes.js` | The six hero classes: stats, abilities, buffs; the Ranger's numbers (`RANGER`) |
| `src/knight.js` | The Knight's kit: Retribution (Wrath, the shockwave), Shield Throw, Challenge, Banner of the Realm; their looks, sounds and bot rules |
| `src/knighthud.js` | The Wrath bar and the "Challenged!" warning on the HUD |
| `src/cavalier.js` | The Cavalier's own: Momentum and its horseshoe gauge, Sweeping Strike and its blade of light, Call the Charge (the horn, the cry, the knights' ride), when the bots use them; numbers in `CAV` |
| `src/ranger.js` | The Ranger's Explosive Arrow and Hunting Hawk (their numbers, what they do, their looks), the hawk model, the markers over marked foes, and the bots' aim for both |
| `src/heroes.js` | What makes a hero strong: class, level (experience, per-level growth) and talents, merged by `heroMods` |
| `src/talents.js` | The talent trees (every number and effect in one table) and the rules for learning and respeccing |
| `src/talentui.js` | The shop's Talents tab, the "Talent point available" hint and the learnt icons beside Q and R |
| `src/player.js` | First-person hero: movement, sword and shield, bow, horse, climbing, view-model |
| `src/combat.js` | The melee numbers: the hero's swing, the parry window, what a block costs, the look of each swing |
| `src/magic.js` | Fireball and Smite effects: bolts, flashes (the fireball itself flies via `projectiles.js`) |
| `src/grass.js` | Wind-swept grass that grows around the camera |
| `src/ai.js` | Rival lord strategy: spending, repairs and pushes (marching as a body: muster, halts, then the assault), in the style of the lord's personality (the classic lord's numbers are the old ones) |
| `src/rivals.js`, `src/rivalsui.js` | The rival lords: the nine personalities (a table of parameters each, their names and plans), the roll, and what the player sees (the card at the start, the game menu list, the HUD tag, the end-screen row, the Options switch) |
| `src/teams.js` | Who fights whom (co-op sides) and in which colours (the palette, `setPalette`) |
| `src/seats.js`, `src/lobbyui.js` | Who sits where (castles, hero seats, open/AI/empty, colour wishes, who watches) and its drawing in the lobby and the menu |
| `src/spectate.js` | Spectating: the follow, free and overview cameras of somebody who is out of the fight or only watches, and their bar |
| `src/economy.js` | Shop items, shared by the player and the AI |
| `src/decrees.js`, `src/comeback.js` | Battle Decrees (the catalogue, the roll, the end-screen "Next battle" panel) and the comeback rules (underdog's wage, cheaper gate, Last Stand); both work through `src/mods.js` |
| `src/world.js`, `src/textures.js` | The roads, where the solid trees and rocks stand, the centre piece, the sky and lights hooks; procedural textures |
| `src/terrain.js`, `src/landscape.js`, `src/terrainmat.js`, `src/terraintex.js` | The land: culled chunks that follow the physics heights exactly, the far mountains beyond the play area, the ground shader (grass, soil, road ruts, rock strata, snow) |
| `src/foliage.js`, `src/foliagegeo.js`, `src/scenery.js`, `src/grass.js` | Trees and rocks as instanced models in three levels of detail with wind, the forest on the mountains, the grass that grows around the camera |
| `src/biomes.js`, `src/landui.js`, `src/scatter.js`, `src/roads.js`, `src/biometwist.js`, `src/biomedust.js`, `src/weather.js` | Biomes and seeds: the table of what a biome changes and the land state, the menu row and the end-screen preview of the next land, where the solid trees and rocks stand (a pure function of the land), the roads, the twists, the dusting of the castles, the flakes and the dust |
| `src/foliage.js`, `src/foliagegeo.js`, `src/treecards.js`, `src/scenery.js`, `src/grass.js` | Trees and rocks as instanced models in three levels of detail with wind, the forest on the mountains (its far trees are painted cards that stand on the slope: treecards.js), the grass that grows around the camera |
| `src/castlegeo.js`, `src/castletex.js`, `src/castlefx.js`, `src/parts.js`, `src/props.js`, `src/materials.js`, `src/siegegeo.js` | How castles and siege engines look: static geometry merged by material, relief stone and timber, torches, banners in the wind, props, the engines' few meshes |
| `src/viewmodel.js`, `src/vmkit.js`, `src/vmgeo.js`, `src/vmweapons.js`, `src/vmmat.js`, `src/vmtex.js` | The first-person kit: arms, hands, weapons and shields of the six classes, their motion, the swing trail. The hands hold things as real hands do: a hilt crosses the palm diagonally with its edge (an axe's bit) in line with the knuckles, and each forearm follows its hand within a real wrist's range. The bow is drawn like a bow: the bow arm straight at the mark, the string drawn along the arrow to an anchor under the jaw (so the arrow points where the cross does), the bow bending, a loose with follow-through; Rain of Fire's flight lifts the whole draw. The weapons are modelled like the real thing, inside the kit's one mesh per part (no extra draw calls):
blades with a squared ricasso, fullers and a polished edge bevel against darker flats, crossguards on a riveted quillon block, grips of
leather bound in wire with a ferrule at each end and a peened pommel; the mace's flanges filed bright on the edge; the Berserker's war
axe a long two-hand haft wrapped at both grips, iron langets and rivets, a bearded head with an unevenly honed edge (a back spike at
level 1, a second bit and gilded bands at level 2), its head right of and below the crosshair at rest. It is held the thumb-draw way (the arrow on the right of the riser, the bow canted top-left) low and to the left of the eye, and the draw starts low, so the bow, the hands and the arms stay off the crosshair and the ground round it (where a running target is led and a far one is held under) |
| `src/fx.js`, `src/particles.js`, `src/fxtex.js`, `src/groundfx.js`, `src/camfx.js` | Effects: GPU particles and ground marks, the ability glyphs, and the camera (shake, kicks, field-of-view punch, colour drain on low health, death fade) |
| `src/atmosphere.js`, `src/shadows.js`, `src/post.js`, `src/gfx.js`, `src/quality.js`, `src/shaderhook.js` | The renderer: sky, fog and the tone curve, the two shadow cascades, the HDR post passes, the frame path and adaptive resolution, the quality tunables `Q`, and the helper that lets several modules extend one material's shader |
| `src/perf.js`, `src/perfutil.js` | The profiler overlay (backquote or `?perf`) and the seeded benchmark `window.__bench` |
| `src/warmode.js`, `src/warmap.js`, `src/warui.js`, `src/warmarks.js`, `src/warnet.js`, `src/wartactics.js` | War Mode: the rules (sides, the build, buying and caps, formations, battle plans, the orders of the command bar, the win), the field and its hills (the ground and the places of the armies), what is on screen (menu and lobby rows, the army panel and Repeat, the top bar, the command bar with its Attack row, the cameras, the end-screen table), the marks in the world (the chosen soldiers, the aim ring, the Move here banners, in each group's colour), the packed snapshot of its soldiers, and the picture of the battle (where every group stands, drawn twice a second: a charge marches on a man of the army it was sent at) with the AI generals who plan from it |
| `src/herogame.js`, `src/herobot.js` | Hero Game Mode: the rules (the two sides, respawns and the fountain, the hero-kill count, the three ways to win, the `HERO` table) and the AI that plays the bot heroes |
| `src/lordkit.js` | The lords the computer plays (rival lords, War Mode's AI generals) as heroes of a class: their look, level and talents, the abilities' needs (cooldowns, timed effects, the run, the leap, the bow draw) and when to use Q and R |
| `src/ui.js`, `index.html` | HUD, shop, minimap, menus (main, game menu, options, controls) and lobby; the Hero Game Mode HUD, roster and scoreboard |
| `src/flow.js` | The gap between matches: what Quick Play starts, the end screen's actions (Play Again, Change class, Rematch), Ready, and the offer to concede or finish a decided war |
| `src/settings.js` | Volume, sensitivity, field-of-view and alerts/tips settings, kept in the browser |
| `src/alerts.js` | Callouts, kill streaks, tips, the idle nudge, the away log and the background ticker for hidden tabs; `raise(key, {...})` is the way in |
| `src/alertsounds.js` | The sounds of the alerts (bells, brass, ticks, heartbeat), added to the registry in `audio.js` |
| `src/audio.js` | Sound effects and the volume buses |
| `src/horn.js` | The war horn of the ending (victory fanfare, defeat dirge, the call of the last keep) and the ducking of the music under it |
| `src/music.js` | The procedural medieval music: lute, recorder, drone, drums and horn |
| `src/finale.js`, `src/castlecollapse.js`, `src/highlights.js` | The ending of a match: the show (slow motion, camera, letterbox, banner, skip), the falling keep and towers (blocks with a plan each), and the highlight line |
| `src/physics.js`, `src/projectiles.js` | Terrain and colliders (including the merlons), arrows and boulders |
| `src/net.js`, `src/peernet.js`, `src/roomnet.js`, `src/netsync.js` | Online play: connection (own server, browser-to-browser, or claude.ai live room), snapshots from the host, and pose/actions from clients |
| `src/progress.js`, `src/unlocks.js`, `src/stats.js` | The account (Renown, unlocks, mastery, records) and its maths and storage, the unlock catalogue and track, and the per-match counters the end screen reads |
| `src/whatsnew.js` | The What's new button and panel of the main menu, and its list of updates |
| `src/endprogress.js`, `src/wardrobe.js`, `src/cosmetics.js`, `src/emblems.js` | The end screen's battle and Renown sections, the menu's Renown panel, the pictures of what is unlocked, and the banner emblems painted on canvas |
| `server/server.js` | Node server: serves the game and relays messages between players in a room |

Three.js r160 is vendored in `vendor/` (MIT licence), so the game runs offline.

## Validation

Run `npm ci` and `npm test` with Node.js 18 or newer. The tests exercise malformed requests,
normal WebSocket room flows, and complete live-room snapshot reassembly, including large battles,
Unicode payloads, reordered updates and missing chunks. The live-room transport is tested with a
mock room API; testing the claude.ai integration itself requires an authenticated artifact session.

## Performance

- Soldiers, horses and heroes are drawn as instances of shared shapes (rich near the camera, plain farther, one static
  model far away), so 150 of them cost about a hundred draw calls; castles are merged by material, the land is culled
  in chunks, and trees, rocks, arrows and grass are instanced. Crowds, engines and the first-person kit cast shadows
  into the near shadow map only, drawn there as their plainest model. The profiler overlay (backquote) shows where a
  frame goes. Only the richest level (High and Ultra, the nearest `crowdRich` within `crowdNear`) carries the sculpted heads,
  rivets, buckles and straps: a hero is about 18 to 29 thousand triangles there, 5 to 7.5 thousand at Medium's near level,
  1.5 to 1.7 thousand at the mid level and under a thousand far away. The faces, hair cuts and beards are made as small jobs
  of their own at the start of the warm-up (one a frame), ahead of the heads that wear them. Near the camera each foot is a
  shape of its own on an ankle joint (one more batch for each kind of boot in view, casting no shadow of its own); at the mid
  level and far away the shin wears the foot, so those levels cost what they did.
- War Mode's biggest battles (two armies of 500, four of 500: `WAR.totalCap`) were timed in a headless browser on a busy 4-core machine: the
  simulation of 1000 soldiers in melee takes about 7 ms a frame and of 1600 about 12 ms (8 µs a soldier, less than the 10 to 12 of the old 200-soldier
  armies): long looks for a foe go through a coarse second grid (16 m cells), a soldier looks round himself before he looks across the field (and
  across it at a sample of 400 at most), and the shove between neighbours walks the grid without a callback. Past 300 soldiers animated at once (times
  the quality's LOD scale) the animated ring shrinks and the rest are the static far model; the crowd stays at about 75 to 80 draw calls.
- Every soldier has the same shape for the browser's JavaScript engine: all the fields a soldier ever gets are made in the `Unit` constructor,
  and a timer that will hold fractions starts as `-0` (0 to every test, a fraction to the engine), so the hottest loops (`update`,
  `applyMovement`, `animate`, `think`) keep their optimised code through a battle instead of being thrown out of it at every new field
  (with the lords' shared getters below, a seeded 4 x 500 battle simulates in 3.9 ms a frame instead of 6.3, with a third of the garbage and
  of the collections; the same battle, the same state hashes). The frame makes little garbage: the grid and `lineClear` keep their lists, the pose,
  the searches (`findEnemy`, `hitCharacter`) and the castle tests make no objects or closures per soldier, and a fallen soldier is posed
  only until his fall has come to rest. The HUD writes a field only when its text changes.
- A finished world is let go of when the next one is built: modules keep what they need of a match (the decrees its mode, net and sound;
  War Mode's panel and the rivals list a weak reference), and a lord's hero numbers are getters shared by every lord (a closure for each
  lord was kept in the shape every soldier shares, and held his whole world).
- Grass regrows a slice at a time across frames, effect shaders are compiled at match start, and soldier
  models are prepared in the background during the preparation minute, so nothing stutters on first use.
- The soldiers' face strip (twelve painted faces, `src/unittex.js`) is painted a row at a time in the main menu's idle moments
  (`warmFaceAtlas`, started in `src/main.js`), so the first match after the page opens no longer starts with a frame of a second
  or more (0.6 to 4.6 s in a headless browser on a busy machine) while it is painted; a match started at once finishes it then.
- The practice yard's dummies are one mesh per material each (the parts that rock together are merged, the materials shared), not
  fourteen meshes drawn twice (scene and shadow map): the yard drew about 590 to 875 draw calls before, more than a whole battle.
- Online, other players and soldiers are interpolated between the host's updates for smooth movement (each keeps its last
  four updates on a smoothed clock, since the view is shown further back than the gap between two updates: `src/interpolation.js`),
  and shop purchases show instantly while the host confirms them.
- Each frame steps the world by the time between two screen refreshes, taken from the animation frame's own timestamp and
  snapped to whole refreshes when the browser rounds its timers (`src/framepace.js`); a clock read inside the frame strays by
  a few milliseconds and made strafing judder. Walking speed changes and jumps come out the same at any frame rate, and the
  short hit-stop when your blow lands holds the world, not your own steps.
- Mouse look uses raw input where the browser supports it.
- Edges are smoothed by 4x multisampling of the scene target at High and Ultra (no FXAA on top: it softened every texture; it comes back by itself on a GPU
  that cannot multisample the target) and by FXAA at Medium (tuned to leave fine texture alone); the canvas itself has samples only at Low, where the
  scene is drawn straight into it. Medium, High and Ultra finish the frame with a light sharpening (`Q.sharpen`, `src/post.js`): each pixel is pushed
  away from its neighbours' average but never past the darkest or brightest of them, and less on hard edges, so there are no halos and no shimmer; it
  costs nothing extra at Medium (it runs in FXAA's pass on the taps FXAA reads anyway) and four texture reads per pixel at High.
- Clarity: the clear-air haze is the same at every level (`HAZE_K` in `src/atmosphere.js`: about 14 % at 250 m, 32 % at 400 m) and the valley mist
  is a light layer that starts past 20 m; texture filtering is 4x anisotropic at Low, 8x at Medium and the GPU's most (16x) at High and Ultra
  (`src/aniso.js`); Medium draws up to 1.5 and High up to 2 device pixels per CSS pixel, so 125 %, 150 % and 2x screens get their own resolution.
- Sun shadows read five samples of the soft filter where a pixel is clearly in light or shadow, and all of them only near a shadow edge.
- The ground's broad relief (the hillsides' tussocks, the mountains' plates and gullies, the canopy's crowns, `src/terrainmat.js`
  MACRO_BIAS) is read a couple of mips softer than its colour, and a slope turned away from the sun takes no relief at all: at full
  strength those layers tipped single pixels toward the sun, and a far mountainside in its own shade crawled with sunny stripes.
- Effects that stand round a hero (columns of light, the Frost Ward's dome: `src/groundfx.js`) fade within a couple of metres of the
  eye, so the hero who called them is not blinded from inside; everyone else sees them whole. The first-person kit's reflections
  keep their brightness but little of the sky's colour (`src/vmmat.js`): the sky map has no ground, and steel read as blue paint.
- Marks that must show through the land (the King of the Hill's ring, an aim ring, War Mode's selection arrows and banner rings) are
  drawn at a depth just behind the first-person kit's instead of with no depth test (`overWorld` in `src/aimring.js`): they still show
  through grass, trunks, hills and walls, but no longer over your own shield and weapon (one shader variant more, no draw call).

## Current limits

- A room holds 4 people. Raising it would cost every transport: the relay server and the browser-to-browser host send every
  snapshot once per guest, and the claude.ai room is built for a host and three guests (its presence pieces and outbox). The
  Hero Game Mode's 4 v 4 fills the seats nobody takes with bots.

- Online play is host-run. Everyone's view of the battle comes from the host's browser, so a slow host
  connection means laggy enemies for everyone. There's no protection against a modified client.
- On the claude.ai link, online play runs through claude.ai's live room, which carries less data than the server. In very big battles, some cosmetic effects (blood, sparks, distant arrows) may not show for joined players. (The room keeps only the newest snapshot, so the looks seen once, an ability's effect, a spell, a bolt, an Explosive or Sniper Shot's arrow, ride along in the next two snapshots as well: `HostSync.redo`.)
- Graphics quality (Auto / Low / Medium / High / Ultra) is in Options, on the main menu and the game menu. Auto
  picks a level for the machine (and steps down if even the lowest resolution cannot keep the frame rate); Low turns
  off shadows, grass and the post passes for slower computers. Whatever the level, the render resolution drops by
  itself when frames get slow and creeps back up when they are calm, never below 85 % of the screen's own pixels (lower looks
  soft; Auto drops a quality level instead; while it is lowered the sharpening leans in a little harder) (switch off under Options: Adaptive resolution);
  the frame counter shows it next to the fps. The sky, fog, sun shadows (two cascades, snapped to the shadow map's
  texels), the HDR post passes (bloom of only the truly bright, tone curve and grade, vignette, sharpening, FXAA) and the quality tunables are in
  `src/atmosphere.js`, `src/shadows.js`, `src/post.js`, `src/gfx.js` and `src/quality.js`. No three.js add-ons are vendored.
- The ground is textured at every level from one 512 px detail tile (`src/terraintex.js`: tufts of grass blades seen from above, soil grain,
  rock cracks, tree crowns). High and Ultra use the splat shader; Low and Medium a light shader (`src/terrainmat.js`) that puts the tile over
  the baked ground colour and picks grass, soil or rock grain from that colour (Low reads it once, Medium twice and bumps the light with it).
  On slopes the splat shader reads the tile from the side as well (triplanar), so banks are not smeared into streaks. Castle stone has a
  per-texel grain; the far tree cards spread their leaf colours into the empty texels and raise their alpha down the mip chain, so the far
  forest keeps clean outlines. The fine relief of the ground fades as its texels shrink below a pixel (no pixel grain on the roads),
  bare rock has an 80 m layer of plates and gullies and hillsides one of tussocks, so faces and hills 50-500 m off keep their texture;
  trees keep off faces steeper than about 45 degrees (`src/scenery.js`), and the marsh's mist banks float clear of the ground (`src/weather.js`).
- The trees and the ground agree on where the rock is: `rockCover` in `src/terrain.js` is the bare rock the ground is drawn with at a spot (the
  baked colour's terms and the shaders' slope test, on the slope the far mesh is lit with). The mountain forest (`src/scenery.js`) stands only
  where it is low at the spot and round it, so the grey faces carry no lone trees; the solid trees beyond the play area that stand on rock are not
  drawn (`src/world.js`). The play area's own trees never move (they are solid): where one stands on the face of the wall, the ground round it,
  a little uphill of its foot, turns to forest floor (the canopy term), so a stand on the wall has its own patch of wood.
- The graphics are stylised low-poly made from procedural textures. They aren't Bannerlord-quality assets.
