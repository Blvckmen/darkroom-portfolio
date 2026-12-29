/* ------------------------------------------------------------------
   This is the only file you need to edit.

   Three rules:
   1. Keep words inside the 'quotes'. If your words contain ' use "double quotes".
   2. Keep the comma at the end of each line.
   3. If the page stops working, undo your last change. It is nearly always a missing comma or quote.

   Nell Ashby is made up. Replace every word, and every photo, with your own.

   Darkroom portfolio template.
   Copyright (c) 2026 Daniel Obeng, danielobeng.dev. MIT licence.
------------------------------------------------------------------- */
window.PORTFOLIO = {

  // Your name develops on the first sheet of paper, one word per line.
  // For a different split, use | : 'Ana Maria|Lopez'
  name: 'Nell Ashby',
  intro: 'I photograph wild places and the animals that live near them.',
  start: 'See the prints',
  // The photo behind your name. A dark one works best.
  cover: 'photos/wave.jpg',

  // Each group of photos hangs together on the line. Put your strongest first.
  //
  //   id      a short word with no spaces, different for each. It's also the link: yoursite.com/#water
  //   name    what the group is called
  //   text    a sentence or two about it
  //   photos  your pictures, in order. For each one:
  //             file    where it is. About 1600 pixels on the long side is plenty
  //             title   its name
  //             alt     what it shows, for people who can't see it
  //             note    a short line, such as the place or year. You can leave it out
  //             credit  whose photo it is, if it isn't yours
  series: [
    {
      id: 'water',
      name: 'Water',
      text: 'Early mornings beside water, waiting for it to go still or to do the opposite.',
      photos: [
        { file: 'photos/rock.jpg', title: 'Low tide', alt: 'A dark rock standing in wet sand, with its whole reflection below it', credit: 'Rosan Harmens' },
        { file: 'photos/lake.jpg', title: 'Two horizons', alt: 'Snowy hills across a lake so still that they appear twice', credit: 'Justin Luebke' },
        { file: 'photos/wave.jpg', title: 'Inside', alt: 'The inside of a breaking wave, curling over', credit: 'Tim Marshall' },
        { file: 'photos/fjord.jpg', title: 'First frost', alt: 'Mountains with thin snow reflected in dark water', credit: 'Pierre Bouillot' },
      ],
    },
    {
      id: 'stone',
      name: 'Stone',
      text: 'Rock and sand look still, until you stay for a whole day and watch the light move.',
      photos: [
        { file: 'photos/canyon.jpg', title: 'The way through', alt: 'A narrow bright gap between smooth canyon walls', credit: 'Joe Gardner' },
        { file: 'photos/dunes.jpg', title: 'Two people', alt: 'Two tiny figures walking under enormous sand dunes', credit: 'Lionello DelPiccolo' },
        { file: 'photos/shaft.jpg', title: 'Noon', alt: 'A beam of light falling into a sandstone canyon', credit: 'Justin Luebke' },
        { file: 'photos/peak.jpg', title: 'Clearing', alt: 'Cloud lifting off a jagged mountain', credit: 'Rosan Harmens' },
      ],
    },
    {
      id: 'weather',
      name: 'Weather',
      text: 'The best days are the ones most people stay in for.',
      photos: [
        { file: 'photos/ridge.jpg', title: 'Four ridges', alt: 'Mist lying between dark ridges of trees', credit: 'Frances Gunn' },
        { file: 'photos/forest.jpg', title: 'Ten minutes later', alt: 'A forest fading into fog', credit: 'Mark Asthoff' },
        { file: 'photos/tower.jpg', title: 'Fourteenth floor', alt: 'A tower block against a heavy sky', credit: 'Dmitrii Medvedev' },
        { file: 'photos/ice.jpg', title: 'What is left', alt: 'A glacier under low cloud, above a valley of broken rock', credit: 'Vincent Burkhead' },
      ],
    },
    {
      id: 'neighbours',
      name: 'Neighbours',
      text: 'Portraits, taken the way I would take anybody’s.',
      photos: [
        { file: 'photos/hen.jpg', title: 'Margaret', alt: 'A pale hen in profile against black', credit: 'John Towner' },
        { file: 'photos/dog.jpg', title: 'Good listener', alt: 'A dog looking up out of the dark', credit: 'Brandon Day' },
        { file: 'photos/leopard.jpg', title: 'Coming down', alt: 'A leopard climbing down a tree towards the camera', credit: 'Hidde Rensink' },
        { file: 'photos/tiger.jpg', title: 'Not today', alt: 'A tiger lying on a rock, looking straight at the camera', credit: 'Nick Karvounis' },
      ],
    },
  ],

  about: {
    title: 'Hello, I’m Nell',
    text: [
      'I learned to print in a cupboard under the stairs, and I still make every print myself.',
      'I sell prints in editions of twenty, and take on a few commissions each year for magazines and charities.',
    ],
    facts: { Based: 'In the hills', Prints: 'Made to order', Next: 'Free from May' },
    email: 'nell@example.com',
    links: [{ name: 'Instagram', url: 'https://www.instagram.com/' }],
  },

  // A small link in the menu to the person who designed this template. Set to false to remove it.
  credit: true,
};
