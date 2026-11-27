import { useState, useEffect, useCallback, useRef } from "react";
import "./App.css";

const WORDS = "about above actor adult after again agent agree ahead alarm album alert alike alive allow alone along alter among angle angry apple apply arena argue arise armor arrow aside asset avoid awake award aware bacon badge baker basic beach beard begin being below bench berry black blade blame blank blast blaze bleak blend bless blind block blood bloom board boast bonus boost booth brain brake brave bread break brick bride brief bring broad brown brush build bunch burst cabin cable camel candy carry catch cause chain chair chalk charm chart chase cheap check cheek cheer chess chest chief child chill choir chord civic claim clash class clean clear clerk click cliff climb clock close cloth cloud coach coast color couch could count court cover crack craft crane crash crawl crazy cream creek crisp cross crowd crown crush curve cycle daily dairy dance death delay dense depth diary dirty dozen draft drain drama dream dress drift drink drive eager early earth eight elite empty enemy enjoy enter equal error essay event every exact exist extra faint fairy faith false fancy fault feast fence fever fiber field fifth fifty fight final first flame flash fleet flesh float flock flood floor flour fluid focus force forge forth forty forum frame fresh front frost fruit fully giant given glass globe glory glove grace grade grain grand grant grape graph grass grave great green greet grief grill group grown guard guess guest guide habit happy harsh heart heavy hello hence honey honor horse hotel house human humor ideal image imply index inner input issue ivory jelly jewel joint judge juice knife knock known label labor large laser later laugh layer learn lease least leave legal lemon level light limit linen liver lobby local lodge logic loose lucky lunch magic major maple march match maybe mayor meant medal media melon mercy merge merit metal meter might minor mixed model money month moral motor mount mouse mouth movie music naive nasty naval nerve never newly night noble noise north novel nurse ocean offer often olive onion opera orbit order other ought outer owner paint panel paper party pasta patch pause peace pearl pedal penny phase phone photo piano piece pilot pitch pizza place plain plane plant plate plaza point polar pound power press price pride prime print prior prize proof proud prove pulse punch pupil queen query quest quick quiet quite quote radar radio raise rally ranch range rapid ratio reach react ready realm rebel refer relax reply rider ridge rifle right rigid river roast robot rocky rough round route royal rural salad sauce scale scare scene scope score scout screw sense serve seven shade shake shape share sharp sheep sheet shelf shell shift shine shirt shock shore short shout shown sight silly since sixth sixty skill sleep slice slide slope small smart smell smile smoke snake solar solid solve sorry sound south space spare spark speak speed spell spend spice spike spine split spoke sport spray squad stack staff stage stair stake stamp stand stare start state steam steel steep steer stern stick still stock stone stood store storm story stove strap straw strip stuck study stuff style sugar suite sunny super surge swamp swear sweat sweet swift swing sword table taste teach tenth thank theme there thick thief thing think third those three throw thumb tiger tight timer title toast today token tooth topic torch total touch tough towel tower toxic trace track trade trail train trait trash treat trend trial tribe trick troop truck truly trunk trust truth tulip twice twist ultra uncle under union unity until upper upset urban usage usual valid value vapor vault venue verse video vigor villa vinyl virus visit vital vivid vocal voice voter wagon waist waste watch water weave weigh weird whale wheat wheel where which while white whole whose width witch woman world worry worth would wound wrist write wrong yacht young youth zebra".split(" ");

const KEY_ROWS = ["qwertyuiop", "asdfghjkl", "*zxcvbnm#"];
const RANK = { miss: 0, near: 1, hit: 2 };
const pick = () => WORDS[Math.floor(Math.random() * WORDS.length)];

// Two-pass scoring so repeated letters are handled the way Wordle does it.
function scoreGuess(guess, target) {
  const result = Array(5).fill("miss");
  const left = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === target[i]) result[i] = "hit";
    else left[target[i]] = (left[target[i]] || 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] !== "hit" && left[guess[i]] > 0) {
      result[i] = "near";
      left[guess[i]]--;
    }
  }
  return result;
}

// ---- Hook: all game state and rules -------------------------------------
function useWordle() {
  const [target, setTarget] = useState(pick);
  const [guesses, setGuesses] = useState([]); // [{ word, result }]
  const [current, setCurrent] = useState("");
  const [status, setStatus] = useState("playing"); // playing | revealing | won | lost
  const [message, setMessage] = useState("Guess the five-letter word");
  const [shake, setShake] = useState(0); // counter: remounts the row so the animation replays
  const [shaking, setShaking] = useState(false);
  const [stats, setStats] = useState({ won: 0, played: 0, streak: 0 });
  const timer = useRef(null);

  const onKey = useCallback(
    (key) => {
      if (status !== "playing") return;
      if (key === "Backspace") return setCurrent((c) => c.slice(0, -1));
      if (key === "Enter") {
        if (current.length < 5) {
          setShake((n) => n + 1);
          setShaking(true);
          setTimeout(() => setShaking(false), 450);
          return setMessage("Not enough letters");
        }
        const result = scoreGuess(current, target);
        setGuesses((g) => [...g, { word: current, result }]);
        setCurrent("");
        setMessage("");
        setStatus("revealing");
        // wait for the flip animation (5 tiles x 280ms) before deciding the outcome
        timer.current = setTimeout(() => {
          const won = current === target;
          const lost = !won && guesses.length + 1 === 6;
          if (won || lost) {
            setStats((s) => ({
              played: s.played + 1,
              won: s.won + (won ? 1 : 0),
              streak: won ? s.streak + 1 : 0,
            }));
            setMessage(won ? "You got it!" : `The word was “${target.toUpperCase()}”`);
            setStatus(won ? "won" : "lost");
          } else {
            setStatus("playing");
          }
        }, 5 * 280 + 300);
        return;
      }
      if (/^[a-z]$/.test(key)) setCurrent((c) => (c.length < 5 ? c + key : c));
    },
    [status, current, target, guesses.length]
  );

  const reset = useCallback(() => {
    clearTimeout(timer.current);
    setTarget(pick());
    setGuesses([]);
    setCurrent("");
    setStatus("playing");
    setMessage("Guess the five-letter word");
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  // best result seen for each letter, used to color the keyboard
  const keyStates = {};
  guesses.forEach(({ word, result }) =>
    [...word].forEach((ch, i) => {
      const cur = keyStates[ch];
      if (cur === undefined || RANK[result[i]] > RANK[cur]) keyStates[ch] = result[i];
    })
  );

  return { guesses, current, status, message, shake, shaking, stats, keyStates, onKey, reset };
}

// ---- Hook: physical keyboard --------------------------------------------
function useKeyboard(handler, enabled) {
  useEffect(() => {
    if (!enabled) return;
    const down = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === "Enter" || k === "Backspace" || /^[a-z]$/.test(k)) {
        if (k === "Enter") e.preventDefault();
        handler(k);
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [handler, enabled]);
}

// ---- Components ---------------------------------------------------------
function Row({ word = "", result, shake, revealing }) {
  const letters = word.padEnd(5, " ");
  return (
    <div className={"wl-row" + (shake ? " wl-shake" : "")}>
      {[...letters].map((ch, i) => {
        const filled = ch.trim() !== "";
        const cls = ["wl-tile"];
        if (filled && !result) cls.push("wl-filled");
        if (result) cls.push(result[i]);
        if (result && revealing) cls.push("wl-flip");
        return (
          <div
            key={i}
            className={cls.join(" ")}
            style={result && revealing ? { animationDelay: `${i * 280}ms`, transitionDelay: `${i * 280 + 250}ms` } : undefined}
          >
            {filled ? ch : ""}
          </div>
        );
      })}
    </div>
  );
}

function Keyboard({ onKey, keyStates }) {
  return (
    <div className="wl-kb">
      {KEY_ROWS.map((r) => (
        <div className="wl-kr" key={r}>
          {[...r].map((ch) => {
            const key = ch === "*" ? "Enter" : ch === "#" ? "Backspace" : ch;
            const wide = ch === "*" || ch === "#";
            return (
              <button
                key={ch}
                className={"wl-key" + (wide ? " wide" : "") + (keyStates[key] ? " " + keyStates[key] : "")}
                aria-label={key === "Backspace" ? "Delete" : key}
                onClick={() => onKey(key)}
              >
                {key === "Enter" ? "Enter" : key === "Backspace" ? "⌫" : key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const { guesses, current, status, message, shake, shaking, stats, keyStates, onKey, reset } = useWordle();
  useKeyboard(onKey, status === "playing");

  const rows = [];
  for (let i = 0; i < 6; i++) {
    const g = guesses[i];
    if (g) {
      rows.push(<Row key={i} word={g.word} result={g.result} revealing={i === guesses.length - 1 && status !== "playing" ? true : i === guesses.length - 1} />);
    } else if (i === guesses.length) {
      // changing the key remounts the row, which replays the shake animation
      rows.push(<Row key={`cur-${shake}`} word={current} shake={shaking} />);
    } else {
      rows.push(<Row key={i} />);
    }
  }

  return (
    <div className="wl-app">
      <header className="wl-head">
        <h1>Five Letters</h1>
        <span className="wl-stats">
          Won {stats.won} of {stats.played} · streak {stats.streak}
        </span>
      </header>
      <div className="wl-msg" role="status" aria-live="polite">{message}</div>
      <div className="wl-board">{rows}</div>
      {(status === "won" || status === "lost") && (
        <button className="wl-again" onClick={reset} autoFocus>Play again</button>
      )}
      <Keyboard onKey={onKey} keyStates={keyStates} />
    </div>
  );
}