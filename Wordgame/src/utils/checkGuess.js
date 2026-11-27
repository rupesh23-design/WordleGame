export function checkGuess(guess, answer) {
  const result = Array(5).fill(null);
  const letterCounts = {};

  for (const letter of answer) {
    letterCounts[letter] = (letterCounts[letter] || 0) + 1;
  }

  // Correct letters
  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) {
      result[i] = {
        letter: guess[i],
        status: "correct",
      };

      letterCounts[guess[i]]--;
    }
  }

  // Wrong position letters
  for (let i = 0; i < 5; i++) {
    if (result[i]) continue;

    const letter = guess[i];

    if (letterCounts[letter] > 0) {
      result[i] = {
        letter,
        status: "present",
      };

      letterCounts[letter]--;
    } else {
      result[i] = {
        letter,
        status: "absent",
      };
    }
  }

  return result;
}