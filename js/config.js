/* ==========================================================================
   THE LITTLE THINGS  -  EVERYTHING YOU MIGHT WANT TO CHANGE LIVES HERE
   ========================================================================== */
window.CONFIG = {

  /* ---------- LOGIN (a playful gate, NOT real security) ----------
     Stored as a SHA-256 fingerprint, not as text. README.md shows how to change it. */
  login: { key: 'cb69e21a0ccc31db6b8a9b3ad63fc7b0461cce4a44eb525606ff123b76bde34b' },

  saveKey: 'little-things-save-v3',

  /* ---------- NAMES ---------- */
  names: { her: 'Her', you: 'You', cat: 'Itsy' },

  /* ---------- PUZZLE SOLUTIONS ----------
     If you change a solution, the matching clue changes with it
     (calendar, receipt and journal are drawn from these values).          */
  puzzles: {
    bookOrder: ['cup', 'cat', 'moon', 'heart'],
    bookNote: ['Our story has four keepsakes.', 'Find them all, then pull our books', 'in the order it happened:', 'something warm, something furry,', 'the night sky... and then my heart.'],
    boxDate: { day: 21, month: 6 },              // our first date. Tin box code is DDMM  ->  2106
    boxDateLabel: 'our first date',
    coffee: { milk: 'oat', sugar: 1, topping: 'cinnamon' }, // milk: oat|dairy|none   topping: cinnamon|cocoa|cream|none
    coatButtons: 3                               // which coat hides the beans: 2, 3 or 4
  },

  /* ---------- OUR FOUR MEMORIES (the bookshelf puzzle) ----------
     The order they must be pulled in is puzzles.bookOrder above.          */
  memories: {
    cup:   { text: 'We met for coffee in Powai.',            where: 'a cup sleeve on the desk' },
    cat:   { text: 'We played with cats in Versova.',        where: 'a polaroid at Itsy\'s spot' },
    moon:  { text: 'You dropped me home under the moon.',    where: 'a little card on the window sill' },
    heart: { text: 'I gave you my heart when we kissed.',    where: 'a heart note tucked into the album' }
  },

  /* ---------- HER JOURNAL (the coffee page is written from puzzles.coffee) ---------- */
  journal: [
    { title: '21st June', lines: ['Our first date.', "I was nervous, but meeting you felt like I\'d known you all my life.", 'I still think about it more than I let on.'] },
    { title: 'Rules of a good coffee', coffee: true },
    { title: 'About Itsy', lines: ['She naps in her spot all evening.', 'If anyone squeals, she bolts and hides somewhere dark.', 'Something feathery AND wiggly brings her out.', 'No snack, no cuddle. She will not be picked up hungry.'] },
    { title: 'Do not read', lines: ['I am not REALLY that angry.', 'That photo just means a lot to me.', 'If he fixes it, he may be forgiven.'] }
  ],

  /* ---------- OBJECT POSITIONS IN THE ROOM (canvas is 1600 x 900) ---------- */
  room: {
    bookshelf:  { x: 40,   y: 215 },
    calendar:   { x: 355,  y: 215 },
    desk:       { x: 300,  y: 420 },
    window:     { x: 625,  y: 80  },
    frame:      { x: 990,  y: 170 },
    wardrobe:   { x: 1345, y: 165 },
    bed:        { x: 640,  y: 390 },
    girl:       { x: 800,  y: 318 },
    album:      { x: 1030, y: 572 },
    nightstand: { x: 1205, y: 500 },
    rug:        { x: 520,  y: 755 },
    catcorner:  { x: 230,  y: 705 }
  },

  /* ---------- INVENTORY ITEMS ---------- */
  items: {
    piece1:  { name: 'Torn photo (A)', look: 'A torn corner. Someone\'s sleeve, a bit of sky. There must be more.' },
    piece2:  { name: 'Torn photo (B)', look: 'A torn piece. That\'s definitely an orange ear.' },
    piece3:  { name: 'Torn photo (C)', look: 'A torn piece. Picnic blanket. We were so smug that day.' },
    piece4:  { name: 'Torn photo (D)', look: 'A torn piece. Someone\'s very happy chin.' },
    photo:   { name: 'Restored photo', look: 'The two of us, a picnic, and {cat}. On the back: "21st June. Our first date. Keep forever."' },
    handle:  { name: 'Filter handle', look: 'The metal handle thingy from the coffee machine. Clean and sun-warmed.' },
    beans:   { name: 'Good coffee beans', look: 'The label says "NOT FOR GUESTS". Am I a guest? Apparently not.' },
    mug:     { name: 'Cat mug', look: 'Her mug. No other mug is acceptable. This is law.' },
    water:   { name: 'Water carafe', look: 'Fresh water. Coffee is mostly this, which feels like a scam.' },
    coffee:  { name: 'Cup of coffee', look: 'Still steaming. Did I make it right?' },
    torch:   { name: 'Tiny torch', look: 'For reading under the blanket. Or finding fugitives.' },
    ribbon:  { name: 'Red ribbon', look: 'Long, wiggly, irresistible to a certain someone.' },
    feather: { name: 'Feather on a stick', look: 'A feather glued to a chopstick. Needs something wiggly.' },
    toy:     { name: 'Feather teaser', look: 'Feather + ribbon. {cat}\'s favourite thing in the universe.' },
    treats:  { name: 'Cat treats', look: '"DIET treats." {cat} has opinions about the word diet.' },
    cat:     { name: '{cat}', look: 'Warm, orange, completely unapologetic.' }
  },

  /* Item + item. Anything not listed here fails. */
  combos: [ { a: 'feather', b: 'ribbon', gives: 'toy', say: 'A ribbon, a feather... I have built the ultimate cat weapon.' } ],
  comboFail: ['These two don\'t seem to belong together.', 'Nope. Not even love can combine those.', 'I tried. They want to see other items.'],

  /* ---------- LEVELS ---------- */
  objectives: ['Repair her photo album', 'Make her coffee', 'Find {cat}', 'Earn a kiss'],

  /* ---------- DIALOGUE & CHARACTER REACTIONS ---------- */
  text: {
    tutorial: {
      title: 'Uh oh. Your girlfriend is mad at you.',
      story: 'Something is clearly wrong. You\'ll have to figure out what happened and find a way to make her happy.',
      mission: 'YOUR MISSION: Make your girlfriend happy.',
      how: 'Explore the room, inspect objects, collect items and combine things to solve puzzles.',
      hint: 'Don\'t forget to check the Hint Panel if you get stuck!',
      hintHow: 'Tap "\u{1F4A1} Hint" at the top right and it will nudge you to your next step.',
      button: 'Okay, let me fix this'
    },
    calendarNote: 'A date with a heart: "our first date". Day and month... that could open something.',

    // His first thought on looking closely at each place
    enter: {
      nightstand: 'Her side of the bed. Three hair ties, one lamp, zero of my missing chargers. Suspicious.',
      bookshelf: 'She judges people by their bookshelves. I passed once. Barely.',
      desk: 'Her desk. A to-do list, a calendar, and a receipt older than some of my shirts.',
      wardrobe: 'The wardrobe. Half of this used to be my hoodies. They have been legally adopted.',
      window: 'She likes this window at night. I like watching her like it.',
      frame: 'Crooked. She will not notice for a week, then blame me.',
      underbed: 'Under the bed, where matching socks go to retire.',
      rug: 'She picked this rug. I said "it\'s a rug". We did not speak for an hour.',
      catcorner: '{cat}\'s spot. Nicer than anything I own.',
      coffee: 'The coffee corner. Sacred ground. Do not improvise.'
    },
    // Tap the same thing again for the next line
    thoughts: {
      coats: ['Her clothes smell like her. Focus!', 'I am inspecting for clues. Purely clues. I am not hugging the coat.', 'That one looks better on her. They all do.', 'She has twelve jackets and is always cold.', 'If anyone asks, I did not just sniff a sleeve.'],
      polaroids: ['Proof that we go places. Proof that I blink in every second photo.', 'She looks happy in these. I would like that face back, please.'],
      clock: ['Four o\'clock. It has been four o\'clock for weeks. She says it is "aesthetic".', 'Time flies when you are in trouble. Apparently not on this clock.'],
      shelf: ['A plant, some books, a candle. She calls it a vibe. I call it a fire hazard. Quietly.', 'She waters that plant and talks to it. It gets nicer messages than I do.'],
      sign: ['"home is you". Okay. Ow. My heart.', 'She wrote that. I am going to be normal about it. (I am not.)'],
      cork: ['Red string. Either a mood board or she is building a case against me.', 'I see a heart pinned up. I choose to believe it is about me.'],
      slippers: ['Tiny slippers. How does a whole angry person fit in those?', 'Still warm. She has not been mad for long. There is hope.'],
      yarn: ['{cat}\'s yarn. The only one in this house allowed to unravel.', 'I once tried to roll this back up. {cat} has not forgiven me either.'],
      plants: ['This plant is thriving. It has clearly never forgotten anything important.', 'Hello, plant. Put in a good word for me.'],
      lamp: ['That warm light she likes. Everything looks softer in it. Even her frown.'],
      sillplant: ['A little plant with a great view. Living the dream.'],
      sillcandle: ['Cinnamon candle. So that is why she always smells like a bakery.']
    },
    pet: ['Prrrrr.', 'Mrrp! (Chin. Do the chin.)', '*slow blink*'],
    petThought: ['A slow blink. That is cat for "you may stay".', 'Softer than I remember. Do not tell her I said I missed this.', 'Forty seconds of purring. A personal best.'],
    play: ['{cat} pounces! The ribbon never stood a chance.', 'She backflips. Almost. We will say she backflipped.', 'She catches it, holds it, and looks at me like I am the toy.'],
    feed: ['Nom nom nom. "Diet" treats, gone in four seconds.', 'She eats one, then checks my pockets for the rest.', 'Crunch. Purr. Crunch. I am now her favourite person. Temporarily.'],

    // Small affectionate moments (tap her). Optional: none of these change the story.
    // cold = album broken, thaw = album fixed, worried = Itsy missing, happy = all is well
    her: {
      labels: { pat: 'Head pat', compliment: 'Compliment', hand: 'Hold hand', hug: 'Hug' },
      compliments: ['You look really pretty when you concentrate.', 'I like your face. Even this version of it.', 'You make this room feel like home.', 'I still get nervous around you sometimes.'],
      // Each line: [what she says, her face, effect ('heart', 'huff' or 'shy'), his thought]
      pat: {
        cold: [['Did you just... pat me? I am FURIOUS. Furious people do not get patted.', 'annoyed', 'huff', 'Noted. Hand retrieved, all fingers intact.'], ['Try that again and I keep the hand.', 'unimpressed', 'huff']],
        thaw: [['Careful, you will mess up my hair. ...You can do it once more.', 'curious', 'shy'], ['Mm. Fine. That is allowed.', 'warmer', 'heart']],
        worried: [['Not now... okay, a little. It helps.', 'warmer', 'shy', 'Find {cat}. Then pat more.']],
        happy: [['Again. Slower. I did not say stop.', 'love', 'heart'], ['I am basically {cat} now. Scratch behind the ear.', 'veryhappy', 'heart']]
      },
      compliment: {
        cold: [['Flattery. Bold strategy. My album is still broken.', 'unimpressed', 'huff'], ['Mhm. Say that again after you fix things.', 'annoyed', 'huff']],
        thaw: [['...Stop it. I am trying to stay annoyed.', 'curious', 'shy'], ['Smooth. Suspiciously smooth. Continue.', 'warmer', 'shy']],
        worried: [['That is sweet. Tell me again when {cat} is home.', 'warmer', 'shy']],
        happy: [['You are such a sap. I love it. Do another.', 'love', 'heart'], ['I know. But I like hearing it from you.', 'veryhappy', 'heart']]
      },
      hand: {
        cold: [['*pulls her hand away and sits on it*', 'annoyed', 'huff', 'Her hand has gone into witness protection.'], ['Hands are for people who have fixed my album.', 'unimpressed', 'huff']],
        thaw: [['*lets you take one finger. Just the one.*', 'curious', 'shy', 'One finger. We are practically married.'], ['Your hands are warm. Unfair.', 'warmer', 'heart']],
        worried: [['*holds on tight* She is fine, right? Tell me she is fine.', 'curious', 'shy', 'She is fine. I will make sure of it.']],
        happy: [['*laces her fingers through yours and does not let go*', 'love', 'heart'], ['Mine now. You can have it back on Tuesday.', 'veryhappy', 'heart']]
      },
      hug: {
        cold: [['Absolutely not. Arms back to yourself, sir.', 'annoyed', 'huff', 'Too soon. Way too soon.'], ['I will hug this pillow instead. It has never upset me.', 'unimpressed', 'huff']],
        thaw: [['Not yet. ...Ask me again in a bit.', 'curious', 'shy'], ['*leans in for exactly two seconds* That did not count.', 'warmer', 'heart']],
        worried: [['*hugs you and hides her face* Find my baby, please.', 'curious', 'heart', 'On it. Right after this. Maybe one more second.']],
        happy: [['*tackles you* You are never escaping this.', 'love', 'heart'], ['Stay. Just like this. Five more minutes.', 'veryhappy', 'heart']]
      }
    },

    intro: [['her', 'Hmph.', 'annoyed'], ['you', 'She\'s upset. She keeps glancing at that photo album. I should look.']],
    // Clicking on her, by level (0 = album, 1 = coffee, 2 = cat)
    talk: [
      [['her', 'I\'m not upset. This is my normal furious face.'], ['her', 'One page of my album is empty. ONE. The best one.'], ['her', 'If you\'re going to stand there, at least look for it.']],
      [['her', 'I\'d commit small crimes for a coffee right now.'], ['her', 'No, I\'m not telling you how I like it. You should know.'], ['her', 'Check around. I leave evidence.']],
      [['her', '{cat} isn\'t answering. {cat} ALWAYS answers to dinner.'], ['her', 'Her bowl is over there. Please look?'], ['her', 'If she\'s gone out the window I\'ll cry. Then blame you.']]
    ],
    albumFirst: [['her', 'Don\'t. It\'s ruined. Our first date photo, 21st June, tore and the pieces went... everywhere.', 'annoyed'], ['you', 'Four torn pieces. Somewhere in this room. I can do this.']],
    albumDone: [['her', 'Oh! You found that?', 'surprised'], ['her', '...You even taped it straight. Who ARE you?', 'curious'], ['her', '*yawns* Don\'t get cocky. A coffee would help your case.']],
    coffeeEarly: [['her', 'That\'s... coffee. Thanks?'], ['her', 'It isn\'t MY coffee though.']],
    coffeeWrong: {
      milkDairy: 'Cow milk? Do you want me to be dramatic AND gassy?',
      milkNone: 'Black coffee. Bold. Wrong, but bold.',
      sugarMore: 'I can hear my teeth filing a complaint.',
      sugarLess: 'This tastes like an exam result. Bitter.',
      topping: 'So close. But what is THAT on top?'
    },
    coffeeDone: [['her', '*sip*'], ['her', 'Wait... you remembered how I like it?', 'surprised'], ['her', 'Okay. That was nice. Annoyingly nice.'], ['her', 'EEE, it\'s PERFECT!', 'love'], ['cat', 'MRRROW!'], ['her', 'Oh no. {cat} was napping right there and my squeal sent her running!', 'surprised']],
    catDone: [['her', 'MY BABY! Where were you?!', 'surprised'], ['cat', 'Mrrp.'], ['her', 'You found her. You actually found her.', 'veryhappy'], ['you', 'She was in the wardrobe. Sitting on your favourite jumper.'], ['her', 'As is her right.']],
    finale: [['her', 'My photo. My coffee. My cat.'], ['her', 'Okay... maybe you\'re not completely hopeless.'], ['her', 'Come here, you.', 'love']],
    afterKiss: 'Stay a bit. The cat and I insist.',
    wrongGift: {
      default: 'What am I supposed to do with that?',
      piece: 'A quarter of a memory? I want the whole thing.',
      mug: 'An empty mug. You\'re testing me.',
      water: 'Hydration is lovely. It is not an apology.',
      treats: 'Did you just offer me DIET cat treats?',
      toy: 'Are you... trying to get me to chase that?',
      beans: 'Do you expect me to crunch them?',
      torch: 'Why are you interrogating me?'
    },
    catWrong: { default: '{cat} sniffs it and looks personally insulted.', treats: '{cat} reads the word "diet" and retreats further.' },
    final: { title: 'Mission accomplished!', sub: 'She\'s happy. The cat is smug. You got the kiss.' }
  }
};
