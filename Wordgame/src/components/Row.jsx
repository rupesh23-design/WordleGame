import Tile from "./Tile";

function Row({ guess, currentGuess }) {
  if (guess) {
    return (
      <div className="row">
        {guess.map((tile, index) => (
          <Tile
            key={index}
            letter={tile.letter}
            status={tile.status}
          />
        ))}
      </div>
    );
  }

  if (currentGuess) {
    const letters = currentGuess.split("");

    return (
      <div className="row">
        {letters.map((letter, index) => (
          <Tile key={index} letter={letter} />
        ))}

        {Array.from({ length: 5 - letters.length }).map(
          (_, index) => (
            <Tile key={`empty-${index}`} letter="" />
          )
        )}
      </div>
    );
  }

  return (
    <div className="row">
      {Array.from({ length: 5 }).map((_, index) => (
        <Tile key={index} letter="" />
      ))}
    </div>
  );
}

export default Row;