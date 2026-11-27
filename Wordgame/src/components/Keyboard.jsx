const keyboardRows = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["Enter", "z", "x", "c", "v", "b", "n", "m", "Backspace"],
];

function Keyboard({ usedKeys, onKeyPress }) {
  return (
    <div className="keyboard">
      {keyboardRows.map((row, index) => (
        <div className="keyboard-row" key={index}>
          {row.map((key) => (
            <button
              key={key}
              className={`key ${usedKeys[key] || ""} ${
                key === "Enter" || key === "Backspace"
                  ? "wide"
                  : ""
              }`}
              onClick={() => onKeyPress(key)}
            >
              {key === "Backspace" ? "⌫" : key.toUpperCase()}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

export default Keyboard;