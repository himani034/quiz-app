// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { HashRouter, Routes, Route, useNavigate } from "react-router-dom";
// import { motion, AnimatePresence } from "framer-motion";

// // ==========================
// // Helpers
// // ==========================
// const decodeHTMLEntities = (str) => {
//   const txt = document.createElement("textarea");
//   txt.innerHTML = str;
//   return txt.value;
// };

// const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

// // ==========================
// // Local fallback questions (works completely offline)
// // ==========================
// const LOCAL_QUESTIONS = [
//   {
//     id: 1,
//     question: "Which HTML tag is used to define an unordered list?",
//     options: ["<ol>", "<ul>", "<li>", "<list>"],
//     correctIndex: 1,
//     difficulty: "easy",
//   },
//   {
//     id: 2,
//     question: "In CSS, which property controls the text size?",
//     options: ["font-style", "text-size", "font-size", "text-weight"],
//     correctIndex: 2,
//     difficulty: "easy",
//   },
//   {
//     id: 3,
//     question: "What does JSON stand for?",
//     options: [
//       "Java Source Open Notation",
//       "JavaScript Object Notation",
//       "Joined Standard Object Notation",
//       "JavaScript Oriented Namespace",
//     ],
//     correctIndex: 1,
//     difficulty: "easy",
//   },
//   {
//     id: 4,
//     question: "Which HTTP status code means 'Not Found'?",
//     options: ["200", "301", "404", "500"],
//     correctIndex: 2,
//     difficulty: "easy",
//   },
//   {
//     id: 5,
//     question: "Which array method creates a new array with results of calling a provided function on every element?",
//     options: ["forEach", "map", "filter", "reduce"],
//     correctIndex: 1,
//     difficulty: "medium",
//   },
//   {
//     id: 6,
//     question: "React hooks must be called in what order?",
//     options: [
//       "Any order inside loops",
//       "Top-level of components in the same order",
//       "Inside conditions only",
//       "After event handlers",
//     ],
//     correctIndex: 1,
//     difficulty: "medium",
//   },
//   {
//     id: 7,
//     question: "Which of the following is NOT a valid HTTP method?",
//     options: ["GET", "PULL", "PUT", "PATCH"],
//     correctIndex: 1,
//     difficulty: "medium",
//   },
//   {
//     id: 8,
//     question: "In Big-O notation, which complexity is generally fastest as input grows?",
//     options: ["O(n)", "O(n log n)", "O(1)", "O(n^2)"],
//     correctIndex: 2,
//     difficulty: "medium",
//   },
//   {
//     id: 9,
//     question: "Which CSS layout module provides a one‑dimensional layout system?",
//     options: ["Grid", "Flexbox", "Float", "Position"],
//     correctIndex: 1,
//     difficulty: "easy",
//   },
//   {
//     id: 10,
//     question: "Which of these is used to create a virtual DOM in React?",
//     options: ["JSX", "HTML", "XML", "JQuery"],
//     correctIndex: 0,
//     difficulty: "easy",
//   },
// ];

// // ==========================
// // Data loading hook (API or Local)
// // ==========================
// function useQuestions({ source, amount = 10, difficulty }) {
//   const [state, setState] = useState({ loading: true, error: null, data: [] });

//   useEffect(() => {
//     let cancelled = false;
//     (async () => {
//       setState({ loading: true, error: null, data: [] });
//       try {
//         if (source === "api") {
//           const params = new URLSearchParams({ amount: String(amount), type: "multiple" });
//           if (difficulty && difficulty !== "any") params.set("difficulty", difficulty);
//           const res = await fetch(`https://opentdb.com/api.php?${params.toString()}`);
//           if (!res.ok) throw new Error("Network error");
//           const json = await res.json();
//           const normalized = json.results.map((q, idx) => {
//             const allOpts = shuffle([q.correct_answer, ...q.incorrect_answers]).map(decodeHTMLEntities);
//             const correctIndex = allOpts.indexOf(decodeHTMLEntities(q.correct_answer));
//             return {
//               id: idx + 1,
//               question: decodeHTMLEntities(q.question),
//               options: allOpts,
//               correctIndex,
//               difficulty: q.difficulty || "unknown",
//             };
//           });
//           if (!cancelled) setState({ loading: false, error: null, data: normalized });
//         } else {
//           // Local: allow difficulty filtering and amount
//           let pool = LOCAL_QUESTIONS;
//           if (difficulty && difficulty !== "any") {
//             pool = pool.filter((q) => q.difficulty === difficulty);
//           }
//           const selected = shuffle(pool).slice(0, amount);
//           if (!cancelled) setState({ loading: false, error: null, data: selected });
//         }
//       } catch (e) {
//         if (!cancelled) setState({ loading: false, error: e.message || String(e), data: [] });
//       }
//     })();
//     return () => {
//       cancelled = true;
//     };
//   }, [source, amount, difficulty]);

//   return state;
// }

// // ==========================
// // Progress Bar
// // ==========================
// function ProgressBar({ current, total }) {
//   const pct = Math.round(((current + 1) / total) * 100);
//   return (
//     <div className="w-full">
//       <div className="flex justify-between text-sm mb-1">
//         <span className="text-gray-600">Question {current + 1} of {total}</span>
//         <span className="text-gray-600">{pct}%</span>
//       </div>
//       <div className="w-full bg-gray-200 rounded-2xl h-3 overflow-hidden">
//         <div
//           className="h-3 bg-blue-500 rounded-2xl transition-all"
//           style={{ width: `${pct}%` }}
//           aria-valuemin={0}
//           aria-valuemax={100}
//           aria-valuenow={pct}
//           role="progressbar"
//         />
//       </div>
//     </div>
//   );
// }

// // ==========================
// // Question Card
// // ==========================
// function QuestionCard({ q, index, total, onSelect, selectedIndex, onNext, onPrev, onSkip, locked, secondsLeft }) {
//   const listRef = useRef(null);

//   // Keyboard shortcuts: 1-4 to select, Enter Next, ArrowLeft/Right navigation
//   useEffect(() => {
//     const onKey = (e) => {
//       if (e.key >= "1" && e.key <= "4") {
//         const choice = Number(e.key) - 1;
//         if (!locked) onSelect(choice);
//       }
//       if (e.key === "Enter") onNext();
//       if (e.key === "ArrowLeft") onPrev();
//       if (e.key === "ArrowRight") onNext();
//     };
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [onNext, onPrev, onSelect, locked]);

//   return (
//     <motion.div
//       key={q.id}
//       initial={{ opacity: 0, y: 10 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0, y: -10 }}
//       transition={{ duration: 0.2 }}
//       className="w-full"
//     >
//       <ProgressBar current={index} total={total} />

//       <div className="mt-6 p-6 rounded-2xl shadow-xl bg-white border border-gray-100">
//         <div className="flex items-center justify-between gap-4">
//           <h2 className="text-xl md:text-2xl font-semibold text-gray-900 leading-snug">{q.question}</h2>
//           <span className="text-sm px-2 py-1 rounded-full bg-gray-100 text-gray-700 shrink-0" aria-live="polite">⏱️ {secondsLeft}s</span>
//         </div>

//         <div
//           ref={listRef}
//           className="mt-4 grid gap-3"
//           role="radiogroup"
//           aria-label="Answer choices"
//         >
//           {q.options.map((opt, i) => {
//             const isSelected = selectedIndex === i;
//             return (
//               <button
//                 key={i}
//                 onClick={() => !locked && onSelect(i)}
//                 className={
//                   "text-left w-full px-4 py-3 rounded-2xl border transition transform active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-offset-2 " +
//                   (isSelected
//                     ? "bg-blue-50 border-blue-500 ring-blue-500"
//                     : "bg-white border-gray-300 hover:bg-gray-50")
//                 }
//                 role="radio"
//                 aria-checked={isSelected}
//                 tabIndex={0}
//               >
//                 <div className="flex items-start gap-3">
//                   <span className={
//                     "inline-flex items-center justify-center w-6 h-6 rounded-full border " +
//                     (isSelected ? "bg-blue-500 text-white border-blue-500" : "border-gray-300 text-gray-500")
//                   }>
//                     {i + 1}
//                   </span>
//                   <span className="text-gray-900">{opt}</span>
//                 </div>
//               </button>
//             );
//           })}
//         </div>

//         <div className="mt-6 flex flex-wrap gap-3 justify-between">
//           <div className="flex gap-3">
//             <button
//               onClick={onPrev}
//               className="px-4 py-2 rounded-2xl bg-gray-100 text-gray-800 hover:bg-gray-200 border"
//             >
//               Previous
//             </button>
//             <button
//               onClick={onSkip}
//               className="px-4 py-2 rounded-2xl bg-white text-gray-800 hover:bg-gray-50 border"
//             >
//               Skip
//             </button>
//           </div>
//           <button
//             onClick={onNext}
//             disabled={selectedIndex === null && !locked}
//             className={
//               "px-5 py-2.5 rounded-2xl text-white border shadow " +
//               (selectedIndex === null && !locked
//                 ? "bg-blue-300 cursor-not-allowed"
//                 : "bg-blue-600 hover:bg-blue-700")
//             }
//           >
//             {index + 1 === total ? "Finish" : "Next"}
//           </button>
//         </div>
//       </div>
//     </motion.div>
//   );
// }

// // ==========================
// // Results Page
// // ==========================
// function Results({ summary, onRestart }) {
//   const navigate = useNavigate();
//   const correct = summary.filter((s) => s.isCorrect).length;
//   const total = summary.length;

//   // Save high score
//   useEffect(() => {
//     const existing = JSON.parse(localStorage.getItem("quiz_highscores") || "[]");
//     const entry = { date: new Date().toISOString(), score: correct, total };
//     const updated = [entry, ...existing].slice(0, 10);
//     localStorage.setItem("quiz_highscores", JSON.stringify(updated));
//   }, [correct, total]);

//   const highs = useMemo(() => {
//     const arr = JSON.parse(localStorage.getItem("quiz_highscores") || "[]");
//     return arr;
//   }, [summary]);

//   return (
//     <div className="max-w-3xl mx-auto w-full">
//       <div className="p-6 rounded-2xl bg-white shadow-xl border border-gray-100">
//         <h2 className="text-2xl font-semibold">Results</h2>
//         <p className="text-gray-700 mt-2">You scored <span className="font-semibold">{correct}/{total}</span></p>

//         <div className="mt-6 space-y-3 max-h-[50vh] overflow-auto pr-1">
//           {summary.map((s, idx) => (
//             <div key={idx} className="p-4 rounded-2xl border bg-gray-50">
//               <div className="flex items-start justify-between gap-4">
//                 <p className="font-medium text-gray-900">{idx + 1}. {s.question}</p>
//                 <span className={"text-sm px-2 py-1 rounded-full " + (s.isCorrect ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800")}>{s.isCorrect ? "Correct" : "Incorrect"}</span>
//               </div>
//               <div className="mt-2 text-sm">
//                 <p><span className="font-medium">Your answer:</span> {s.userAnswer ?? <em className="text-gray-500">Skipped/Timed out</em>}</p>
//                 <p><span className="font-medium">Correct answer:</span> {s.correctAnswer}</p>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="mt-6 flex flex-wrap gap-3">
//           <button onClick={onRestart} className="px-4 py-2 rounded-2xl bg-blue-600 text-white hover:bg-blue-700 shadow">Restart Quiz</button>
//           <button onClick={() => navigate("/quiz")} className="px-4 py-2 rounded-2xl bg-white border hover:bg-gray-50">Back to Quiz</button>
//         </div>
//       </div>

//       <div className="mt-6 p-6 rounded-2xl bg-white shadow-xl border border-gray-100">
//         <h3 className="text-lg font-semibold">High Scores (local)</h3>
//         <ul className="mt-3 space-y-2 text-sm">
//           {highs.length === 0 && <li className="text-gray-500">No scores yet.</li>}
//           {highs.map((h, i) => (
//             <li key={i} className="flex items-center justify-between border rounded-xl px-3 py-2">
//               <span>#{i + 1} — {new Date(h.date).toLocaleString()}</span>
//               <span className="font-medium">{h.score}/{h.total}</span>
//             </li>
//           ))}
//         </ul>
//       </div>
//     </div>
//   );
// }

// // ==========================
// // Quiz Page
// // ==========================
// function QuizPage() {
//   const navigate = useNavigate();

//   // UI controls
//   const [amount, setAmount] = useState(10);
//   const [difficulty, setDifficulty] = useState("any");
//   const [source, setSource] = useState("local"); // "api" or "local"

//   // Quiz state
//   const { loading, error, data: questions } = useQuestions({ source, amount, difficulty });
//   const [current, setCurrent] = useState(0);
//   const [answers, setAnswers] = useState([]); // each: { selectedIndex, isCorrect, timeSpent }
//   const [selectedIndex, setSelectedIndex] = useState(null);
//   const [locked, setLocked] = useState(false);

//   // Timer
//   const QUESTION_TIME = 30; // seconds
//   const [secondsLeft, setSecondsLeft] = useState(QUESTION_TIME);

//   // Reset state when a new dataset loads
//   useEffect(() => {
//     setCurrent(0);
//     setAnswers([]);
//     setSelectedIndex(null);
//     setLocked(false);
//     setSecondsLeft(QUESTION_TIME);
//   }, [questions]);

//   // Handle timer countdown
//   useEffect(() => {
//     if (loading || error || !questions.length) return;
//     const t = setInterval(() => {
//       setSecondsLeft((s) => {
//         if (s <= 1) {
//           clearInterval(t);
//           // Auto lock on timeout and move next
//           handleLockAndNext(null, true);
//           return QUESTION_TIME; // will be reset on next question
//         }
//         return s - 1;
//       });
//     }, 1000);
//     return () => clearInterval(t);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [current, loading, error, questions.length]);

//   const total = questions.length;
//   const q = questions[current];

//   const handleLockAndNext = (choice, timedOut = false) => {
//     if (!q) return;
//     const finalChoice = choice;
//     const isCorrect = finalChoice !== null && finalChoice === q.correctIndex;
//     const newEntry = {
//       selectedIndex: finalChoice,
//       isCorrect,
//       timeSpent: QUESTION_TIME - secondsLeft,
//     };
//     setAnswers((prev) => {
//       const arr = [...prev];
//       arr[current] = newEntry;
//       return arr;
//     });
//     setLocked(true);

//     // small delay for UX if timed out or user clicked Next immediately
//     setTimeout(() => {
//       if (current + 1 >= total) {
//         navigate("/results", { state: { questions, answers: [...answers, newEntry] } });
//       } else {
//         setCurrent((c) => c + 1);
//         setSelectedIndex(null);
//         setLocked(false);
//         setSecondsLeft(QUESTION_TIME);
//       }
//     }, timedOut ? 300 : 0);
//   };

//   const onNext = () => {
//     // Prevent without selection unless skipped
//     if (selectedIndex === null) return;
//     handleLockAndNext(selectedIndex, false);
//   };

//   const onPrev = () => {
//     if (current === 0) return;
//     const prevIdx = current - 1;
//     setCurrent(prevIdx);
//     const prevAnswer = answers[prevIdx]?.selectedIndex ?? null;
//     setSelectedIndex(prevAnswer);
//     setLocked(false);
//     setSecondsLeft(QUESTION_TIME);
//   };

//   const onSkip = () => handleLockAndNext(null, false);

//   const startOver = () => {
//     // reload same config
//     window.location.hash = "#/quiz";
//     window.location.reload();
//   };

//   const correctSoFar = answers.filter((a) => a?.isCorrect).length;

//   return (
//     <div className="max-w-3xl mx-auto w-full">
//       {/* Header / Config */}
//       <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
//         <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Quiz App</h1>
//         <div className="flex flex-wrap items-center gap-2 text-sm">
//           <select
//             className="px-3 py-2 rounded-xl border bg-white"
//             value={source}
//             onChange={(e) => setSource(e.target.value)}
//             aria-label="Data source"
//           >
//             <option value="local">Local</option>
//             <option value="api">Open Trivia DB</option>
//           </select>
//           <select
//             className="px-3 py-2 rounded-xl border bg-white"
//             value={difficulty}
//             onChange={(e) => setDifficulty(e.target.value)}
//             aria-label="Difficulty"
//           >
//             <option value="any">Any</option>
//             <option value="easy">Easy</option>
//             <option value="medium">Medium</option>
//             <option value="hard">Hard</option>
//           </select>
//           <select
//             className="px-3 py-2 rounded-xl border bg-white"
//             value={amount}
//             onChange={(e) => setAmount(Number(e.target.value))}
//             aria-label="Question count"
//           >
//             {[5, 6, 7, 8, 9, 10].map((n) => (
//               <option key={n} value={n}>{n} Qs</option>
//             ))}
//           </select>
//         </div>
//       </div>

//       {/* States */}
//       {loading && (
//         <div className="p-6 rounded-2xl bg-white shadow border text-gray-700">Loading questions…</div>
//       )}
//       {error && (
//         <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-800">
//           Error: {error}
//           <div className="mt-2 text-sm text-red-700">Falling back to local questions is available via the selector.</div>
//         </div>
//       )}

//       {!loading && !error && q && (
//         <AnimatePresence mode="wait">
//           <QuestionCard
//             key={q.id}
//             q={q}
//             index={current}
//             total={total}
//             onSelect={setSelectedIndex}
//             selectedIndex={selectedIndex}
//             onNext={onNext}
//             onPrev={onPrev}
//             onSkip={onSkip}
//             locked={locked}
//             secondsLeft={secondsLeft}
//           />
//         </AnimatePresence>
//       )}

//       {/* Footer score so far */}
//       {!loading && !error && total > 0 && (
//         <div className="mt-4 text-sm text-gray-700">Score so far: <span className="font-medium">{correctSoFar}</span> / {total}</div>
//       )}

//       {/* Restart */}
//       {!loading && total > 0 && (
//         <div className="mt-6">
//           <button onClick={startOver} className="px-4 py-2 rounded-2xl bg-white border hover:bg-gray-50">Reset Quiz</button>
//         </div>
//       )}
//     </div>
//   );
// }

// // ==========================
// // Shell + Router
// // ==========================
// function Shell() {
//   const navigate = useNavigate();
//   const [results, setResults] = useState(null);

//   // Intercept navigation to /results by reading state pushed from QuizPage
//   useEffect(() => {
//     const onHashChange = () => {
//       // noop, HashRouter handles it
//     };
//     window.addEventListener("hashchange", onHashChange);
//     return () => window.removeEventListener("hashchange", onHashChange);
//   }, []);

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white text-gray-900">
//       <div className="max-w-4xl mx-auto p-4 md:p-8">
//         <Routes>
//           <Route path="/" element={<QuizPage />} />
//           <Route path="/quiz" element={<QuizPage />} />
//           <Route
//             path="/results"
//             element={
//               <ResultsWrapper onRestart={() => navigate("/quiz")} />
//             }
//           />
//         </Routes>
//         <footer className="mt-8 text-center text-xs text-gray-500">
//           Built with React Hooks • Accessible • Responsive • Hash Routing • Local/API • Timer • High Scores
//         </footer>
//       </div>
//     </div>
//   );
// }

// function ResultsWrapper({ onRestart }) {
//   const [summary, setSummary] = useState([]);

//   useEffect(() => {
//     // Pull navigation state from history (HashRouter doesn't pass via props here), so we re-derive from sessionStorage if needed.
//     // As a fallback, show an empty summary.
//     try {
//       // Try to reconstruct from a global we stored when navigating (set in navigate call in QuizPage)
//       const prev = window.history.state && window.history.state.usr;
//       if (prev && prev.questions && prev.answers) {
//         const s = buildSummary(prev.questions, prev.answers);
//         setSummary(s);
//       } else {
//         const cached = sessionStorage.getItem("quiz_latest_session");
//         if (cached) {
//           const { questions, answers } = JSON.parse(cached);
//           setSummary(buildSummary(questions, answers));
//         }
//       }
//     } catch (e) {
//       setSummary([]);
//     }
//   }, []);

//   return <Results summary={summary} onRestart={onRestart} />;
// }

// function buildSummary(questions, answers) {
//   return questions.map((q, i) => {
//     const a = answers[i];
//     return {
//       question: q.question,
//       correctAnswer: q.options[q.correctIndex],
//       userAnswer: a?.selectedIndex != null ? q.options[a.selectedIndex] : null,
//       isCorrect: a?.isCorrect || false,
//       timeSpent: a?.timeSpent || 0,
//     };
//   });
// }

// // Monkey patch navigate to also store session for refresh-resilience
// const _origNav = (window.__NAV_PATCHED__ = true);

// // Wrap navigate within QuizPage via sessionStorage by overriding history push in our own call site
// // In QuizPage we used navigate("/results", { state: { questions, answers } });
// // The browser may drop that on hard refresh; we also persist here via sessionStorage when navigation occurs.
// (function patchHistoryForSession() {
//   const origPushState = history.pushState;
//   history.pushState = function (...args) {
//     try {
//       const state = args[0];
//       if (state && state.usr && state.usr.questions && state.usr.answers) {
//         sessionStorage.setItem("quiz_latest_session", JSON.stringify({ questions: state.usr.questions, answers: state.usr.answers }));
//       }
//     } catch {}
//     return origPushState.apply(history, args);
//   };
// })();

// export default function App() {
//   return (
//     <HashRouter>
//       <Shell />
//     </HashRouter>
//   );
// }



// src/App.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { HashRouter, Routes, Route, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

/*
  Bootstrap-styled Quiz App
  - Supports Local questions or Open Trivia DB (API)
  - Single question view, 4-options, required selection (Skip allowed)
  - Timer per question (30s), auto-lock on timeout
  - Progress bar, score tracking, results page with summary
  - Persistent high-scores (localStorage)
  - Handles loading / network error fallbacks -> local questions
  - Keyboard navigation (1-4 select, Enter next, Arrow keys)
  - Session persistence so results survive refresh (sessionStorage)
*/

/* ==========================
   Helpers
   ========================== */
const decodeHTMLEntities = (str) => {
  if (!str) return str;
  const txt = document.createElement("textarea");
  txt.innerHTML = str;
  return txt.value;
};
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

/* ==========================
   Local fallback questions
   (fields: id, question, options[], correctIndex, difficulty)
   ========================== */
const LOCAL_QUESTIONS = [
  {
    id: 1,
    question: "Which HTML tag is used to define an unordered list?",
    options: ["<ol>", "<ul>", "<li>", "<list>"],
    correctIndex: 1,
    difficulty: "easy",
  },
  {
    id: 2,
    question: "In CSS, which property controls the text size?",
    options: ["font-style", "text-size", "font-size", "text-weight"],
    correctIndex: 2,
    difficulty: "easy",
  },
  {
    id: 3,
    question: "What does JSON stand for?",
    options: [
      "Java Source Open Notation",
      "JavaScript Object Notation",
      "Joined Standard Object Notation",
      "JavaScript Oriented Namespace",
    ],
    correctIndex: 1,
    difficulty: "easy",
  },
  {
    id: 4,
    question: "Which HTTP status code means 'Not Found'?",
    options: ["200", "301", "404", "500"],
    correctIndex: 2,
    difficulty: "easy",
  },
  {
    id: 5,
    question:
      "Which array method creates a new array with results of calling a provided function on every element?",
    options: ["forEach", "map", "filter", "reduce"],
    correctIndex: 1,
    difficulty: "medium",
  },
  {
    id: 6,
    question: "React hooks must be called in what order?",
    options: [
      "Any order inside loops",
      "Top-level of components in the same order",
      "Inside conditions only",
      "After event handlers",
    ],
    correctIndex: 1,
    difficulty: "medium",
  },
  {
    id: 7,
    question: "Which of the following is NOT a valid HTTP method?",
    options: ["GET", "PULL", "PUT", "PATCH"],
    correctIndex: 1,
    difficulty: "medium",
  },
  {
    id: 8,
    question: "In Big-O notation, which complexity is generally fastest as input grows?",
    options: ["O(n)", "O(n log n)", "O(1)", "O(n^2)"],
    correctIndex: 2,
    difficulty: "medium",
  },
  {
    id: 9,
    question: "Which CSS layout module provides a one-dimensional layout system?",
    options: ["Grid", "Flexbox", "Float", "Position"],
    correctIndex: 1,
    difficulty: "easy",
  },
  {
    id: 10,
    question: "Which of these is used to create a virtual DOM in React?",
    options: ["JSX", "HTML", "XML", "JQuery"],
    correctIndex: 0,
    difficulty: "easy",
  },
];

/* ==========================
   Hook: load questions (API or local)
   returns { loading, error, data }
   ========================== */
function useQuestions({ source, amount = 10, difficulty = "any" }) {
  const [state, setState] = useState({ loading: true, error: null, data: [] });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setState({ loading: true, error: null, data: [] });
      try {
        if (source === "api") {
          const params = new URLSearchParams({ amount: String(amount), type: "multiple" });
          if (difficulty && difficulty !== "any") params.set("difficulty", difficulty);
          const res = await fetch(`https://opentdb.com/api.php?${params.toString()}`);
          if (!res.ok) throw new Error("Network error");
          const json = await res.json();
          if (!json.results || !Array.isArray(json.results) || json.results.length === 0) {
            throw new Error("OpenTrivia returned no results");
          }
          const normalized = json.results.map((q, idx) => {
            const allOpts = shuffle([q.correct_answer, ...q.incorrect_answers]).map(decodeHTMLEntities);
            const correctIndex = allOpts.indexOf(decodeHTMLEntities(q.correct_answer));
            return {
              id: idx + 1,
              question: decodeHTMLEntities(q.question),
              options: allOpts,
              correctIndex,
              difficulty: q.difficulty || "unknown",
            };
          });
          if (!cancelled) setState({ loading: false, error: null, data: normalized });
        } else {
          // Local
          let pool = LOCAL_QUESTIONS;
          if (difficulty && difficulty !== "any") pool = pool.filter((q) => q.difficulty === difficulty);
          const selected = shuffle(pool).slice(0, amount);
          if (!cancelled) setState({ loading: false, error: null, data: selected });
        }
      } catch (err) {
        if (!cancelled) setState({ loading: false, error: String(err.message || err), data: [] });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [source, amount, difficulty]);

  return state;
}

/* ==========================
   Presentational: ProgressBar (Bootstrap)
   ========================== */
function ProgressBar({ current, total }) {
  const pct = total === 0 ? 0 : Math.round(((current + 1) / total) * 100);
  return (
    <div className="mb-2">
      <div className="d-flex justify-content-between small text-muted">
        <div>Question {current + 1} of {total}</div>
        <div>{pct}%</div>
      </div>
      <div className="progress" aria-hidden="false" aria-label="Quiz progress">
        <div
          className="progress-bar bg-info"
          role="progressbar"
          style={{ width: `${pct}%` }}
          aria-valuenow={pct}
          aria-valuemin="0"
          aria-valuemax="100"
        />
      </div>
    </div>
  );
}

/* ==========================
   Presentational: QuestionCard (Bootstrap)
   Props:
    - q, index, total
    - onSelect(index), selectedIndex
    - onNext, onPrev, onSkip
    - locked, secondsLeft
   ========================== */
function QuestionCard({ q, index, total, onSelect, selectedIndex, onNext, onPrev, onSkip, locked, secondsLeft }) {
  const listRef = useRef(null);

  // keyboard shortcuts: 1-4 select, Enter next, ArrowLeft prev, ArrowRight next
  useEffect(() => {
    const handler = (e) => {
      if (e.key >= "1" && e.key <= "4") {
        const choice = Number(e.key) - 1;
        if (!locked && typeof onSelect === "function") onSelect(choice);
      } else if (e.key === "Enter") {
        if (typeof onNext === "function") onNext();
      } else if (e.key === "ArrowLeft") {
        if (typeof onPrev === "function") onPrev();
      } else if (e.key === "ArrowRight") {
        if (typeof onNext === "function") onNext();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onSelect, onNext, onPrev, locked]);

  return (
    <div className="card shadow-sm mb-3" aria-live="polite">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <h5 className="card-title mb-0">{q.question}</h5>
          <small className="text-muted">⏱ {secondsLeft}s</small>
        </div>

        <div className="mt-3" ref={listRef} role="radiogroup" aria-label={`Answers for question ${index + 1}`}>
          {q.options.map((opt, i) => {
            const isSelected = selectedIndex === i;
            return (
              <button
                key={i}
                onClick={() => !locked && onSelect(i)}
                className={`btn w-100 text-start mb-2 d-flex align-items-center ${isSelected ? "btn-primary text-white" : "btn-outline-secondary"}`}
                role="radio"
                aria-checked={isSelected}
                aria-label={`Option ${i + 1}: ${opt}`}
              >
                <div className="me-3">
                  <span className={`badge rounded-pill ${isSelected ? "bg-light text-primary" : "bg-secondary text-white"}`}>
                    {i + 1}
                  </span>
                </div>
                <div>{opt}</div>
              </button>
            );
          })}
        </div>

        <div className="d-flex justify-content-between align-items-center mt-3">
          <div>
            <button className="btn btn-sm btn-outline-secondary me-2" onClick={onPrev} disabled={index === 0}>
              ← Previous
            </button>
            <button className="btn btn-sm btn-outline-warning" onClick={onSkip}>
              Skip
            </button>
          </div>
          <div>
            <button
              className={`btn btn-sm ${selectedIndex === null && !locked ? "btn-secondary disabled" : "btn-success"}`}
              onClick={onNext}
              disabled={selectedIndex === null && !locked}
            >
              {index + 1 === total ? "Finish" : "Next →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================
   Results Page (Bootstrap)
   - shows summary and high scores
   ========================== */
function Results({ summary, onRestart }) {
  const navigate = useNavigate();
  const correct = summary.filter((s) => s.isCorrect).length;
  const total = summary.length;

  // Save high score to localStorage
  useEffect(() => {
    const existing = JSON.parse(localStorage.getItem("quiz_highscores") || "[]");
    const entry = { date: new Date().toISOString(), score: correct, total };
    const updated = [entry, ...existing].slice(0, 10);
    localStorage.setItem("quiz_highscores", JSON.stringify(updated));
  }, [correct, total]);

  const highs = useMemo(() => {
    const arr = JSON.parse(localStorage.getItem("quiz_highscores") || "[]");
    return arr;
  }, [summary]);

  return (
    <div className="container">
      <div className="row justify-content-center mt-4">
        <div className="col-lg-8">
          <div className="card shadow">
            <div className="card-body">
              <h4 className="card-title">Results</h4>
              <p className="lead">You scored <strong>{correct}/{total}</strong></p>

              <div className="list-group mb-3" style={{ maxHeight: "48vh", overflow: "auto" }}>
                {summary.map((s, idx) => (
                  <div
                    key={idx}
                    className={`list-group-item ${s.isCorrect ? "list-group-item-success" : "list-group-item-danger"}`}
                  >
                    <div className="d-flex w-100 justify-content-between">
                      <h6 className="mb-1">{idx + 1}. {s.question}</h6>
                      <small className="text-nowrap">{s.isCorrect ? "Correct" : "Incorrect"}</small>
                    </div>
                    <p className="mb-1 small">
                      <strong>Your answer:</strong> {s.userAnswer ?? <em>Skipped/Timed out</em>}
                      <br />
                      <strong>Correct:</strong> {s.correctAnswer}
                    </p>
                  </div>
                ))}
              </div>

              <div className="d-flex gap-2">
                <button className="btn btn-primary" onClick={onRestart}>Restart Quiz</button>
                <button className="btn btn-outline-secondary" onClick={() => navigate("/quiz")}>Back to Quiz</button>
              </div>
            </div>
          </div>

          <div className="card shadow mt-3">
            <div className="card-body">
              <h6>High Scores (local)</h6>
              <ul className="list-group list-group-flush mt-2">
                {highs.length === 0 && <li className="list-group-item text-muted">No scores yet.</li>}
                {highs.map((h, i) => (
                  <li key={i} className="list-group-item d-flex justify-content-between align-items-center">
                    <small>#{i + 1} — {new Date(h.date).toLocaleString()}</small>
                    <span className="badge bg-dark">{h.score}/{h.total}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

/* ==========================
   Main Quiz Page with state & flow
   ========================== */
function QuizPage() {
  const navigate = useNavigate();

  // UI controls
  const [amount, setAmount] = useState(10);
  const [difficulty, setDifficulty] = useState("any");
  const [source, setSource] = useState("local"); // "api" or "local"

  // Questions loader
  const { loading, error, data: questions } = useQuestions({ source, amount, difficulty });

  // Quiz state
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]); // entries: { selectedIndex, isCorrect, timeSpent }
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [locked, setLocked] = useState(false);

  // Timer
  const QUESTION_TIME = 30;
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_TIME);

  // Reset when questions change
  useEffect(() => {
    setCurrent(0);
    setAnswers([]);
    setSelectedIndex(null);
    setLocked(false);
    setSecondsLeft(QUESTION_TIME);
  }, [questions]);

  // Timer effect
  useEffect(() => {
    if (loading || error || !questions.length) return;
    const tick = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(tick);
          handleLockAndNext(null, true);
          return QUESTION_TIME;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, loading, error, questions.length]);

  const total = questions.length;
  const q = questions[current];

  // Persist session before navigating to results so refresh won't lose state
  const persistAndNavigateToResults = (finalAnswers) => {
    sessionStorage.setItem("quiz_latest_session", JSON.stringify({ questions, answers: finalAnswers }));
    navigate("/results", { state: { questions, answers: finalAnswers } });
  };

  // Lock selection, record answer, and move next (or finish)
  const handleLockAndNext = (choice, timedOut = false) => {
    if (!q) return;
    const finalChoice = choice;
    const isCorrect = finalChoice !== null && finalChoice === q.correctIndex;
    const newEntry = {
      selectedIndex: finalChoice,
      isCorrect,
      timeSpent: QUESTION_TIME - secondsLeft,
    };

    setAnswers((prev) => {
      const arr = [...prev];
      arr[current] = newEntry;
      return arr;
    });
    setLocked(true);

    setTimeout(() => {
      const finalAnswers = (() => {
        // Use the most recent answers state (state update is async). Build from prev+newEntry
        const copy = [...answers];
        copy[current] = newEntry;
        return copy;
      })();

      if (current + 1 >= total) {
        // done -> persist & navigate to results
        persistAndNavigateToResults(finalAnswers);
      } else {
        setCurrent((c) => c + 1);
        setSelectedIndex(null);
        setLocked(false);
        setSecondsLeft(QUESTION_TIME);
      }
    }, timedOut ? 350 : 0);
  };

  const onNext = () => {
    if (selectedIndex === null) return; // prevent advancing without selection (unless Skip)
    handleLockAndNext(selectedIndex, false);
  };

  const onPrev = () => {
    if (current === 0) return;
    const prevIdx = current - 1;
    setCurrent(prevIdx);
    const prevAnswer = answers[prevIdx]?.selectedIndex ?? null;
    setSelectedIndex(prevAnswer);
    setLocked(false);
    setSecondsLeft(QUESTION_TIME);
  };

  const onSkip = () => handleLockAndNext(null, false);

  const startOver = () => {
    // reload same config
    window.location.hash = "#/quiz";
    window.location.reload();
  };

  const correctSoFar = answers.filter((a) => a?.isCorrect).length;

  return (
    <div className="container my-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">

          <div className="d-flex align-items-center justify-content-between mb-3">
            <h3 className="mb-0">Quiz App</h3>
            <div className="d-flex gap-2">
              <select className="form-select form-select-sm" value={source} onChange={(e) => setSource(e.target.value)} aria-label="Data source">
                <option value="local">Local</option>
                <option value="api">Open Trivia DB</option>
              </select>
              <select className="form-select form-select-sm" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} aria-label="Difficulty">
                <option value="any">Any</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <select className="form-select form-select-sm" value={amount} onChange={(e) => setAmount(Number(e.target.value))} aria-label="Question count">
                {[5,6,7,8,9,10].map(n => <option key={n} value={n}>{n} Qs</option>)}
              </select>
            </div>
          </div>

          {loading && (
            <div className="alert alert-info">Loading questions…</div>
          )}

          {error && (
            <div className="alert alert-danger">
              <strong>Error:</strong> {error}
              <div className="mt-1 small">Switch to <strong>Local</strong> if API fails.</div>
            </div>
          )}

          {!loading && !error && q && (
            <>
              <ProgressBar current={current} total={total} />

              <QuestionCard
                key={q.id}
                q={q}
                index={current}
                total={total}
                onSelect={(i) => setSelectedIndex(i)}
                selectedIndex={selectedIndex}
                onNext={onNext}
                onPrev={onPrev}
                onSkip={onSkip}
                locked={locked}
                secondsLeft={secondsLeft}
              />

              <div className="d-flex justify-content-between align-items-center mt-2">
                <div className="small text-muted">Score so far: <strong>{correctSoFar}</strong> / {total}</div>
                <div>
                  <button className="btn btn-outline-secondary btn-sm me-2" onClick={startOver}>Reset Quiz</button>
                </div>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}

/* ==========================
   ResultsWrapper: reconstructs summary from sessionStorage/history state
   ========================== */
function ResultsWrapper({ onRestart }) {
  const [summary, setSummary] = useState([]);

  useEffect(() => {
    try {
      // Attempt to use history state (navigate may pass state)
      const prev = window.history.state && window.history.state.usr;
      if (prev && prev.questions && prev.answers) {
        setSummary(buildSummary(prev.questions, prev.answers));
      } else {
        const cached = sessionStorage.getItem("quiz_latest_session");
        if (cached) {
          const { questions, answers } = JSON.parse(cached);
          setSummary(buildSummary(questions, answers));
        }
      }
    } catch (e) {
      setSummary([]);
    }
  }, []);

  return <Results summary={summary} onRestart={onRestart} />;
}

/* Helper to build summary in UI-friendly form */
function buildSummary(questions, answers) {
  return questions.map((q, i) => {
    const a = answers[i];
    return {
      question: q.question,
      correctAnswer: q.options[q.correctIndex],
      userAnswer: a?.selectedIndex != null ? q.options[a.selectedIndex] : null,
      isCorrect: a?.isCorrect || false,
      timeSpent: a?.timeSpent || 0,
    };
  });
}

/* Monkey patch pushState to persist quiz session when navigate() is called with state
   (This improves resilience against hard refreshes) */
(function patchHistoryForSession() {
  try {
    const origPushState = history.pushState;
    history.pushState = function (...args) {
      try {
        const state = args[0];
        if (state && state.usr && state.usr.questions && state.usr.answers) {
          sessionStorage.setItem("quiz_latest_session", JSON.stringify({ questions: state.usr.questions, answers: state.usr.answers }));
        }
      } catch {}
      return origPushState.apply(history, args);
    };
  } catch {}
})();

/* ==========================
   App Shell + Router
   ========================== */
function Shell() {
  const navigate = useNavigate();
  return (
    <div className="min-vh-100 bg-light">
      <div className="container py-4">
        <Routes>
          <Route path="/" element={<QuizPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/results" element={<ResultsWrapper onRestart={() => navigate("/quiz")} />} />
        </Routes>

        <footer className="text-center text-muted small mt-4">
          Built with React Hooks • Bootstrap • Accessible • Timer • High Scores
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  );
}
