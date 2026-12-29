// The Flood Line's scenes: the English original, who speaks, and Kit's calls. web/story-ja.mjs has the same shape in
// Japanese. What a scene changes belongs to the C night (src/line.c), not to these words.

/**
 * @typedef {object} Scene
 * @property {string} id
 * @property {string} title
 * @property {string[][]} [lines]
 * @property {string[][]} [fordLines]
 * @property {string[][]} [endings]
 * @property {string[]} options
 * @property {boolean} [heavy]
 * @property {string} [note]
 */
/**
 * Who speaks and where they stand (#131). Ada is in the hut with you only at ten; everybody else, and Ada
 * afterwards, is a voice on the wire.
 * @type {Record<string, import('./voices.mjs').Cast>}
 */
export const CAST = {
  Ada: { side: 'left', here: ['hut'] },
  Kit: { side: 'right', here: [] },
  You: { side: 'left', here: null },
};
/** Kit's calls over the voice wire while a leg runs, and the wire without her. @type {Record<string, string>} */
export const CALLS = {
  wire: 'The voice wire hums.',
  brake: 'Brake! It’s coming in too fast!',
  mark: 'It’s on my mark. Let it go.',
};
/** @type {Scene[]} */
export const SCENES = [
  {
    id: 'hut',
    title: 'The relay hut, ten at night',
    lines: [
      ['Ada', "Dam's talking. Hear it? That groan is the spillway gate."],
      [
        'Ada',
        "I've wound your cell past the red line. That's the last of the hut's charge, so don't waste it on me.",
      ],
      [
        'Ada',
        "One push to send a turn. One push to stop it. A third push is charge you haven't got.",
      ],
      [
        'Kit',
        "I'm on the catch arm at the weir, I've got my hand right on it, and if your turn comes in too fast I'll shout. You'll hear me. Everybody always hears me.",
      ],
    ],
    note: 'Hold → (Down the valley) to run the motor that way and ← to run it back. The motor takes a breath to spin up and to spin down. Bring the turn to the weir mark and let it stand still: the catch arm takes it and rings the bell.',
    options: ['Send the first turn'],
  },
  {
    id: 'stones',
    title: 'Two bells',
    lines: [
      [
        'Kit',
        "Weir bell rang! I heard it from here. The river's at the second stone, Ada. The second stone, and it hasn't stopped raining since six.",
      ],
      [
        'Kit',
        'The low road is full of carts. And the late bus brings the choir home over the ford at one. Mr Hale drives it, and he always takes the ford.',
      ],
      [
        'Ada',
        "The mill bell is a short run. The church bell is a long one, but the sexton has a crank. Ring his and he'll wind charge back to you.",
      ],
      ['Ada', "Pick one. The river won't wait for me to finish."],
    ],
    options: [
      'Ring the mill bell (short span)',
      'Ring the church bell (long span, the sexton cranks back)',
    ],
  },
  {
    id: 'bell',
    title: 'The bell',
    lines: [
      [
        'Kit',
        "It's ringing! They heard it, the carts are turning, the whole low road is turning up the hill past the quarry, I can see them going—",
      ],
      [
        'Kit',
        "I'm taking the cell out of my board. It's going in the line. Don't argue, Ada. I know you're going to argue.",
      ],
      ['Ada', "I wasn't going to argue."],
    ],
    note: "Kit's board cell goes into yours. With it, your cell is less likely to run dry once the night turns wet.",
    options: ["Take Kit's cell"],
  },
  {
    id: 'spill',
    title: 'The spillway',
    heavy: true,
    lines: [
      ['Ada', 'Stop talking, both of you. Listen.'],
      ['', 'Under the rain there is a new sound, wide and steady, like a road full of lorries.'],
      ['Ada', "The spillway's gone over."],
      ['Kit', 'They said it would hold till May. They stood on the bridge and said May!'],
      ['Ada', "Being right won't lower it, Kit."],
      [
        'Ada',
        "When the water reaches your door, your cell will bleed and the speed needle will shake. Get the next turn up to the gorge while you're still dry.",
      ],
    ],
    options: ['Send it back up to the gorge'],
  },
  {
    id: 'ford',
    title: 'One o’clock',
    heavy: true,
    lines: [
      [
        'Kit',
        "The late bus isn't back. Ada, it isn't back. Mr Hale always takes the ford, I told you he always takes it—",
      ],
      [
        'Ada',
        'The ford bell’s post is under the water line. A turn can reach it, but it has to sit on the arm until the bell has rung, and that arm is low in the water.',
      ],
      [
        'Ada',
        'Or ring the hill siren. Dry posts. The whole town hears it, and the line is still ours afterwards.',
      ],
      ['Kit', 'There are twenty-two kids on that bus.'],
      ['Ada', 'I can count, Kit.'],
    ],
    note: 'The ferry house connects its dry cell to the ford branch: it bypasses your leaking cell. The bell is farther away, and you must hold it ringing. The hill siren is a shorter run on your wet cell.',
    options: [
      'Send it down to the ford bell (past the water line, then hold it while the bell rings)',
      'Ring the hill siren (dry posts, the town hears it)',
    ],
  },
  {
    id: 'cut',
    title: 'The lower posts',
    heavy: true,
    lines: [
      [
        'Kit',
        "The siren's going, the whole hill can hear it. I can't see the ford road from here, I can't see anything past the— the posts. The posts below me are going over one after another, the arm's tipping, I can't—",
      ],
      ['', 'The line goes slack below the weir. The voice wire hums. Nobody shouts the brake.'],
      ['Ada', 'Bring the last one up to my arm. When it rings, I’ll come down.'],
      ['You', 'One push to send it. One push to stop it.'],
    ],
    fordLines: [
      [
        'Kit',
        "It's ringing under the water, Ada, I can hear it, it sounds like— the posts. The posts below me are going over one after another, the arm's tipping, I can't—",
      ],
      ['', 'The line goes slack below the weir. The voice wire hums. Nobody shouts the brake.'],
      ['Ada', 'Bring the last one up to my arm. When it rings, I’ll come down.'],
      ['You', 'One push to send it. One push to stop it.'],
    ],
    note: "Nobody reads the turn at the far end now: the speed needle shakes. Ada's old arm at the dam road jams under a fast turn, and a dry cell has no crank any more: the turn coasts off and Ada winds a fresh one at your last mark.",
    options: ['Carry the last turn up to the dam road'],
  },
  {
    id: 'dawn',
    title: 'First light',
    endings: [
      [
        'First light. The late bus is parked on the hill road with twenty-two coats drying over its seats.',
        'Mr Hale says he heard a bell where no bell should be, out in the brown water, and turned round at the ford.',
        'Ada comes down the dam road at five with her crank on her back.',
        'The ford bell went under with the lower posts. Kit sits on the bus step and asks who is going to cast another.',
      ],
      [
        'First light. The town spent the night on the hill, and the siren is still going because nobody has thought to stop it.',
        'The bus comes in at noon by the quarry road. Mr Hale waited all night in the chapel at the ford for a bell that never rang; the choir slept in the pews.',
        'Ada comes down the dam road at five with her crank on her back.',
        "Kit walks down the hill to meet the bus and doesn't say anything for a long time.",
      ],
    ],
    options: ['Start the night again'],
  },
];
