import { useState, useEffect, useCallback } from "react";

const EMOJIS = [
  "🐶",
  "🐱",
  "🐭",
  "🐹",
  "🐰",
  "🦊",
  "🐻",
  "🐼",
  "🐨",
  "🐯",
  "🦁",
  "🐸",
  "🐵",
  "🐔",
  "🦆",
  "🦉",
  "🦋",
  "🐢",
  "🦎",
  "🐙",
];

const DIFFICULTIES = {
  Easy: { pairs: 6, cols: 3, time: 120 },
  Medium: { pairs: 10, cols: 4, time: 90 },
  Hard: { pairs: 16, cols: 4, time: 60 },
};

function createDeck(pairs) {
  const emojis = EMOJIS.slice(0, pairs);
  const deck = [...emojis, ...emojis].map((emoji, i) => ({
    id: i,
    emoji,
    flipped: false,
    matched: false,
  }));
  return deck.sort(() => Math.random() - 0.5);
}

export default function MemoryGame() {
  const [diff, setDiff] = useState(null);
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);
  const [bestScore, setBestScore] = useState({});
  const [canFlip, setCanFlip] = useState(true);

  const config = diff ? DIFFICULTIES[diff] : null;

  useEffect(() => {
    if (!running || timeLeft <= 0) {
      if (running && timeLeft <= 0) setLost(true);
      return;
    }
    const t = setInterval(() => setTimeLeft((n) => n - 1), 1000);
    return () => clearInterval(t);
  }, [running, timeLeft]);

  const startGame = (d) => {
    setDiff(d);
    const cfg = DIFFICULTIES[d];
    setCards(createDeck(cfg.pairs));
    setFlipped([]);
    setMoves(0);
    setMatches(0);
    setTimeLeft(cfg.time);
    setRunning(true);
    setWon(false);
    setLost(false);
    setCanFlip(true);
  };

  const flipCard = useCallback(
    (id) => {
      if (!canFlip || !running) return;
      const card = cards.find((c) => c.id === id);
      if (!card || card.flipped || card.matched) return;

      const newFlipped = [...flipped, id];
      setCards((cs) =>
        cs.map((c) => (c.id === id ? { ...c, flipped: true } : c)),
      );
      setFlipped(newFlipped);

      if (newFlipped.length === 2) {
        setMoves((m) => m + 1);
        setCanFlip(false);
        const [a, b] = newFlipped.map((fid) => cards.find((c) => c.id === fid));
        if (a.emoji === b.emoji) {
          setCards((cs) =>
            cs.map((c) =>
              newFlipped.includes(c.id) ? { ...c, matched: true } : c,
            ),
          );
          setMatches((m) => {
            const newM = m + 1;
            if (newM === config.pairs) {
              setRunning(false);
              setWon(true);
              setBestScore((bs) => ({
                ...bs,
                [diff]: Math.min(bs[diff] || Infinity, moves + 1),
              }));
            }
            return newM;
          });
          setFlipped([]);
          setCanFlip(true);
        } else {
          setTimeout(() => {
            setCards((cs) =>
              cs.map((c) =>
                newFlipped.includes(c.id) ? { ...c, flipped: false } : c,
              ),
            );
            setFlipped([]);
            setCanFlip(true);
          }, 900);
        }
      }
    },
    [canFlip, running, cards, flipped, config, diff, moves],
  );

  const timePct = config ? (timeLeft / config.time) * 100 : 0;

  // Difficulty selector
  if (!diff || (!running && !won && !lost))
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#07090F",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
          fontFamily: "'Nunito', sans-serif",
        }}
      >
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap'); *{box-sizing:border-box;}`}</style>
        <div style={{ textAlign: "center", maxWidth: 420 }}>
          <div style={{ fontSize: 64, marginBottom: 12 }}>🃏</div>
          <h1
            style={{
              color: "#fff",
              fontSize: 32,
              fontWeight: 900,
              margin: "0 0 8px",
            }}
          >
            Memory Game
          </h1>
          <p style={{ color: "rgba(255,255,255,0.4)", marginBottom: 36 }}>
            Match all pairs before time runs out!
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {Object.entries(DIFFICULTIES).map(([name, cfg]) => (
              <button
                key={name}
                onClick={() => startGame(name)}
                style={{
                  padding: "20px 24px",
                  borderRadius: 16,
                  background:
                    name === "Easy"
                      ? "rgba(52,211,153,0.1)"
                      : name === "Medium"
                        ? "rgba(251,191,36,0.1)"
                        : "rgba(248,113,113,0.1)",
                  border: `1px solid ${name === "Easy" ? "rgba(52,211,153,0.3)" : name === "Medium" ? "rgba(251,191,36,0.3)" : "rgba(248,113,113,0.3)"}`,
                  color: "#fff",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  fontSize: 16,
                  fontFamily: "inherit",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.transform = "translateY(-2px)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.transform = "translateY(0)")
                }
              >
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontWeight: 800 }}>{name}</div>
                  <div
                    style={{
                      color: "rgba(255,255,255,0.4)",
                      fontSize: 13,
                      marginTop: 2,
                    }}
                  >
                    {cfg.pairs} pairs · {cfg.time}s
                  </div>
                </div>
                {bestScore[name] && (
                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
                    Best: {bestScore[name]} moves
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    );

  if (won || lost)
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#07090F",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
          fontFamily: "'Nunito', sans-serif",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: 360 }}>
          <div style={{ fontSize: 80, marginBottom: 16 }}>
            {won ? "🎉" : "💀"}
          </div>
          <h2
            style={{
              color: "#fff",
              fontSize: 28,
              fontWeight: 900,
              margin: "0 0 8px",
            }}
          >
            {won ? "You Won!" : "Time's Up!"}
          </h2>
          <p style={{ color: "rgba(255,255,255,0.5)", marginBottom: 24 }}>
            {won
              ? `Completed in ${moves} moves`
              : `Matched ${matches}/${config.pairs} pairs`}
          </p>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={() => setDiff(null)}
              style={{
                flex: 1,
                padding: "14px",
                borderRadius: 12,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "inherit",
                fontSize: 15,
              }}
            >
              🏠 Menu
            </button>
            <button
              onClick={() => startGame(diff)}
              style={{
                flex: 1,
                padding: "14px",
                borderRadius: 12,
                background: "linear-gradient(135deg,#6366F1,#8B5CF6)",
                border: "none",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "inherit",
                fontSize: 15,
              }}
            >
              🔄 Retry
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#07090F",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "20px 16px",
        fontFamily: "'Nunito', sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        @keyframes flipIn { 0%{transform:rotateY(90deg);opacity:0} 100%{transform:rotateY(0);opacity:1} }
        @keyframes matchPop { 0%{transform:scale(1)} 50%{transform:scale(1.15)} 100%{transform:scale(1)} }
        .flip-in { animation: flipIn 0.25s ease; }
        .match-pop { animation: matchPop 0.3s ease; }
      `}</style>

      {/* HUD */}
      <div
        style={{
          width: "100%",
          maxWidth: config.cols * 90 + (config.cols - 1) * 10,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <button
            onClick={() => {
              setRunning(false);
              setDiff(null);
            }}
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.5)",
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 13,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            ← Menu
          </button>
          <div
            style={{ display: "flex", gap: 16, fontSize: 14, fontWeight: 700 }}
          >
            <span style={{ color: "#A78BFA" }}>
              🎯 {matches}/{config.pairs}
            </span>
            <span style={{ color: "#FBBF24" }}>🔄 {moves}</span>
            <span style={{ color: timeLeft <= 10 ? "#F87171" : "#34D399" }}>
              ⏱ {timeLeft}s
            </span>
          </div>
        </div>
        <div
          style={{
            height: 5,
            background: "rgba(255,255,255,0.08)",
            borderRadius: 99,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${timePct}%`,
              background:
                timeLeft <= 10
                  ? "#F87171"
                  : timeLeft <= 30
                    ? "#FBBF24"
                    : "#34D399",
              transition: "width 1s linear, background 0.3s",
            }}
          />
        </div>
      </div>

      {/* Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${config.cols}, 1fr)`,
          gap: 10,
          maxWidth: config.cols * 90 + (config.cols - 1) * 10,
        }}
      >
        {cards.map((card) => (
          <div
            key={card.id}
            onClick={() => flipCard(card.id)}
            className={card.flipped || card.matched ? "flip-in" : ""}
            style={{
              width: 80,
              height: 80,
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              cursor: card.matched || card.flipped ? "default" : "pointer",
              background: card.matched
                ? "rgba(52,211,153,0.15)"
                : card.flipped
                  ? "rgba(99,102,241,0.2)"
                  : "rgba(255,255,255,0.06)",
              border: `2px solid ${card.matched ? "#34D399" : card.flipped ? "#818CF8" : "rgba(255,255,255,0.08)"}`,
              transition: "all 0.2s",
              boxShadow: card.matched
                ? "0 4px 16px rgba(52,211,153,0.3)"
                : "none",
            }}
            onMouseEnter={(e) => {
              if (!card.flipped && !card.matched)
                e.currentTarget.style.transform = "scale(1.05)";
            }}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            {card.flipped || card.matched ? card.emoji : ""}
          </div>
        ))}
      </div>
    </div>
  );
}
