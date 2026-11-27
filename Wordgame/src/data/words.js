export const WORDS = [
  "apple",
  "brave",
  "crane",
  "dream",
  "earth",
  "flame",
  "grape",
  "house",
  "light",
  "plant",
  "react",
  "smile",
  "train",
  "water",
  "zebra",
  "bread",
  "chair",
  "cloud",
  "dance",
  "heart",
];

export function getRandomWord() {
  const randomIndex = Math.floor(Math.random() * WORDS.length);
  return WORDS[randomIndex];
}