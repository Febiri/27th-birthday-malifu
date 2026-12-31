/**
 * ============================================================================
 * MALEFU KHASAKE · 27TH BIRTHDAY — CENTRAL CONTENT CONFIG
 * ============================================================================
 * Customize any message, quiz question, VR sky note, VR photo memory,
 * prayer captions, promise cards, or the 27 reasons deck right here.
 * ============================================================================
 */

export const BIRTHDAY_CONFIG = {
  recipientName: 'Malefu',
  recipientFullName: 'Malefu Khasake',
  monogram: 'MK',
  age: 27,

  welcome: {
    eyebrow: 'Private Edition · For Malefu Khasake · Moratuoa oa ka',
    title: 'Letsatsi le Monate la Tsoalo, Malefu',
    subtitle:
      'I built a private little universe just for you. No rushing, no skipping ahead—every step unlocks the next surprise.',
    gatekeeperButton: 'Confirm Identity: I am Malefu, the Birthday Queen',
  },

  questions: [
    {
      id: 1,
      question:
        'Identity check first: How dangerously gorgeous and unforgettable is Malefu Khasake as she steps into 27?',
      options: [
        'Mildly cute on a good day',
        '10/10 Main Character & Certified Queen',
        'Ask me after breakfast',
        'Classified information',
      ],
      correctIndex: 1,
      wrongMessage:
        'Nice try with the humility, Malefu! False modesty is illegal on your 27th birthday. Straight back to Question 1!',
    },
    {
      id: 2,
      question:
        'Be honest: When your boyfriend says "tell me if you need anything," what happens when dessert enters the chat?',
      options: [
        'I politely decline every single time',
        'My second dessert stomach wakes up immediately',
        'I only look at the menu for research',
        'I forget how spoons work',
      ],
      correctIndex: 1,
      wrongMessage:
        'Caught! Your second dessert stomach has been scientifically documented. Resetting you back to Question 1!',
    },
    {
      id: 3,
      question:
        'Official tech-boyfriend math check: Turning 27 means Malefu is now:',
      options: [
        'Ready for a rocking chair',
        '21 with 6 iconic years of glow, grace & wisdom',
        'Too grown for birthday surprises',
        'Still 18 in spirit only',
      ],
      correctIndex: 1,
      wrongMessage:
        'Error 404: Wrong math detected! 21 + 6 years of unmatched radiance is the only valid answer. Back to Question 1!',
    },
    {
      id: 4,
      question:
        'Final security lock: Who is the proudest, luckiest guy alive getting to love and pray over you at 27?',
      options: [
        'Your favorite coffee barista',
        'Your tech boyfriend who built this world for you',
        'An AI algorithm',
        'The neighborhood cat',
      ],
      correctIndex: 1,
      wrongMessage:
        'Replaced by a barista on your birthday?! My developer heart demands a reboot. Back to Question 1!',
    },
  ],

  celebration: {
    title: 'Make a Wish, Moratuoa (Malefu)',
    subtitle:
      'Blow gently into your phone mic—or tap each flickering flame—to blow out your 27th candles.',
    candleCount: 5,
    enterWorldButton: 'Enter Your World →',
  },

  vrWorld: {
    introToast:
      'Look all around you to read your 4 notes, see our framed memories, and find the Golden Star.',
    goldenStarHint: 'Tap the Golden Star for My Prayer for You',
    messages: [
      {
        id: 'msg-front',
        position: '0 1.95 -6.4',
        rotation: '0 0 0',
        tag: 'CHAPTER 27',
        title: 'Dear Malefu',
        body: 'May year twenty-seven feel softer, brighter, and kinder to your heart than any year before.',
      },
      {
        id: 'msg-right',
        position: '5.5 2.0 -0.6',
        rotation: '0 -84 0',
        tag: 'YOUR RADIANCE',
        title: 'My Favorite Light',
        body: 'No matter the distance between us, your smile still lights up my whole sky.',
      },
      {
        id: 'msg-back-left',
        position: '-3.6 2.05 4.8',
        rotation: '0 144 0',
        tag: 'SO PROUD OF YOU',
        title: 'Every Step You Take',
        body: 'I am endlessly proud of the woman you are becoming—graceful, strong, and deeply loved.',
      },
      {
        id: 'msg-left',
        position: '-5.6 1.95 0.4',
        rotation: '0 94 0',
        tag: 'ALWAYS YOURS',
        title: 'Malefu Khasake',
        body: 'Today and every tomorrow, you never walk alone. My prayers and heart are always with you.',
      },
    ],
    // 6 Floating Framed Memories (5 photos + 1 video) on the exact same 6.4m circle at 45° diagonals (1.8m gap from every note)
    memories: [
      {
        id: 'mem-1',
        src: '/photos/memory-1.png',
        position: '4.53 2.05 -4.53',
        rotation: '0 -45 0',
        caption: 'Step by Step Together',
      },
      {
        id: 'mem-2',
        src: '/photos/memory-2.png',
        position: '-4.53 2.05 -4.53',
        rotation: '0 45 0',
        caption: 'Us, Worth Celebrating',
      },
      {
        id: 'mem-3',
        src: '/photos/memory-3.png',
        position: '4.53 2.05 4.53',
        rotation: '0 -135 0',
        caption: 'Stunning at Twenty-Seven',
      },
      {
        id: 'mem-4',
        src: '/photos/memory-4.mp4',
        position: '-4.53 2.05 4.53',
        rotation: '0 135 0',
        caption: 'My Favorite Moment',
      },
      {
        id: 'mem-5',
        src: '/photos/memory-5.png',
        position: '4.53 5.0 -4.53',
        rotation: '18 -45 0',
        caption: 'Moratuoa oa ka',
      },
      {
        id: 'mem-6',
        src: '/photos/memory-6.png',
        position: '-4.53 5.0 -4.53',
        rotation: '18 45 0',
        caption: 'Pelo ea ka',
      },
    ],
  },

  prayer: {
    eyebrow: 'Step 5 · Spoken Over You',
    title: 'My 27th Birthday Prayer for Malefu',
    subtitle:
      'Hold your phone close, press play, and receive every word I prayed over your 27th year.',
    playButtonLabel: 'Play My Prayer for You',
    unlockButtonLabel: 'Open Your Final Keepsake →',
    // Timed captions / blessings that softly rotate while your prayer plays
    blessings: [
      'May peace guard your mind and joy fill every morning of 27.',
      'May every closed door make way for grace bigger than you imagined.',
      'May your heart always feel deeply cherished, protected, and celebrated.',
      'May this year crown all your quiet hard work with unmistakable favor.',
      'Molimo a u hlohonolofatse, pelo ea ka.',
    ],
  },

  finale: {
    eyebrow: 'Happy 27th Birthday, Malefu Khasake · Ke u rata haholo',
    title: 'To Your Brightest Chapter Yet',
    message:
      'Thank you for walking through every little surprise I built for you. Keep this app on your phone whenever you want to blow out your candles, step back beneath our aurora sky, or hear my prayer over your life again.',
    promisesHeading: '3 Promises Waiting for Us',
    promisesHint: 'Scratch the brushed gold foil or tap each card to reveal.',
    promises: [
      {
        id: 'promise-1',
        tag: 'Promise I',
        title: 'Our Unhurried Celebration Dinner',
        description:
          'Candlelight, your favorite meal, dessert ordered first, and zero distractions—just celebrating you turning 27.',
      },
      {
        id: 'promise-2',
        tag: 'Promise II',
        title: 'Golden Hour Drive & Your Playlist',
        description:
          'Windows down, your favorite songs playing loud, and laughing until the whole sky turns violet.',
      },
      {
        id: 'promise-3',
        tag: 'Promise III',
        title: '27 Reasons I Adore You',
        description:
          'Random voice prayers, thoughtful dates, and me cheering louder than anyone else for every dream you chase this year.',
      },
    ],
    reasonsHeading: '27 Reasons I Love Malefu',
    reasons27: [
      'The warmth in your smile the moment you feel genuinely happy.',
      'How effortlessly kind you are, even when nobody is watching.',
      'Your laugh—still my favorite sound on any difficult day.',
      'The gentle strength you carry through every single season.',
      'How deeply you care about the people you love.',
      'The way your eyes light up talking about what excites you.',
      'Your honesty, grace, and quiet wisdom.',
      'How safe and calm it feels just talking with you.',
      'Your playful sense of humor that catches me off guard.',
      'The elegance you bring into every room you walk into.',
      'How hard you work toward the life you are building.',
      'Your patience and softness even on busy days.',
      'The way you notice the smallest thoughtful details.',
      'Your faith and the beauty of your heart.',
      'How you inspire me to build, grow, and become better.',
      'Your unmistakable main-character aura.',
      'The comfort of hearing your voice at the end of a long day.',
      'How unapologetically you love dessert.',
      'Your resilience—you always rise brighter than before.',
      'The sincerity in every prayer and good wish you speak.',
      'Your curiosity and excitement for little adventures.',
      'How you make ordinary moments feel worth remembering.',
      'Your loyalty and the way you stand by the people you love.',
      'The glow you carry into year twenty-seven.',
      'Every inside joke only the two of us understand.',
      'How proud I am to call you mine.',
      'Because there is genuinely nobody else like Malefu Khasake.',
    ],
  },

  audio: {
    birthdaySongPath: '/audio/birthday-song.mp3',
    prayerVoiceNotePath: '/audio/prayer-voice-note.ogg',
  },
};
