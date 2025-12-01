# Complete Redux Toolkit Guide (TypeScript) — README

**Overview (Roman Urdu + English terms)**

Yeh guide aapko step-by-step, end-to-end samjhaye ga ke kaise modern Redux Toolkit (RTK) architecture TypeScript ke saath banate hain. Is guide mein hum cover karenge:

- Project folder structure
- Type-safe slices using `createSlice`
- Typed store (`configureStore`)
- Typed hooks (`useAppSelector`, `useAppDispatch`)
- Selectors + memoization (`createSelector`)
- Advanced patterns: thunks, RTK Query (overview)
- Persisting state with `redux-persist`
- Testing reducers & selectors
- Best practices, debugging tips, performance considerations

Har section mein code examples diye gaye hain jo aap copy/paste kar ke apne project mein use kar sakte hain.

---

## Table of Contents

1. Quick start (boilerplate)
2. Folder structure (recommended)
3. Types: `Task`, `Category`, `RootState`, `AppDispatch`
4. Slice: `todoSlice.ts`
5. Selectors: simple + memoized
6. Store: `configureStore` + persist
7. Typed hooks
8. Component examples (React + TSX)
9. Redux Persist — setup and caveats
10. Async logic: thunks and RTK Query overview
11. Testing slices & selectors
12. Debugging & performance tips
13. Migration & common pitfalls
14. Appendix: utilities (date helpers, serializing)

---

## 1 — Quick start

Install packages (React + Redux + TS):

```bash
npm init -y
npm i react react-dom
npm i -D typescript @types/react @types/react-dom

# Redux
npm i @reduxjs/toolkit react-redux
npm i redux-persist

# Optional: date-fns for date helpers
npm i date-fns
```

Agar aap Next.js use kar rahe hain toh `next` aur related packages add karen.

---

## 2 — Recommended Folder Structure

```
src/
 ├── app/                # if Next.js: pages or app dir
 ├── components/
 ├── features/
 │    └── todos/
 │         ├── todoSlice.ts
 │         ├── todoSelectors.ts
 │         └── todoTypes.ts
 ├── store/
 │    ├── index.ts
 │    └── hooks.ts
 ├── utils/
 │    └── date.ts
 └── README.md
```

Features-based structure `features/todos` recommended for scale.

---

## 3 — Types (TypeScript)

`src/features/todos/todoTypes.ts`

```ts
export interface Category {
  title: string;
  color: string;
  emoji?: string;
}

export interface Task {
  id: string;
  title: string;
  category: Category;
  time: string; // ISO date like "2025-12-01" (YYYY-MM-DD)
  completed: boolean;
}
```

**Roman Urdu note:** `time` ko ISO `YYYY-MM-DD` format mein rakhna simple aur predictable rehga jab aap comparisons aur sorting karoge.

---

## 4 — Slice: `todoSlice.ts` (Modern, typed)

`src/features/todos/todoSlice.ts`

```ts
import { createSlice, nanoid, PayloadAction } from "@reduxjs/toolkit";
import type { Task, Category } from "./todoTypes";

interface TodoState {
  tasks: Task[];
  categories: Category[];
  filterBy: string; // 'all' | 'today' | 'completed' | 'work' | ...
}

const initialState: TodoState = {
  tasks: [],
  categories: [
    { title: "work", color: "#0000FF", emoji: "🏢" },
    { title: "personal", color: "#00FF00", emoji: "🏠" },
    { title: "urgent", color: "#FF0000", emoji: "🔥" },
    { title: "design", color: "#FF00FF", emoji: "🎨" },
    { title: "other", color: "#FFA500", emoji: "💡" },
  ],
  filterBy: "all",
};

export const todoSlice = createSlice({
  name: "todos",
  initialState,
  reducers: {
    addTask: {
      reducer: (state, action: PayloadAction<Task>) => {
        state.tasks.push(action.payload);
      },
      prepare: (task: Omit<Task, 'id'>) => ({
        payload: { ...task, id: nanoid() },
      }),
    },

    delTask: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    },

    toggleComplete: (state, action: PayloadAction<string>) => {
      const idx = state.tasks.findIndex((t) => t.id === action.payload);
      if (idx !== -1) state.tasks[idx].completed = !state.tasks[idx].completed;
    },

    editTask: (state, action: PayloadAction<Partial<Task> & { id: string }>) => {
      const idx = state.tasks.findIndex((t) => t.id === action.payload.id);
      if (idx !== -1) state.tasks[idx] = { ...state.tasks[idx], ...action.payload };
    },

    addCategory: (state, action: PayloadAction<Category>) => {
      state.categories.push(action.payload);
    },

    setFilterBy: (state, action: PayloadAction<string>) => {
      state.filterBy = action.payload;
    },

    // optional: hydrate from server or local storage
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.tasks = action.payload;
    },
  },
});

export const { addTask, delTask, toggleComplete, editTask, addCategory, setFilterBy, setTasks } =
  todoSlice.actions;

export default todoSlice.reducer;
```

**Notes:**
- `prepare` in `addTask` helps keep IDs generated inside slice—clean separation.
- Reducers mutate state directly but this is safe because RTK uses Immer under the hood.

---

## 5 — Selectors (simple + memoized)

`src/features/todos/todoSelectors.ts`

```ts
import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "../../store";

export const selectTasks = (state: RootState) => state.todos.tasks;
export const selectFilter = (state: RootState) => state.todos.filterBy;
export const selectCategories = (state: RootState) => state.todos.categories;

export const selectFilteredTasks = createSelector(
  [selectTasks, selectFilter],
  (tasks, filter) => {
    const today = new Date().toISOString().split("T")[0];

    switch (filter) {
      case "completed":
        return tasks.filter((t) => t.completed);
      case "today":
        return tasks.filter((t) => t.time === today);
      case "upcoming":
        return tasks.filter((t) => t.time > today && !t.completed);
      case "overdue":
        return tasks.filter((t) => t.time < today && !t.completed);
      case "all":
        return tasks;
      default:
        // treat filter as category.title by default
        return tasks.filter((t) => t.category.title === filter);
    }
  }
);
```

**Roman Urdu explanation:** `createSelector` memoize karta hai aur expensive calculations sirf tab dobara chalate hain jab inputs change hotay hain.

---

## 6 — Store: configure + Persist

`src/store/index.ts`

```ts
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import todosReducer from "../features/todos/todoSlice";

// redux-persist
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";
import storage from "redux-persist/lib/storage"; // localStorage for web

const rootReducer = combineReducers({
  todos: todosReducer,
  // add other reducers here
});

const persistConfig = {
  key: "root",
  version: 1,
  storage,
  whitelist: ["todos"], // reducers to persist
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // redux-persist actions are not serializable by default
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
```

**Important:** Notice we exported `RootState` from `rootReducer` (not persisted reducer). This helps typing selectors correctly.

---

## 7 — Typed hooks

`src/store/hooks.ts`

```ts
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "./index";

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
```

Use these hooks across the app for type safety.

---

## 8 — React Components (Examples)

### `FilterBar.tsx`

```tsx
import React from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { setFilterBy } from "./todoSlice";
import { selectCategories } from "./todoSelectors";

export default function FilterBar() {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(selectCategories);

  const base = ["all", "today", "upcoming", "completed", "overdue"];

  return (
    <div className="flex gap-2">
      {base.map((f) => (
        <button key={f} onClick={() => dispatch(setFilterBy(f))}>
          {f}
        </button>
      ))}

      {categories.map((c) => (
        <button key={c.title} onClick={() => dispatch(setFilterBy(c.title))}>
          {c.emoji} {c.title}
        </button>
      ))}
    </div>
  );
}
```

### `TodoList.tsx`

```tsx
import React from "react";
import { useAppSelector } from "../../store/hooks";
import { selectFilteredTasks } from "./todoSelectors";

export default function TodoList() {
  const tasks = useAppSelector(selectFilteredTasks);

  if (!tasks.length) return <div>No tasks.</div>;

  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          <span>{task.category.emoji}</span>
          <strong>{task.title}</strong>
          <span>{task.time}</span>
        </li>
      ))}
    </ul>
  );
}
```

**Note:** Keep UI components dumb — logic in selectors and slices.

---

## 9 — Redux Persist — Setup & Caveats

**Why use redux-persist?**
- To persist Redux state across browser refreshes (localStorage/sessionStorage)

**How it works (short):**
- `persistReducer` wraps your root reducer
- `persistStore(store)` bootstraps rehydration
- `whitelist` controls which reducers to persist

**Caveats:**
- Keep persisted state small — large blobs (huge lists) can slow startup.
- Be careful with non-serializable data (Date, Map). Convert to primitives.
- When changing reducer shape, bump `version` and handle migrations.

**Hydration UI pattern (React):**

Wrap your app with `PersistGate` so UI waits for rehydration:

```tsx
import { PersistGate } from "redux-persist/integration/react";
import { Provider } from "react-redux";
import { store, persistor } from "./store";

function AppRoot() {
  return (
    <Provider store={store}>
      <PersistGate loading={<div>Loading...</div>} persistor={persistor}>
        <App />
      </PersistGate>
    </Provider>
  );
}
```

**Roman Urdu tip:** Agar aap sensitive user data store kar rahe ho (auth tokens), prefer karo ke wo server-side session ya secure cookie mein rakho, ya encrypt karke localStorage mein rakho. Avoid plain tokens in `redux-persist` unless necessary.

---

## 10 — Async logic: Thunks & RTK Query (Overview)

**Thunks** (classic async pattern):

```ts
import { createAsyncThunk } from "@reduxjs/toolkit";

export const fetchTodos = createAsyncThunk("todos/fetch", async (userId: string) => {
  const res = await fetch(`/api/todos?user=${userId}`);
  const data = await res.json();
  return data as Task[];
});
```

Handle pending/fulfilled/rejected in `extraReducers` of a slice.

**RTK Query** — recommended for server cache + auto re-fetching. Use when you need caching, tag-based invalidation, optimistic updates.

---

## 11 — Testing slices & selectors

**Unit test reducers:**

```ts
import todosReducer, { addTask } from "./todoSlice";

test('addTask adds a task', () => {
  const prevState = { tasks: [], categories: [], filterBy: 'all' };
  const action = addTask({ title: 't', category: {title:'work', color:'#fff'}, time:'2025-01-01', completed:false});
  const next = todosReducer(prevState as any, action);
  expect(next.tasks.length).toBe(1);
});
```

**Selectors tests:**

```ts
import { selectFilteredTasks } from './todoSelectors';

test('selectFilteredTasks today', () => {
  const state = { todos: { tasks: [ { id:'1', title:'a', category:{title:'work',color:'#fff'}, time: (new Date()).toISOString().split('T')[0], completed:false } ], filterBy:'today' } };
  const res = selectFilteredTasks(state as any);
  expect(res.length).toBe(1);
});
```

---

## 12 — Debugging & Performance Tips

- Use `redux-devtools-extension` (already included in RTK in dev mode)
- Use `createSelector` to memoize expensive derived data
- Keep state normalized if entities grow large (consider `createEntityAdapter`)
- Avoid storing large computed values in Redux — store raw data and derive when needed
- For lists, use unique keys (`id`) and consider virtualization for very long lists (react-window)
- Use immutable updates correctly — RTK's Immer simplifies this

**Profiling tip:** If selectors recompute too often, inspect components that call them and ensure inputs to selectors are stable. Keep selector input arguments minimal.

---

## 13 — Migration & Common Pitfalls

- If you previously stored `Date` objects, switch to ISO strings before persisting.
- On changing reducer shapes, bump persist `version` and write a migration strategy.
- Always ignore redux-persist actions in middleware `serializableCheck` to avoid warnings.
- If using Next.js server-side rendering, do not persist server-side store. Only persist on client.

---

## 14 — Appendix: Date helpers (example)

`src/utils/date.ts`

```ts
import { format, isBefore, parseISO } from 'date-fns';

export const isoToday = () => new Date().toISOString().split('T')[0];

export const isOverdue = (isoDate: string) => {
  const today = isoToday();
  return isoDate < today;
}
```

**Roman Urdu final note:** Redux Toolkit bohot powerful hai kyunki it gives you sensible defaults (Immer, devtools), but architecture aur separation of concerns aapko maintainability aur performance deti hai. Always favor selectors, typed hooks, and keeping UI dumb.

---

## Next Steps / Exercises (Practical)

1. Implement `createEntityAdapter` for tasks and compare performance with array-based approach.
2. Add `createAsyncThunk` that fetches tasks from a fake REST API and test `extraReducers`.
3. Implement optimistic updates for toggling `completed` with server acknowledgement.
4. Add `persist` migrations: change `category` shape and migrate existing persisted state.

---

## Useful Links (official docs)

- Redux Toolkit: https://redux-toolkit.js.org/
- React Redux: https://react-redux.js.org/
- redux-persist: https://github.com/rt2zz/redux-persist
- RTK Query: https://redux-toolkit.js.org/rtk-query/overview


---

*End of README.*

