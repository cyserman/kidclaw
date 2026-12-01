/**
 * "Ask KidClaw" — tap-to-ask cards. These replace the open AI voice chat:
 * every answer is written ahead of time, fact-checked, and at most three sentences.
 * Add new cards here; never generate answers at runtime.
 */
export interface AskCard { emoji: string; question: string; answer: string; color: string; }

export const ASK_CARDS: AskCard[] = [
  { emoji: '🌤️', color: 'bg-sky-500', question: 'Why is the sky blue?', answer: 'Sunlight is made of all the colors mixed together. Tiny bits of air bounce the blue light all around the sky more than the other colors. So when we look up, we see blue!' },
  { emoji: '🌙', color: 'bg-indigo-500', question: 'Why does the Moon change shape?', answer: "The Moon doesn't really change shape! The Sun always lights up half of it. As the Moon travels around the Earth, we see different amounts of that bright side." },
  { emoji: '🌍', color: 'bg-emerald-500', question: 'Why do we have day and night?', answer: "The Earth spins like a top, one whole turn every day. When our side faces the Sun, it's daytime. When our side turns away from the Sun, it's night!" },
  { emoji: '☀️', color: 'bg-amber-500', question: 'How far away is the Sun?', answer: 'The Sun is about 93 million miles away. If you could drive a car there without stopping, it would take more than 100 years!' },
  { emoji: '⭐', color: 'bg-purple-500', question: 'What are stars made of?', answer: 'Stars are giant balls of super hot gas. They make their own light and heat. Our Sun is a star too!' },
  { emoji: '🍎', color: 'bg-rose-500', question: 'Why do things fall down?', answer: 'Gravity! The Earth pulls everything toward it. So when you let go of a ball, it falls to the ground.' },
  { emoji: '🌧️', color: 'bg-blue-500', question: 'Why does it rain?', answer: 'Clouds are made of tiny drops of water. When the drops bump together and get big and heavy, they fall down as rain!' },
  { emoji: '⚡', color: 'bg-yellow-500', question: 'What is thunder?', answer: 'Lightning heats the air super fast, and the air goes BOOM! That boom is thunder. When thunder roars, go indoors!' },
  { emoji: '✈️', color: 'bg-cyan-500', question: 'How do airplanes fly?', answer: 'Airplane wings are shaped so that when the plane goes fast, the air pushes the wings up. That push is called lift!' },
  { emoji: '🐋', color: 'bg-teal-500', question: 'What is the biggest animal ever?', answer: 'The blue whale! It is the biggest animal that has ever lived, even bigger than the biggest dinosaurs.' },
  { emoji: '🦴', color: 'bg-slate-500', question: 'How many bones do people have?', answer: 'Grown-ups have 206 bones! Babies are born with even more, and some of them join together as you grow.' },
  { emoji: '🍂', color: 'bg-orange-500', question: 'Why do leaves change color?', answer: 'In fall, trees stop making the green stuff in their leaves. When the green goes away, the yellow and orange colors show, and some leaves make red too!' },
  { emoji: '🌊', color: 'bg-blue-600', question: 'Why is the ocean salty?', answer: 'Rain washes tiny bits of salt out of rocks on land. Rivers carry that salt to the ocean, where it stays for a very long time!' },
  { emoji: '🧲', color: 'bg-red-500', question: 'Why do magnets stick?', answer: 'Magnets have an invisible pull called magnetism. It pulls on things made of iron, like paper clips and fridge doors!' },
  { emoji: '🚶', color: 'bg-lime-600', question: 'How big is the Earth?', answer: 'The Earth is so big that walking all the way around it would take almost a whole year, walking day and night without stopping!' },
  { emoji: '🐝', color: 'bg-yellow-600', question: 'What do bees do?', answer: 'Bees fly from flower to flower drinking sweet nectar. They carry pollen between flowers, which helps plants make fruit and seeds. And they turn nectar into honey!' },
  { emoji: '🐟', color: 'bg-sky-600', question: 'How do fish breathe?', answer: 'Fish breathe with gills! Gills take the air that is mixed into the water, so fish can breathe underwater.' },
  { emoji: '😴', color: 'bg-violet-500', question: 'Why do we need sleep?', answer: 'Sleep helps your body grow and your brain remember what you learned. Kids your age need about 9 to 12 hours of sleep every night.' },
  { emoji: '🦕', color: 'bg-green-600', question: 'What were dinosaurs?', answer: 'Dinosaurs were animals that lived millions of years ago. Birds today are actually related to dinosaurs!' },
  { emoji: '🌈', color: 'bg-pink-500', question: 'How is a rainbow made?', answer: 'When sunshine shines through raindrops, the light splits into colors: red, orange, yellow, green, blue, and purple!' },
];
