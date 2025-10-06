import { useState, useEffect, useRef, useCallback } from "react";
import "../css/payouts.css";

function Payouts() {
  const [state, setState] = useState({
    minBet: 10,
    maxBet: 200,
    timerDuration: 10,
    timeLeft: 0,
    currentBet: null as number | null,
    guess: "",
    message: "",
    roundActive: false,
    correctGuesses: 0,
    wrongGuesses: 0,
    continuousMode: false,
  });

  const {
    minBet,
    maxBet,
    timerDuration,
    timeLeft,
    currentBet,
    guess,
    message,
    roundActive,
    correctGuesses,
    wrongGuesses,
    continuousMode,
  } = state;

  const inputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState(String(timerDuration));

  // Timer effect
  useEffect(() => {
    if (!roundActive || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setState((prev) => {
        const newTime = prev.timeLeft - 1;
        if (newTime <= 0) {
          clearInterval(timer);
          checkAnswer(true);
          return { ...prev, timeLeft: 0 };
        }
        return { ...prev, timeLeft: newTime };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [roundActive, timeLeft]);

  /** Start a new round **/
  const startRound = useCallback(() => {
    const bet = Math.floor(Math.random() * (maxBet - minBet + 1)) + minBet;
    setState((prev) => ({
      ...prev,
      currentBet: bet,
      guess: "",
      message: "",
      timeLeft: prev.timerDuration,
      roundActive: true,
    }));

    setTimeout(() => inputRef.current?.focus(), 100);
  }, [minBet, maxBet]);

  /** Check answer **/
  const checkAnswer = useCallback((autoCheck = false) => {
    setState((prev) => {
      if (prev.currentBet === null) return prev;

      const correctValue = prev.currentBet * 1.5;
      const isCorrect = !autoCheck && parseFloat(prev.guess) === correctValue;

      return {
        ...prev,
        message: autoCheck
          ? `⏰ Time's up! Correct payout: ${correctValue}`
          : isCorrect
          ? "✅ Correct!"
          : `❌ Wrong! Correct payout: ${correctValue}`,
        roundActive: false,
        timeLeft: 0,
        correctGuesses: prev.correctGuesses + (isCorrect ? 1 : 0),
        wrongGuesses: prev.wrongGuesses + (!isCorrect ? 1 : 0),
      };
    });
  }, []);

  /** Handle numeric input changes **/
  const handleInputChange = (
    key: "minBet" | "maxBet" | "timerDuration" | "guess",
    value: string
  ) => {
    const numeric = parseInt(value, 10) || 0;
    setState((prev) => ({
      ...prev,
      [key]: key === "guess" ? value : numeric,
    }));
  };

  /** Handle submit **/
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roundActive) return;
    checkAnswer(false);
  };

  /** Update timer duration **/
  const handleTimerBlur = () => {
    const n = parseInt(inputValue, 10);
    if (!isNaN(n) && n > 0 && n < 100) {
      setState((prev) => ({
        ...prev,
        timerDuration: n,
        timeLeft: !roundActive ? n : prev.timeLeft,
      }));
      setInputValue(String(n));
    } else {
      setInputValue(String(timerDuration));
    }
  };

  /** Start/Stop continuous mode **/
  const toggleContinuous = () => {
    setState((prev) => ({
      ...prev,
      continuousMode: !prev.continuousMode,
    }));
  };

  // Auto-advance in continuous mode
  useEffect(() => {
    if (continuousMode && !roundActive) {
      const timeout = setTimeout(() => {
        startRound();
      }, 2000);
      return () => clearTimeout(timeout);
    }
  }, [continuousMode, roundActive, startRound]);

  return (
    <div className="payout-container">
      <p className="score">
        <span>✅ Correct: {correctGuesses}</span>
        <span>❌ Wrong: {wrongGuesses}</span>
        <span
          style={{
            color:
              correctGuesses + wrongGuesses > 0
                ? correctGuesses / (correctGuesses + wrongGuesses) >= 0.8
                  ? "green"
                  : correctGuesses / (correctGuesses + wrongGuesses) >= 0.5
                  ? "orange"
                  : "red"
                : "red",
          }}
        >
          {correctGuesses + wrongGuesses > 0
            ? (
                (correctGuesses / (correctGuesses + wrongGuesses)) *
                100
              ).toFixed(1)
            : "0.0"}
          %
        </span>
      </p>

      <div className="bet-row">
        <div className="input-group">
          <label>Min Bet</label>
          <input
            type="number"
            value={minBet}
            onChange={(e) => handleInputChange("minBet", e.target.value)}
            disabled={roundActive}
          />
        </div>
        <div className="input-group">
          <label>Max Bet</label>
          <input
            type="number"
            value={maxBet}
            onChange={(e) => handleInputChange("maxBet", e.target.value)}
            disabled={roundActive}
          />
        </div>
        <div className="timer-input-group">
          <label>Timer (seconds):</label>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={handleTimerBlur}
            maxLength={2}
            className="timer-input"
          />
        </div>
      </div>

      {currentBet !== null && (
        <div className="round-info">
          <div>
            Bet: <strong>{currentBet}</strong>
          </div>
          <div>
            Time Left: <strong>{timeLeft}s</strong>
          </div>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              inputMode="numeric"
              ref={inputRef}
              value={guess}
              onChange={(e) => handleInputChange("guess", e.target.value)}
              placeholder="Enter payout"
              disabled={!roundActive || timeLeft <= 0}
            />
          </form>
          {message && <div className="message">{message}</div>}
        </div>
      )}

      <div className="controls">
        <button
          onClick={startRound}
          className="btn"
          disabled={roundActive && timeLeft > 0}
        >
          Deal
        </button>
        <button onClick={toggleContinuous} className="btn toggle">
          {continuousMode ? "Stop Continuous Mode" : "Start Continuous Mode"}
        </button>
      </div>
    </div>
  );
}

export default Payouts;
