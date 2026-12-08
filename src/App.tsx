import { useState } from "react";
import type { ReactNode } from "react";
import type { DiscardProblem, ScoreProblem, WaitProblem } from "./mahjong";
import {
  genDiscardProblem,
  genScoreProblem,
  genWaitProblem,
  tileName,
  countsFrom,
  shanten,
  ukeire,
  waitsOf,
  KANJI_NUM,
} from "./mahjong";

// ---------- 牌の描画（線画シノワズリ） ----------

const INK = "#1F1F1F";
const RED = "#8B1F2A";
const GOLD = "#B89548";
const IVORY = "#FFFBF0";

const SUIT_LABELS = ["萬子", "筒子", "索子", "字牌"] as const;
const HONOR_CHARS = ["東", "南", "西", "北", "白", "發", "中"] as const;

// 芍薬（筒子用）：5枚の花びら＋中心
function Peony({
  x,
  y,
  s = 1,
  center = GOLD,
}: {
  x: number;
  y: number;
  s?: number;
  center?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path
          key={a}
          d="M0 0 C -4.6 -3 -5.6 -8.2 0 -11.2 C 5.6 -8.2 4.6 -3 0 0 Z"
          transform={`rotate(${a})`}
          fill={IVORY}
          stroke={INK}
          strokeWidth="0.9"
        />
      ))}
      <circle r="2.7" fill={center} stroke={INK} strokeWidth="0.7" />
    </g>
  );
}

// 竹（索子用）
function Bamboo({
  x,
  y,
  s = 1,
  red = false,
}: {
  x: number;
  y: number;
  s?: number;
  red?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect
        x="-3.4"
        y="-12"
        width="6.8"
        height="24"
        rx="3"
        fill={red ? RED : IVORY}
        stroke={INK}
        strokeWidth="0.9"
      />
      <line x1="-3.4" y1="-4" x2="3.4" y2="-4" stroke={GOLD} strokeWidth="1.1" />
      <line x1="-3.4" y1="4" x2="3.4" y2="4" stroke={GOLD} strokeWidth="1.1" />
    </g>
  );
}

// パンダ（一索用）
function Panda() {
  return (
    <g>
      <path
        d="M12 34 V16 M12 20 C 7 17 5 13 6 10 M12 24 C 16 21 17 17 16 14"
        stroke={INK}
        strokeWidth="1.1"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="21" cy="27" r="6.2" fill={INK} />
      <circle cx="41" cy="27" r="6.2" fill={INK} />
      <ellipse
        cx="31"
        cy="45"
        rx="14.6"
        ry="17.5"
        fill={IVORY}
        stroke={INK}
        strokeWidth="1.1"
      />
      <ellipse
        cx="25.3"
        cy="41"
        rx="3.4"
        ry="4.7"
        fill={INK}
        transform="rotate(-18 25.3 41)"
      />
      <ellipse
        cx="36.7"
        cy="41"
        rx="3.4"
        ry="4.7"
        fill={INK}
        transform="rotate(18 36.7 41)"
      />
      <circle cx="25.6" cy="40.4" r="1.15" fill={IVORY} />
      <circle cx="36.4" cy="40.4" r="1.15" fill={IVORY} />
      <path d="M29.5 49 Q31 47.8 32.5 49 Q31 50.4 29.5 49 Z" fill={INK} />
    </g>
  );
}

// 筒子・索子の配置（60x84 の牌の中の中心座標）
const POS: Record<number, [number, number][]> = {
  1: [[30, 42]],
  2: [
    [30, 23],
    [30, 61],
  ],
  3: [
    [17, 20],
    [30, 42],
    [43, 64],
  ],
  4: [
    [17, 23],
    [43, 23],
    [17, 61],
    [43, 61],
  ],
  5: [
    [17, 23],
    [43, 23],
    [30, 42],
    [17, 61],
    [43, 61],
  ],
  6: [
    [17, 17],
    [43, 17],
    [17, 42],
    [43, 42],
    [17, 67],
    [43, 67],
  ],
  7: [
    [14, 16],
    [30, 16],
    [46, 16],
    [17, 50],
    [43, 50],
    [17, 70],
    [43, 70],
  ],
  8: [
    [17, 13],
    [43, 13],
    [17, 32],
    [43, 32],
    [17, 52],
    [43, 52],
    [17, 71],
    [43, 71],
  ],
  9: [
    [15, 18],
    [30, 18],
    [45, 18],
    [15, 42],
    [30, 42],
    [45, 42],
    [15, 66],
    [30, 66],
    [45, 66],
  ],
};

function TileSvg({ t }: { t: number }) {
  const suit = Math.floor(t / 9); // 0萬 1筒 2索 3字
  const rank = (t % 9) + 1;

  return (
    <svg viewBox="0 0 60 84" className="tile-svg" aria-label={tileName(t)}>
      <rect
        x="1"
        y="1"
        width="58"
        height="82"
        rx="8"
        fill={IVORY}
        stroke={GOLD}
        strokeWidth="1.6"
      />
      {suit === 0 && (
        <>
          <text
            x="30"
            y="34"
            textAnchor="middle"
            fontSize="22"
            fill={INK}
            className="tile-kanji"
          >
            {KANJI_NUM[t]}
          </text>
          <text
            x="30"
            y="66"
            textAnchor="middle"
            fontSize="22"
            fill={RED}
            className="tile-kanji"
          >
            萬
          </text>
        </>
      )}
      {suit === 1 && (
        <>
          <text x="7" y="14" fontSize="9.5" fill={RED} className="tile-kanji">
            {rank}
          </text>
          {rank === 1 ? (
            <Peony x={30} y={44} s={2.15} center={RED} />
          ) : (
            POS[rank].map(([x, y], i) => (
              <Peony
                key={`${x}-${y}`}
                x={x}
                y={y}
                s={rank >= 7 ? 0.82 : 0.95}
                center={i % 2 === 0 ? GOLD : RED}
              />
            ))
          )}
        </>
      )}
      {suit === 2 && (
        <>
          <text x="7" y="14" fontSize="9.5" fill={RED} className="tile-kanji">
            {rank}
          </text>
          {rank === 1 ? (
            <Panda />
          ) : (
            POS[rank].map(([x, y], i) => (
              <Bamboo
                key={`${x}-${y}`}
                x={x}
                y={y}
                s={rank >= 7 ? 0.82 : 0.95}
                red={rank === 5 && i === 2}
              />
            ))
          )}
        </>
      )}
      {suit === 3 && (
        <>
          {t >= 31 && (
            <>
              <rect
                x="11"
                y="11"
                width="38"
                height="62"
                fill="none"
                stroke={GOLD}
                strokeWidth="1.3"
              />
              <rect
                x="15"
                y="15"
                width="30"
                height="54"
                fill="none"
                stroke={GOLD}
                strokeWidth="0.7"
              />
            </>
          )}
          <text
            x="30"
            y="55"
            textAnchor="middle"
            fontSize="27"
            fill={t === 33 ? RED : INK}
            className="tile-kanji"
          >
            {HONOR_CHARS[t - 27]}
          </text>
        </>
      )}
    </svg>
  );
}

function TileButton({
  t,
  className = "",
  onClick,
}: {
  t: number;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <button type="button" className={`tile-btn ${className}`} onClick={onClick}>
      <TileSvg t={t} />
    </button>
  );
}

// ---------- 記録（モード別正答率） ----------

type Mode = "discard" | "score" | "wait";
type Stats = Record<Mode, { c: number; t: number }>;

const MODE_LABEL: Record<Mode, string> = {
  discard: "何切るクイズ",
  score: "点数計算トレーナー",
  wait: "待ち当てクイズ",
};
const STATS_KEY = "shakuyaku-tora-stats";

function emptyStats(): Stats {
  return {
    discard: { c: 0, t: 0 },
    score: { c: 0, t: 0 },
    wait: { c: 0, t: 0 },
  };
}

function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) return { ...emptyStats(), ...JSON.parse(raw) };
  } catch {
    /* そのまま初期値 */
  }
  return emptyStats();
}

function rate(s: { c: number; t: number }): string {
  if (s.t === 0) return "―";
  return `${Math.round((s.c / s.t) * 100)}%`;
}

function scoreName(fu: number, han: number): string {
  if (han >= 13) return "役満";
  if (han >= 11) return "三倍満";
  if (han >= 8) return "倍満";
  if (han >= 6) return "跳満";
  if (han >= 5) return "満貫";
  if (fu * Math.pow(2, han + 2) >= 2000) return "満貫";
  return "";
}

// ---------- アプリ本体 ----------

type Problem = DiscardProblem | ScoreProblem | WaitProblem;

export default function App() {
  const [screen, setScreen] = useState<"home" | "quiz" | "result">("home");
  const [mode, setMode] = useState<Mode>("discard");
  const [stats, setStats] = useState<Stats>(loadStats);
  const [qIndex, setQIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [phase, setPhase] = useState<"ask" | "feedback">("ask");
  const [picked, setPicked] = useState<number | null>(null); // 何切る：切った牌 / 点数：選んだ選択肢のindex
  const [selectedWaits, setSelectedWaits] = useState<number[]>([]);

  function newProblem(m: Mode): Problem {
    if (m === "discard") return genDiscardProblem();
    if (m === "score") return genScoreProblem();
    return genWaitProblem();
  }

  function start(m: Mode) {
    setMode(m);
    setQIndex(0);
    setCorrectCount(0);
    setPicked(null);
    setSelectedWaits([]);
    setPhase("ask");
    setProblem(newProblem(m));
    setScreen("quiz");
  }

  function record(m: Mode, ok: boolean) {
    setStats((prev) => {
      const next: Stats = {
        ...prev,
        [m]: { c: prev[m].c + (ok ? 1 : 0), t: prev[m].t + 1 },
      };
      try {
        localStorage.setItem(STATS_KEY, JSON.stringify(next));
      } catch {
        /* 保存できなくても続行 */
      }
      return next;
    });
    if (ok) setCorrectCount((c) => c + 1);
    setPhase("feedback");
  }

  function next() {
    if (qIndex >= 9) {
      setScreen("result");
      return;
    }
    setQIndex((idx) => idx + 1);
    setPicked(null);
    setSelectedWaits([]);
    setPhase("ask");
    setProblem(newProblem(mode));
  }

  // 何切る：タップで即判定
  function answerDiscard(t: number) {
    if (phase !== "ask" || !problem || mode !== "discard") return;
    const p = problem as DiscardProblem;
    setPicked(t);
    record("discard", p.bestDiscards.includes(t));
  }

  // 点数：選択肢タップで即判定
  function answerScore(choice: string) {
    if (phase !== "ask" || !problem || mode !== "score") return;
    const p = problem as ScoreProblem;
    setPicked(p.choices.indexOf(choice));
    record("score", choice === p.answer);
  }

  // 待ち当て：選んでから答え合わせ
  function toggleWait(t: number) {
    if (phase !== "ask") return;
    setSelectedWaits((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  }

  function answerWait() {
    if (phase !== "ask" || !problem || mode !== "wait") return;
    const p = problem as WaitProblem;
    const ok =
      selectedWaits.length === p.waits.length &&
      selectedWaits.every((t) => p.waits.includes(t));
    record("wait", ok);
  }

  const progressWidth = `${(qIndex + (phase === "feedback" ? 1 : 0)) * 10}%`;

  return (
    <div className="app">
      <div className="frame">
        {screen === "home" && <Home stats={stats} onStart={start} />}

        {screen === "quiz" && problem && (
          <>
            <header className="quiz-head">
              <div className="quiz-title">{MODE_LABEL[mode]}</div>
              <div className="quiz-count">第{qIndex + 1}問 ／ 10問</div>
              <div className="progress">
                <div className="progress-fill" style={{ width: progressWidth }} />
              </div>
            </header>

            {mode === "discard" && (
              <DiscardView
                p={problem as DiscardProblem}
                phase={phase}
                picked={picked}
                onPick={answerDiscard}
              />
            )}

            {mode === "score" && (
              <ScoreView
                p={problem as ScoreProblem}
                phase={phase}
                picked={picked}
                onPick={answerScore}
              />
            )}

            {mode === "wait" && (
              <WaitView
                p={problem as WaitProblem}
                phase={phase}
                selected={selectedWaits}
                onToggle={toggleWait}
                onAnswer={answerWait}
              />
            )}

            {phase === "feedback" && (
              <div className="next-row">
                <button type="button" className="btn-primary" onClick={next}>
                  {qIndex >= 9 ? "結果を見る" : "次の問題へ"}
                </button>
              </div>
            )}
          </>
        )}

        {screen === "result" && (
          <Result
            mode={mode}
            correct={correctCount}
            stats={stats}
            onRetry={() => start(mode)}
            onHome={() => setScreen("home")}
          />
        )}
      </div>
    </div>
  );
}

// ---------- ホーム ----------

function Home({
  stats,
  onStart,
}: {
  stats: Stats;
  onStart: (m: Mode) => void;
}) {
  const modes: { m: Mode; desc: string }[] = [
    { m: "discard", desc: "手牌14枚から、切る牌を1枚選びます" },
    { m: "score", desc: "符と翻から、点数を4択で当てます" },
    { m: "wait", desc: "テンパイの手牌から、待ち牌を全て選びます" },
  ];

  return (
    <>
      <div className="ornament">❖</div>
      <h1 className="app-title">麻雀クイズ</h1>
      <p className="app-sub">全10問のクイズです</p>
      <div className="mode-list">
        {modes.map(({ m, desc }) => (
          <button
            key={m}
            type="button"
            className="mode-card"
            onClick={() => onStart(m)}
          >
            <span className="mode-name">{MODE_LABEL[m]}</span>
            <span className="mode-desc">{desc}</span>
            <span className="mode-rate">
              これまでの正答率 {rate(stats[m])}（{stats[m].c}／{stats[m].t}問）
            </span>
          </button>
        ))}
      </div>
      <p className="home-note">
        問題は毎回自動で作られます。同じ問題は出にくいので、何度でもどうぞ。
      </p>
    </>
  );
}

// ---------- 何切る ----------

function DiscardView({
  p,
  phase,
  picked,
  onPick,
}: {
  p: DiscardProblem;
  phase: "ask" | "feedback";
  picked: number | null;
  onPick: (t: number) => void;
}) {
  let feedback: ReactNode = null;

  if (phase === "feedback" && picked !== null) {
    const idx = p.hand.indexOf(picked);
    const rest = p.hand.filter((_, i) => i !== idx);
    const c = countsFrom(rest);
    const s = shanten(c);
    const u = ukeire(c);
    const ok = p.bestDiscards.includes(picked);
    const bestNames = p.bestDiscards.map(tileName).join("・");

    let text: string;
    if (ok && p.shantenAfter === 0) {
      const w = waitsOf(c).map(tileName).join("・");
      text = `${tileName(picked)}を切ってテンパイ。待ちは ${w} です。`;
    } else if (ok) {
      text = `${p.shantenAfter}シャンテンで、受け入れは ${p.ukeireKinds.length}種${p.ukeireTotal}枚。一番広い形です。`;
    } else if (s > p.shantenAfter) {
      text = `正解は ${bestNames}。${tileName(picked)}切りだと${s}シャンテンで、一手遅れてしまいます。`;
    } else {
      text = `正解は ${bestNames}。シャンテンは同じでも、受け入れは ${p.ukeireTotal}枚が一番広くなります（${tileName(picked)}切りは${u.total}枚）。`;
    }

    if (!ok && p.shantenAfter === 0) {
      text += ` ${bestNames}を切ればテンパイで、待ちは ${p.waits.map(tileName).join("・")} です。`;
    }

    feedback = (
      <div className={`feedback ${ok ? "is-ok" : "is-ng"}`}>
        <div className="feedback-head">{ok ? "正解" : "不正解"}</div>
        <p className="feedback-text">{text}</p>
      </div>
    );
  }

  return (
    <>
      <p className="question">何を切りますか。切る牌をタップしてください。</p>
      <div className="hand">
        {p.hand.map((t, i) => {
          let cls = "";
          if (phase === "feedback") {
            if (p.bestDiscards.includes(t)) cls = "is-correct";
            if (t === picked && !p.bestDiscards.includes(t)) cls = "is-wrong";
          }
          return (
            <TileButton
              key={`${t}-${i}`}
              t={t}
              className={cls}
              onClick={() => onPick(t)}
            />
          );
        })}
      </div>
      {feedback}
    </>
  );
}

// ---------- 点数計算 ----------

function ScoreView({
  p,
  phase,
  picked,
  onPick,
}: {
  p: ScoreProblem;
  phase: "ask" | "feedback";
  picked: number | null;
  onPick: (choice: string) => void;
}) {
  const name = scoreName(p.fu, p.han);
  const isCorrect = picked !== null && p.choices[picked] === p.answer;

  return (
    <>
      <p className="question">点数は何点でしょう。</p>
      <div className="score-situation">
        <span className="sit-chip">{p.dealer ? "親" : "子"}</span>
        <span className="sit-chip">{p.tsumo ? "ツモ" : "ロン"}</span>
        <span className="sit-main">
          {p.fu}符 {p.han}翻
        </span>
      </div>
      <div className="choices">
        {p.choices.map((ch, i) => {
          let cls = "choice-btn";
          if (phase === "feedback") {
            if (ch === p.answer) cls += " is-correct";
            else if (i === picked) cls += " is-wrong";
          }
          return (
            <button
              key={ch}
              type="button"
              className={cls}
              onClick={() => onPick(ch)}
            >
              {ch}
            </button>
          );
        })}
      </div>
      {phase === "feedback" && (
        <div className={`feedback ${isCorrect ? "is-ok" : "is-ng"}`}>
          <div className="feedback-head">{isCorrect ? "正解" : "不正解"}</div>
          <p className="feedback-text">
            {p.dealer ? "親" : "子"}の{p.tsumo ? "ツモ" : "ロン"}、{p.fu}符
            {p.han}翻は {p.answer}
            {name ? `（${name}）` : ""} です。
          </p>
        </div>
      )}
    </>
  );
}

// ---------- 待ち当て ----------

function WaitView({
  p,
  phase,
  selected,
  onToggle,
  onAnswer,
}: {
  p: WaitProblem;
  phase: "ask" | "feedback";
  selected: number[];
  onToggle: (t: number) => void;
  onAnswer: () => void;
}) {
  const allTiles = Array.from({ length: 34 }, (_, t) => t);
  let feedback: ReactNode = null;

  if (phase === "feedback") {
    const missed = p.waits.filter((t) => !selected.includes(t));
    const extra = selected.filter((t) => !p.waits.includes(t));
    const ok = missed.length === 0 && extra.length === 0;

    let text = `待ちは ${p.waits.map(tileName).join("・")} でした。`;
    if (!ok && missed.length > 0) {
      text += ` 見落とし：${missed.map(tileName).join("・")}。`;
    }
    if (!ok && extra.length > 0) {
      text += ` 待ちでない牌：${extra.map(tileName).join("・")}。`;
    }

    feedback = (
      <div className={`feedback ${ok ? "is-ok" : "is-ng"}`}>
        <div className="feedback-head">{ok ? "正解" : "不正解"}</div>
        <p className="feedback-text">{text}</p>
        <div className="wait-tiles">
          {p.waits.map((t) => (
            <TileButton key={t} t={t} className="is-correct" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <p className="question">テンパイしています。待ち牌を全て選んでください。</p>
      <div className="hand">
        {p.hand.map((t, i) => (
          <TileButton key={`${t}-${i}`} t={t} />
        ))}
      </div>
      <div className="palette">
        {[0, 1, 2, 3].map((s) => (
          <div key={s} className="palette-row-wrap">
            <div className="palette-label">{SUIT_LABELS[s]}</div>
            <div className="palette-row">
              {allTiles
                .filter((t) => Math.floor(t / 9) === s)
                .map((t) => {
                  let cls = "tile-small";
                  if (selected.includes(t)) cls += " is-selected";
                  if (phase === "feedback" && p.waits.includes(t)) {
                    cls += " is-correct";
                  }
                  if (
                    phase === "feedback" &&
                    selected.includes(t) &&
                    !p.waits.includes(t)
                  ) {
                    cls += " is-wrong";
                  }
                  return (
                    <TileButton
                      key={t}
                      t={t}
                      className={cls}
                      onClick={() => onToggle(t)}
                    />
                  );
                })}
            </div>
          </div>
        ))}
      </div>
      {phase === "ask" && (
        <div className="next-row">
          <button
            type="button"
            className="btn-primary"
            disabled={selected.length === 0}
            onClick={onAnswer}
          >
            答え合わせ（{selected.length}種選択中）
          </button>
        </div>
      )}
      {feedback}
    </>
  );
}

// ---------- 結果 ----------

function Result({
  mode,
  correct,
  stats,
  onRetry,
  onHome,
}: {
  mode: Mode;
  correct: number;
  stats: Stats;
  onRetry: () => void;
  onHome: () => void;
}) {
  const message =
    correct === 10
      ? "全問正解。見事です。"
      : correct >= 7
        ? "よくできました。"
        : correct >= 4
          ? "あと少し。牌の形に慣れてきましたね。"
          : "おつかれさまでした。何度でも挑戦できます。";

  return (
    <>
      <div className="ornament">❖</div>
      <h2 className="result-title">結果</h2>
      <div className="result-score">
        10問中 <span className="result-num">{correct}</span> 問正解
      </div>
      <p className="result-msg">{message}</p>
      <div className="stats-box">
        <div className="stats-head">モード別・これまでの正答率</div>
        {(Object.keys(MODE_LABEL) as Mode[]).map((m) => (
          <div
            key={m}
            className={`stats-row ${m === mode ? "is-current" : ""}`}
          >
            <span>{MODE_LABEL[m]}</span>
            <span>
              {rate(stats[m])}（{stats[m].c}／{stats[m].t}問）
            </span>
          </div>
        ))}
      </div>
      <div className="result-btns">
        <button type="button" className="btn-primary" onClick={onRetry}>
          もう一度（{MODE_LABEL[mode]}）
        </button>
        <button type="button" className="btn-ghost" onClick={onHome}>
          ホームへ戻る
        </button>
      </div>
    </>
  );
}