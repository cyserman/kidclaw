/**
 * Offline question bank. Every answer is fact-checked; the FIRST option is always correct
 * and options are shuffled at play time. Keep options short — they ride on driving-game blocks.
 */
export type Subject = 'Geography' | 'Stars' | 'Math' | 'Phonics' | 'Physics';

export interface BankQuestion {
  question: string;
  options: [string, string, string, string]; // options[0] is the right answer
}

export const QUESTIONS: Record<Subject, BankQuestion[]> = {
  Geography: [
    { question: 'Which is the biggest ocean?', options: ['Pacific', 'Atlantic', 'Indian', 'Arctic'] },
    { question: 'How many continents are there?', options: ['7', '5', '9', '3'] },
    { question: 'Which continent do we live on?', options: ['North America', 'Africa', 'Asia', 'Europe'] },
    { question: 'What is the capital of the United States?', options: ['Washington DC', 'New York', 'Los Angeles', 'Chicago'] },
    { question: 'Which is the biggest state?', options: ['Alaska', 'Texas', 'California', 'Montana'] },
    { question: 'Which is the smallest state?', options: ['Rhode Island', 'Delaware', 'Texas', 'Ohio'] },
    { question: 'What do we call land with water all around it?', options: ['Island', 'Mountain', 'Desert', 'Valley'] },
    { question: 'Which is the coldest continent?', options: ['Antarctica', 'Africa', 'Australia', 'South America'] },
    { question: 'Which state has volcanoes that are still bubbling?', options: ['Hawaii', 'Kansas', 'Ohio', 'Iowa'] },
    { question: 'What shape is the Earth?', options: ['A ball', 'Flat', 'A cube', 'A cone'] },
  ],
  Stars: [
    { question: 'What is the closest star to Earth?', options: ['The Sun', 'The Moon', 'Mars', 'North Star'] },
    { question: 'How many planets go around our Sun?', options: ['8', '5', '10', '12'] },
    { question: 'Which planet do we live on?', options: ['Earth', 'Mars', 'Jupiter', 'Venus'] },
    { question: 'What is the biggest planet?', options: ['Jupiter', 'Earth', 'Mars', 'Mercury'] },
    { question: 'Which planet is called the Red Planet?', options: ['Mars', 'Venus', 'Saturn', 'Neptune'] },
    { question: 'Which planet has big, bright rings?', options: ['Saturn', 'Mars', 'Earth', 'Mercury'] },
    { question: 'What travels around the Earth every month?', options: ['The Moon', 'The Sun', 'Jupiter', 'Saturn'] },
    { question: 'What do astronauts wear in space?', options: ['A spacesuit', 'Pajamas', 'A raincoat', 'Swim trunks'] },
    { question: 'Which planet is closest to the Sun?', options: ['Mercury', 'Earth', 'Neptune', 'Mars'] },
    { question: 'When can we see the stars best?', options: ['At night', 'At noon', 'At lunch', 'After breakfast'] },
  ],
  Math: [
    { question: 'What is 2 plus 2?', options: ['4', '3', '5', '6'] },
    { question: 'What is 5 plus 3?', options: ['8', '7', '9', '6'] },
    { question: 'What is 10 take away 4?', options: ['6', '5', '7', '4'] },
    { question: 'What number comes after 19?', options: ['20', '18', '21', '10'] },
    { question: 'How many legs does a spider have?', options: ['8', '6', '4', '10'] },
    { question: 'What is double 6?', options: ['12', '10', '66', '8'] },
    { question: 'How many sides does a triangle have?', options: ['3', '4', '5', '6'] },
    { question: 'What is 3 groups of 2?', options: ['6', '5', '8', '4'] },
    { question: 'Which number is the biggest?', options: ['100', '10', '50', '99'] },
    { question: 'What is 7 plus 7?', options: ['14', '13', '15', '77'] },
  ],
  Phonics: [
    { question: 'What sound does the letter B make?', options: ['buh', 'sss', 'mmm', 'tuh'] },
    { question: 'Which word starts with the sss sound?', options: ['Sun', 'Moon', 'Car', 'Dog'] },
    { question: 'Which word rhymes with cat?', options: ['Hat', 'Dog', 'Sun', 'Cup'] },
    { question: 'What letter does Dog start with?', options: ['D', 'B', 'G', 'P'] },
    { question: 'Which word rhymes with star?', options: ['Car', 'Moon', 'Tree', 'Bus'] },
    { question: 'How many sounds are in the word cat? c, a, t.', options: ['3', '2', '4', '1'] },
    { question: 'What letter does Moon start with?', options: ['M', 'N', 'W', 'O'] },
    { question: 'Which word starts like Fish?', options: ['Fox', 'Pig', 'Cow', 'Hen'] },
    { question: 'What sound does the letter T make?', options: ['tuh', 'buh', 'mmm', 'sss'] },
    { question: 'Which word rhymes with bug?', options: ['Rug', 'Bed', 'Cat', 'Sun'] },
  ],
  Physics: [
    { question: 'What pulls things down to the ground?', options: ['Gravity', 'Wind', 'Magic', 'Light'] },
    { question: 'Does a marble roll faster down a steep ramp or a flat one?', options: ['Steep ramp', 'Flat ramp', 'Same speed', 'It stays put'] },
    { question: 'What sticks to a magnet?', options: ['Paper clip', 'Crayon', 'Banana', 'Sock'] },
    { question: 'What slows a rolling ball down on the carpet?', options: ['Friction', 'Light', 'Sound', 'Color'] },
    { question: 'Which one floats in water?', options: ['Rubber duck', 'Rock', 'Coin', 'Key'] },
    { question: 'What happens when you drop a ball?', options: ['It falls', 'It floats up', 'It vanishes', 'It freezes'] },
    { question: 'What melts ice?', options: ['Heat', 'Cold', 'Darkness', 'Shadows'] },
    { question: 'What do we need to see in a dark room?', options: ['Light', 'Sound', 'Water', 'Air'] },
    { question: 'A push or a pull is called a...', options: ['Force', 'Color', 'Shape', 'Number'] },
    { question: 'Which one is the heaviest?', options: ['Bowling ball', 'Feather', 'Leaf', 'Bubble'] },
  ],
};

export interface PlayQuestion { question: string; options: string[]; correctAnswer: number; }

/** Shuffle a bank question's options and remember where the right one landed. */
export function toPlay(q: BankQuestion): PlayQuestion {
  const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
  return { question: q.question, options: order.map(i => q.options[i]), correctAnswer: order.indexOf(0) };
}

/** Deals questions without repeats until the subject's deck runs out, then reshuffles. */
export function makeDealer() {
  const decks: Partial<Record<Subject, BankQuestion[]>> = {};
  return (subject: Subject): PlayQuestion => {
    if (!decks[subject] || decks[subject]!.length === 0) decks[subject] = [...QUESTIONS[subject]].sort(() => Math.random() - 0.5);
    return toPlay(decks[subject]!.pop()!);
  };
}
