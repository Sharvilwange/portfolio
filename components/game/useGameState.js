"use client";
/**
 * components/game/useGameState.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Central useReducer hook for the entire game.
 * All game logic flows through the `dispatch` function so state is predictable.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { useReducer, useCallback, useEffect } from "react";
import {
  SNAKES,
  LADDERS,
  CHAOS_SQUARES,
  COMMENTARY,
  ACHIEVEMENTS,
  getZone,
  WIN_SQUARE,
} from "@/data/game";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function findSnake(sq)  { return SNAKES.find((s)  => s.from === sq) ?? null; }
function findLadder(sq) { return LADDERS.find((l) => l.from === sq) ?? null; }
function isChaos(sq)    { return CHAOS_SQUARES.includes(sq);                 }

function clamp(sq) { return Math.min(sq, WIN_SQUARE); }

// ─── Initial state ────────────────────────────────────────────────────────────
function makePlayer(id, name, isHuman) {
  return { id, name, isHuman, square: 0, prevSquare: 0 };
}

export const GAME_STATUS = {
  IDLE:     "idle",      // before first roll
  ROLLING:  "rolling",   // dice animation in progress
  MOVING:   "moving",    // token hopping
  SNAKE:    "snake",     // snake slide resolving
  LADDER:   "ladder",    // ladder climb resolving
  CHAOS:    "chaos",     // chaos monkey resolving
  ZONE:     "zone",      // stage-unlock card visible
  CPU_TURN: "cpu_turn",  // CPU thinking
  WIN:      "win",
  LOSE:     "lose",
};

function initState(twoPlayer) {
  return {
    status:         GAME_STATUS.IDLE,
    players:        [
      makePlayer(0, "You", true),
      makePlayer(1, twoPlayer ? "Player 2" : "Legacy Server", !twoPlayer),
    ],
    currentPlayer:  0,       // index into players[]
    diceValue:      null,
    lastEvent:      null,    // { type: 'snake'|'ladder'|'chaos'|'zone', data }
    commentary:     "Roll the dice — your DevOps career awaits! 🎲",
    unlockedZones:  [],      // zone ids unlocked so far
    stats: {
      turns:       0,
      snakesHit:   0,
      laddersHit:  0,
      chaosHit:    0,
      sixesRolled: 0,
    },
    achievements:  [],       // unlocked achievement ids
    streak:        0,        // current win streak (persisted)
    bestScore:     null,     // fewest turns to win (persisted)
    twoPlayer,
    pendingExtraTurn: false,
  };
}

// ─── Reducer ──────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {

    case "ROLL": {
      if (state.status === GAME_STATUS.ROLLING || state.status === GAME_STATUS.MOVING)
        return state;
      const diceValue = action.payload ?? Math.ceil(Math.random() * 6);
      const commentary = state.players[state.currentPlayer].isHuman
        ? pick(COMMENTARY.roll)
        : pick(COMMENTARY.cpuRoll);
      return {
        ...state,
        status:    GAME_STATUS.ROLLING,
        diceValue,
        commentary,
        lastEvent: null,
      };
    }

    case "DICE_DONE": {
      // Dice animation finished — commit move
      const { diceValue, currentPlayer, players } = state;
      const player = players[currentPlayer];
      const rawNext = player.square + diceValue;
      const next    = clamp(rawNext);

      // Check for win immediately
      if (next >= WIN_SQUARE) {
        const newPlayers = players.map((p, i) =>
          i === currentPlayer ? { ...p, prevSquare: p.square, square: WIN_SQUARE } : p
        );
        const stats = {
          ...state.stats,
          turns: state.stats.turns + 1,
          sixesRolled: diceValue === 6 ? state.stats.sixesRolled + 1 : state.stats.sixesRolled,
        };
        const isHuman = player.isHuman;
        return {
          ...state,
          status:  isHuman ? GAME_STATUS.WIN : GAME_STATUS.LOSE,
          players: newPlayers,
          stats,
          commentary: isHuman ? pick(COMMENTARY.win) : pick(COMMENTARY.lose),
          lastEvent: { type: "win" },
        };
      }

      const stats = {
        ...state.stats,
        turns: state.stats.turns + 1,
        sixesRolled: diceValue === 6 ? state.stats.sixesRolled + 1 : state.stats.sixesRolled,
      };

      const newPlayers = players.map((p, i) =>
        i === currentPlayer ? { ...p, prevSquare: p.square, square: next } : p
      );

      return {
        ...state,
        status:           GAME_STATUS.MOVING,
        players:          newPlayers,
        stats,
        pendingExtraTurn: diceValue === 6,
        commentary:       diceValue === 6 ? pick(COMMENTARY.six) : state.commentary,
      };
    }

    case "MOVE_DONE": {
      // Token finished hopping — check square
      const { currentPlayer, players } = state;
      const player  = players[currentPlayer];
      const square  = player.square;
      const snake   = findSnake(square);
      const ladder  = findLadder(square);
      const chaos   = isChaos(square);
      const zone    = getZone(square);

      if (snake) {
        const newPlayers = players.map((p, i) =>
          i === currentPlayer ? { ...p, prevSquare: p.square, square: snake.to } : p
        );
        const stats = { ...state.stats, snakesHit: state.stats.snakesHit + 1 };
        return {
          ...state,
          status:    GAME_STATUS.SNAKE,
          players:   newPlayers,
          stats,
          lastEvent: { type: "snake", data: snake },
          commentary: pick(COMMENTARY.snake),
        };
      }

      if (ladder) {
        const newPlayers = players.map((p, i) =>
          i === currentPlayer ? { ...p, prevSquare: p.square, square: ladder.to } : p
        );
        const stats = { ...state.stats, laddersHit: state.stats.laddersHit + 1 };
        return {
          ...state,
          status:    GAME_STATUS.LADDER,
          players:   newPlayers,
          stats,
          lastEvent: { type: "ladder", data: ladder },
          commentary: pick(COMMENTARY.ladder),
        };
      }

      if (chaos) {
        const stats = { ...state.stats, chaosHit: state.stats.chaosHit + 1 };
        const chaosType = Math.random() > 0.5 ? "swap" : "bonus";
        return {
          ...state,
          status:    GAME_STATUS.CHAOS,
          stats,
          lastEvent: { type: "chaos", chaosType },
          commentary: pick(COMMENTARY.chaos),
        };
      }

      // Check zone unlock
      if (zone && zone.id !== "win" && !state.unlockedZones.includes(zone.id)) {
        return {
          ...state,
          status:       GAME_STATUS.ZONE,
          unlockedZones: [...state.unlockedZones, zone.id],
          lastEvent:    { type: "zone", data: zone },
          commentary:   pick(COMMENTARY.zoneUnlock[zone.id] ?? ["New zone unlocked!"]),
        };
      }

      return nextTurn(state);
    }

    case "CHAOS_RESOLVE": {
      const { currentPlayer, players } = state;
      const otherIndex = currentPlayer === 0 ? 1 : 0;

      if (action.payload === "swap") {
        const me    = players[currentPlayer];
        const other = players[otherIndex];
        const newPlayers = players.map((p, i) => {
          if (i === currentPlayer) return { ...p, prevSquare: p.square, square: other.square };
          return { ...p, prevSquare: p.square, square: me.square };
        });
        return { ...nextTurn({ ...state, players: newPlayers }), lastEvent: { type: "chaos", chaosType: "swap" } };
      }
      // bonus roll: extra turn for current player
      return { ...state, status: GAME_STATUS.IDLE, pendingExtraTurn: true };
    }

    case "CLOSE_ZONE_CARD": {
      return nextTurn(state);
    }

    case "CLOSE_EVENT_CARD": {
      // After snake/ladder animation card, check zone
      const { currentPlayer, players } = state;
      const square = players[currentPlayer].square;
      const zone   = getZone(square);

      if (zone && zone.id !== "win" && !state.unlockedZones.includes(zone.id)) {
        return {
          ...state,
          status:       GAME_STATUS.ZONE,
          unlockedZones: [...state.unlockedZones, zone.id],
          lastEvent:    { type: "zone", data: zone },
          commentary:   pick(COMMENTARY.zoneUnlock[zone.id] ?? ["New zone unlocked!"]),
        };
      }
      return nextTurn(state);
    }

    case "UNLOCK_ACHIEVEMENT": {
      if (state.achievements.includes(action.payload)) return state;
      return { ...state, achievements: [...state.achievements, action.payload] };
    }

    case "RESET": {
      return { ...initState(state.twoPlayer), streak: state.streak, bestScore: state.bestScore };
    }

    case "SET_TWO_PLAYER": {
      return initState(action.payload);
    }

    case "RESTORE_PERSIST": {
      return { ...state, streak: action.payload.streak ?? 0, bestScore: action.payload.bestScore ?? null };
    }

    default:
      return state;
  }
}

// After resolving a special square, advance turn
function nextTurn(state) {
  const { currentPlayer, pendingExtraTurn, players } = state;
  const isHuman = players[currentPlayer].isHuman;

  if (pendingExtraTurn) {
    // Same player gets to roll again
    return { ...state, status: GAME_STATUS.IDLE, pendingExtraTurn: false };
  }

  const next = currentPlayer === 0 ? 1 : 0;
  const nextIsHuman = players[next].isHuman;
  return {
    ...state,
    status:           nextIsHuman ? GAME_STATUS.IDLE : GAME_STATUS.CPU_TURN,
    currentPlayer:    next,
    pendingExtraTurn: false,
    lastEvent:        null,
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useGameState(twoPlayer = false) {
  const [state, dispatch] = useReducer(reducer, undefined, () => initState(twoPlayer));

  // Load persisted data once on mount
  useEffect(() => {
    try {
      const streak    = parseInt(localStorage.getItem("snl_streak")    ?? "0", 10);
      const bestScore = parseInt(localStorage.getItem("snl_best")      ?? "0", 10) || null;
      dispatch({ type: "RESTORE_PERSIST", payload: { streak, bestScore } });
    } catch { /* SSR or private mode */ }
  }, []);

  // Persist streak & bestScore whenever they change
  useEffect(() => {
    try {
      localStorage.setItem("snl_streak", String(state.streak));
      if (state.bestScore) localStorage.setItem("snl_best", String(state.bestScore));
    } catch { /* ignore */ }
  }, [state.streak, state.bestScore]);

  // Check achievements whenever stats change
  useEffect(() => {
    ACHIEVEMENTS.forEach((ach) => {
      if (state.achievements.includes(ach.id)) return;
      const val = state.stats[ach.stat];
      const met = ach.stat === "turns"
        ? (state.status === GAME_STATUS.WIN && val > 0 && val <= ach.threshold)
        : val >= ach.threshold;
      if (met) dispatch({ type: "UNLOCK_ACHIEVEMENT", payload: ach.id });
    });
  }, [state.stats, state.status, state.achievements]);

  // Auto-trigger CPU turn
  useEffect(() => {
    if (state.status !== GAME_STATUS.CPU_TURN) return;
    const delay = 900 + Math.random() * 600;
    const t = setTimeout(() => dispatch({ type: "ROLL" }), delay);
    return () => clearTimeout(t);
  }, [state.status, state.currentPlayer]);

  const roll         = useCallback((val) => dispatch({ type: "ROLL",          payload: val }),  []);
  const diceDone     = useCallback(() =>     dispatch({ type: "DICE_DONE"                   }),  []);
  const moveDone     = useCallback(() =>     dispatch({ type: "MOVE_DONE"                   }),  []);
  const chaosResolve = useCallback((t) =>    dispatch({ type: "CHAOS_RESOLVE", payload: t   }),  []);
  const closeZone    = useCallback(() =>     dispatch({ type: "CLOSE_ZONE_CARD"              }),  []);
  const closeEvent   = useCallback(() =>     dispatch({ type: "CLOSE_EVENT_CARD"             }),  []);
  const reset        = useCallback(() =>     dispatch({ type: "RESET"                        }),  []);
  const setTwoPlayer = useCallback((v) =>    dispatch({ type: "SET_TWO_PLAYER", payload: v  }),  []);

  return { state, roll, diceDone, moveDone, chaosResolve, closeZone, closeEvent, reset, setTwoPlayer };
}
