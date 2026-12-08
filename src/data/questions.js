export const CATEGORIES = ['Space', 'Mythology', 'Sports', 'Anime', 'Entertainment'];
export const POINTS = [100, 150, 200, 250, 300];
export const WRONG_PTS = [10, 20, 30, 40, 50];
export const CAT_COLORS = {
  Space: '#00f3ff',
  Mythology: '#7000ff',
  Sports: '#39ff14',
  Anime: '#ff007f',
  Entertainment: '#ffea00',
};
export const CAT_ICONS = {
  Space: '★',
  Mythology: '⬡',
  Sports: '◉',
  Anime: '◆',
  Entertainment: '▶',
};
export const CAT_CSS = {
  Space: 'cat-space',
  Mythology: 'cat-myth',
  Sports: 'cat-sports',
  Anime: 'cat-anime',
  Entertainment: 'cat-Entertainment',
};
export const TEAM_COLORS = ['#00f3ff', '#ff007f', '#39ff14', '#ffea00', '#7000ff', '#ff8c00'];

export const INITIAL_QUESTIONS = {
  Space: [
    { q: 'Which is the hottest planet in our solar system?', a: 'Venus' },
    { q: 'While Earth is accompanied by a single moon, its neighbor Mars is orbited by a different number of natural satellites. How many moons does the Red Planet have?', a: 'Two' },
    { q: 'What is the name of the only moon in the solar system known to have a fully developed, thick atmosphere', a: 'Titan' },
    { q: "Voyager 1 officially entered interstellar space when it crossed this theoretical boundary, where the Sun's solar wind is finally stopped by the cosmic medium. Name this boundary.", a: 'The Heliopause' },
    { q: "If you compress the Earth to the size of a marble, it will collapse into a black hole. What is the specific term for the radius at which an object's escape velocity equals the speed of light?", a: 'Schwarzschild radius' },
  ],
  Mythology: [
    { q: 'In Christian tradition, who is the mother of Jesus?', a: 'Mary (Virgin Mary)' },
    { q: 'In Greek mythology, who rules the Underworld and is the brother of Zeus?', a: 'Hades' },
    { q: 'Pleased by Kunti\'s exceptional devotion and hospitality, Durvasa Maharshi granted her a powerful boon. What was this boon?', a: 'A divine mantra that allowed her to invoke any god and bear a child' },
    { q: 'In Egyptian Mythology, the Sun God Ra travels through the underworld (Duat) each night in his solar barque. What is the name of the serpent he must defeat each night to ensure sunrise?', a: 'Apophis (Apep)' },
    { q: 'Goddess Chinnamasta is depicted holding her own severed head while drinking her own blood. She stands atop two copulating figures. Name them.', a: 'Rati and Kamadeva (the god of love and his consort, representing desire)' },
  ],
  Sports: [
    { q: 'In this board game, the ultimate objective is achieved when the king is trapped with no legal moves to escape an attack. What is this situation called?', a: 'Checkmate' },
    { q: 'In badminton, when the score reaches 20-20, players must win by two consecutive points.What is this situation called?', a: 'Deuce' },
    { q: 'In basketball, if a player finishes a game with double-digit numbers in three different categories—such as 25 points, 11 rebounds, and 10 assists—what is the specific, hyphenated term for this impressive statistical milestone?', a: 'A Triple-Double' },
    { q: "Red Bull Racing's RB19 in 2023 won 21 of 22 races. Name the one race they did NOT win, who won it?", a: 'The 2023 Singapore GP — won by Carlos Sainz (Ferrari).' },
    { q: 'In a brutally one-sided 2001 World Cup qualifier, Australia defeated American Samoa 31-0. What Australian forward set an international record by scoring 13 of those goals in a single match? ', a: 'Archie Thompsons' },
  ],
  Anime: [
    { q: 'What iconic item does Luffy always wear on his head?', a: 'Straw hat' },
    { q: 'This Studio Ghibli film follows a young girl named Chihiro who becomes trapped in a mysterious spirit world and must work in a bathhouse to rescue her parents who have been turned into pigs. What is this anime?', a: 'Spirited Away' },
    { q: 'In the Heavens Arena(Hunter X Hunter), Gon and Killua are physically pushed back from entering the 200th floor by Hisoka\'s malicious aura. Who is the messy-haired, untucked-shirt martial arts master who steps in to teach them the fundamentals of Nen so they can pass? ', a: 'Wing' },
    { q: 'In the world of Dororo, Hyakkimaru\'s biological father gave his life away to demons, but another man spent his life giving it back. This former doctor provided Hyakkimaru with his iconic prosthetic limbs and a second chance at existence. Name this \'Father of Prosthetics\'?', a: 'Jukai' },
    { q: 'In Mononoke (2007, not the Ghibli film), the Medicine Seller defeats Mononoke by learning their Form, Truth, and this third element. Name it.', a: 'Reason (Kotowari) — Form (Katachi), Truth (Makoto), Reason (Kotowari)' },
  ],
  Entertainment: [
    { q: 'Which legendary film franchise takes place at the iconic Hogwarts School of Witchcraft and Wizardry?', a: 'Harry Potter' },
    { q: 'Forged from a thousand swords, the Iron Throne is the ultimate prize in what hit fantasy series?', a: 'Game of Thrones' },
    { q: "In No Country for Old Men, what method does Anton Chigurh often use to decide his victims'fate?", a: 'Coin toss' },
    { q: 'Who voiced Darth Vader in the original Star Wars trilogy?', a: 'James Earl Jones' },
    { q: 'Which 1958 film by Akira Kurosawa heavily influenced George Lucas while creating Star Wars, especially Which 1958 Akira Kurosawa film influenced George Lucas when he made Star Wars (notably its point-of-view and some plot elements)? in storytelling perspective and structure?', a: 'The Hidden Fortress' },
  ],
};

export const createQuestions = () => structuredClone(INITIAL_QUESTIONS);
