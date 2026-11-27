import { useState, useCallback } from "react";
import { checkGuess } from "../utils/checkGuess";

const WORD_LENGTH = 5;
const MAX_TURNS = 6;

export function useWordle(answer) {
  const [turn, setTurn] = useState(0);
  const [currentGuess, setCurrentGuess] = useState("");
  const [guesses, setGuesses] = useState(Array(MAX_TURNS).fill(null));
  const [isCorrect, setIsCorrect] = useState(false);
  const [usedKeys, setUsedKeys] = useState({});
  const [message, setMessage] = useState("");

  const isGameOver = isCorrect || turn >= MAX_TURNS;

  const submitGuess = useCallback(() => {
    if (isGameOver) return;

    if (currentGuess.length !== WORD_LENGTH) {
      setMessage("Enter 5 letters!");
      return;
    }

    const result = checkGuess(currentGuess, answer);

    setGuesses((prev) => {
      const updated = [...prev];
      updated[turn] = result;
      return updated;
    });

    setUsedKeys((prev) => {
      const updated = { ...prev };

      result.forEach(({ letter, status }) => {
        const priority = {
          absent: 1,
          present: 2,
          correct: 3,
        };

        if (
          !updated[letter] ||
          priority[status] > priority[updated[letter]]
        ) {
          updated[letter] = status;
        }
      });

      return updated;
    });

    if (currentGuess === answer) {
      setIsCorrect(true);
      setMessage("Congratulations! You won!");
    } else if (turn === MAX_TURNS - 1) {
      setMessage(`Game over! The word was ${answer.toUpperCase()}`);
    } else {
      setMessage("");
    }

    setTurn((prev) => prev + 1);
    setCurrentGuess("");
  }, [currentGuess, answer, turn, isGameOver]);

  const handleKeyup = useCallback(
    (key) => {
      if (isGameOver) return;

      if (key === "Enter") {
        submitGuess();
        return;
      }

      if (key === "Backspace") {
        setCurrentGuess((prev) => prev.slice(0, -1));
        setMessage("");
        return;
      }

      if (
        /^[a-zA-Z]$/.test(key) &&
        currentGuess.length < WORD_LENGTH
      ) {
        setCurrentGuess((prev) => prev + key.toLowerCase());
        setMessage("");
      }
    },
    [currentGuess, submitGuess, isGameOver]
  );

  return {
    turn,
    currentGuess,
    guesses,
    isCorrect,
    isGameOver,
    usedKeys,
    message,
    handleKeyup,
  };
}