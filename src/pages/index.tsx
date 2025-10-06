import { useCallback, useEffect, useRef, useState } from "react";
import "../App.css";
import { cardAssets } from "../assets/Cards.ts";
const suits = ["clubs", "diamonds", "hearts", "spades"];
const ranks = ["ace", "2", "3", "4", "5", "6", "7", "8", "9", "10"];

function getRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function handTotals(cards: { rank: string; suit: string }[]): number[] {
  let total = 0;
  let aces = 0;

  for (const card of cards) {
    switch (card.rank) {
      case "jack":
      case "queen":
      case "king":
        total += 10;
        break;
      case "ace":
        aces += 1;
        total += 1;
        break;
      default:
        total += parseInt(card.rank, 10);
        break;
    }
  }

  const totals = [total];
  if (aces > 0 && total + 10 <= 21) totals.push(total + 10);
  return totals;
}

type BlackjackState = {
  cards: { rank: string; suit: string }[];
  answer: string;
  timeLeft: number;
  message: string;
  continuousMode: boolean;
  correctGuesses: number;
  partialCount: number;
  wrongGuesses: number;
  totalScore: number;
  totalQuestions: number;
  handActive: boolean;
};

function Index() {
  const [state, setState] = useState<BlackjackState>({
    cards: [],
    answer: "",
    timeLeft: 0,
    message: "",
    continuousMode: false,
    correctGuesses: 0,
    partialCount: 0,
    wrongGuesses: 0,
    totalScore: 0,
    totalQuestions: 0,
    handActive: false,
  });

  const {
    cards,
    answer,
    timeLeft,
    message,
    continuousMode,
    correctGuesses,
    wrongGuesses,
    partialCount,
    totalScore,
    totalQuestions,
    handActive,
  } = state;

  const [timerLength, setTimerLength] = useState(10);
  const [inputValue, setInputValue] = useState(String(timerLength));
  const inputRef = useRef<HTMLInputElement>(null);

  const dealTwoCards = () => {
    const c1 = { rank: getRandom(ranks), suit: getRandom(suits) };
    const c2 = { rank: getRandom(ranks), suit: getRandom(suits) };

    setState((prev) => ({
      ...prev,
      cards: [c1, c2],
      answer: "",
      message: "",
      timeLeft: timerLength,
      handActive: true,
    }));

    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const hit = () => {
    if (cards.length === 0) return;
    const newCard = { rank: getRandom(ranks), suit: getRandom(suits) };
    setState((prev) => ({
      ...prev,
      cards: [...prev.cards, newCard],
      answer: "",
      message: "",
      timeLeft: timerLength,
    }));
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  function calculatePoints(answer: string, correctValues: number[]) {
    const guesses = answer
      .split(/[\s,;-]+/)
      .map((g) => parseInt(g, 10))
      .filter((g) => !isNaN(g));

    const uniqueGuesses = Array.from(new Set(guesses));
    const matches = uniqueGuesses.filter((g) =>
      correctValues.includes(g)
    ).length;

    if (matches === correctValues.length) return 1;
    if (matches > 0) return 0.5;
    return 0;
  }

  const isHandFinished = (cards: { rank: string; suit: string }[]) => {
    const totals = handTotals(cards);
    return Math.max(...totals) >= 21;
  };

  // Advance to next hand/card in continuous mode
  const advanceContinuous = useCallback(() => {
    setTimeout(() => {
      setState((prev) => {
        // If hand is finished, deal new hand
        if (prev.cards.length === 0 || isHandFinished(prev.cards)) {
          const c1 = { rank: getRandom(ranks), suit: getRandom(suits) };
          const c2 = { rank: getRandom(ranks), suit: getRandom(suits) };
          return {
            ...prev,
            cards: [c1, c2],
            answer: "",
            message: "",
            timeLeft: timerLength,
            handActive: true,
          };
        } else {
          // Otherwise, add a card
          const newCard = { rank: getRandom(ranks), suit: getRandom(suits) };
          return {
            ...prev,
            cards: [...prev.cards, newCard],
            answer: "",
            message: "",
            timeLeft: timerLength,
            handActive: true,
          };
        }
      });
      setTimeout(() => inputRef.current?.focus(), 100);
    }, 1200); // 1.2s delay for user to see result
  }, [timerLength]);

  const checkAnswer = useCallback(
    (forceWrong = false) => {
      const correctValues = handTotals(cards).filter((t) => t <= 21);

      const validAnswers =
        correctValues.length === 0
          ? handTotals(cards)
          : correctValues.includes(21) && cards.length === 2
          ? [21]
          : correctValues;

      const points = forceWrong ? 0 : calculatePoints(answer, validAnswers);

      setState((prev) => ({
        ...prev,
        totalScore: +(prev.totalScore + points).toFixed(2),
        totalQuestions: prev.totalQuestions + 1,
        correctGuesses: prev.correctGuesses + (points === 1 ? 1 : 0),
        partialCount: prev.partialCount + (points === 0.5 ? 1 : 0),
        wrongGuesses: prev.wrongGuesses + (points === 0 ? 1 : 0),
        message:
          points === 1
            ? `✅ Perfect! (${validAnswers.join(" or ")})`
            : points === 0.5
            ? `⚡ Partial. It was ${validAnswers.join(" or ")}`
            : timeLeft === 0
            ? `⏱️ Time ran out! Correct answer was ${validAnswers.join(" or ")}`
            : `❌ Wrong! It was ${validAnswers.join(" or ")}`,
        timeLeft: 0,
        handActive: false,
      }));

      // If continuous mode, advance after short delay
      if (continuousMode) {
        advanceContinuous();
      }
    },
    [answer, cards, timeLeft, continuousMode, advanceContinuous]
  );

  useEffect(() => {
    if (!state.handActive) return;

    if (timeLeft <= 0) {
      if (answer === "") checkAnswer(true);
      return;
    }

    const timer = setInterval(() => {
      setState((prev) => ({ ...prev, timeLeft: prev.timeLeft - 1 }));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, answer, checkAnswer, state.handActive]);

  // When continuous mode is toggled ON, start first hand if not active
  useEffect(() => {
    if (continuousMode && !handActive) {
      advanceContinuous();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [continuousMode]);

  useEffect(() => {
    if (!state.handActive) return; // do nothing if no active round

    if (timeLeft <= 0) {
      // Timer ran out, mark wrong if no answer
      if (answer === "") checkAnswer(true);
      return;
    }

    const timer = setInterval(() => {
      setState((prev) => ({ ...prev, timeLeft: prev.timeLeft - 1 }));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, answer, checkAnswer, state.handActive]);

  const handleTimerBlur = () => {
    const n = parseInt(inputValue, 10);
    if (!isNaN(n) && n > 0 && n < 100) {
      setTimerLength(n);
    } else {
      setInputValue(String(timerLength));
    }
  };

  return (
    <div className="blackjack-container">
      <p className="score">
        <span>✅ Correct: {correctGuesses}</span>
        <span>⚡ Partial: {partialCount}</span>
        <span>❌ Wrong: {wrongGuesses}</span>
        <span
          style={{
            color:
              totalQuestions > 0
                ? totalScore / totalQuestions >= 0.8
                  ? "green"
                  : totalScore / totalQuestions >= 0.5
                  ? "orange"
                  : "red"
                : "red",
          }}
        >
          {totalQuestions > 0
            ? ((totalScore / totalQuestions) * 100).toFixed(1)
            : "0.0"}
          %
        </span>
      </p>

      <div className="cards-area">
        {cards.length > 0 &&
          cards.map((c, i) => (
            <img
              key={i}
              src={cardAssets[`${c.rank}_of_${c.suit}`] || "/cards/back.png"}
              alt={`${c.rank} of ${c.suit}`}
              className="card-img"
            />
          ))}
      </div>

      <div className="main-container">
        <div className="info">
          {timeLeft > 0 && <p className="timer">⏱️ {timeLeft}s</p>}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              checkAnswer();
            }}
          >
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              pattern="[0-9,]*"
              value={answer}
              onChange={(e) => {
                const filtered = e.target.value.replace(/[^0-9,]/g, "");
                setState((prev) => ({ ...prev, answer: filtered }));
              }}
              disabled={timeLeft <= 0}
              placeholder="Enter total(s)"
              className="answer-input"
            />
          </form>

          {message && (
            <p
              className="message"
              style={{
                textAlign: "center",
                fontWeight: "600",
                fontSize: "18px",
                padding: "4px 4cqw",
                borderRadius: "6px",
                backgroundColor: "#f0f0f0",
                color: message.includes("Perfect")
                  ? "green"
                  : message.includes("Partial")
                  ? "orange"
                  : message.includes("Wrong") ||
                    message.includes("Time ran out")
                  ? "red"
                  : "black",
                marginTop: "10px",
              }}
            >
              {message}
            </p>
          )}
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

        <div className="controls">
          <div className="button-row">
            {cards.length > 0 &&
              Math.max(...handTotals(cards)) < 21 &&
              !continuousMode && (
                <button onClick={hit} className="btn">
                  Add Card
                </button>
              )}
            {!continuousMode && (
              <button onClick={dealTwoCards} className="btn">
                Deal Cards
              </button>
            )}
          </div>
          <button
            onClick={() =>
              setState((prev) => ({
                ...prev,
                continuousMode: !prev.continuousMode,
              }))
            }
            className="btn toggle"
          >
            {continuousMode ? "Stop Continuous Mode" : "Start Continuous Mode"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Index;
