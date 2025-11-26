**Ultimate Redux Toolkit + Next.js + TypeScript Guide (2025+)**

# 1. Introduction

**Redux Toolkit (RTK)** is the official recommended way to use Redux. It solves old Redux pain points like:

- Verbose boilerplate
- Manual reducer and action creation
- Immutable updates complexity
- Complex state structure handling

**Key benefits:**

- `createSlice` → auto-generates actions and reducers
- `configureStore` → auto-sets DevTools & middleware
- `createAsyncThunk` → handles async actions elegantly
- Strong TypeScript support

**Use case in Next.js:**

- State management across pages/components
- Persisting user data (cart, theme, auth)
- Complex UI interactions

---

# 2. Setting Up Next.js with TypeScript

```bash
npx create-next-app@latest redux-next-ts --ts
cd redux-next-ts
npm install @reduxjs/toolkit react-redux
```

**Folder structure suggestion:**

```
/redux-next-ts
 ├─ /app
 ├─ /components
 ├─ /redux
 │   ├─ store.ts
 │   └─ features
 │       ├─ counterSlice.ts
 │       └─ authSlice.ts
 └─ /pages
```

---

# 3. Setting up Redux Toolkit Store

```ts
import { configureStore } from '@reduxjs/toolkit';
import counterReducer from './features/counterSlice';
import authReducer from './features/authSlice';

export const store = configureStore({
  reducer: {
    counter: counterReducer,
    auth: authReducer,
  },
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

---

# 4. Creating a Slice

`redux/features/counterSlice.ts`:

```ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CounterState { value: number; }
const initialState: CounterState = { value: 0 };

export const counterSlice = createSlice({
  name: 'counter',
  initialState,
  reducers: {
    increment: (state) => { state.value += 1; },
    decrement: (state) => { state.value -= 1; },
    incrementByAmount: (state, action: PayloadAction<number>) => {
      state.value += action.payload;
    },
  },
});

export const { increment, decrement, incrementByAmount } = counterSlice.actions;
export default counterSlice.reducer;
```

---

# 5. Connecting Redux to Next.js

Wrap the app in `Provider` inside `app/layout.tsx` or `_app.tsx`:

```ts
import { Provider } from 'react-redux';
import { store } from '@/redux/store';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <Provider store={store}>{children}</Provider>;
}
```

---

# 6. Using Redux in Components (TypeScript)

`components/Counter.tsx`:

```ts
'use client';

import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/redux/store';
import { increment, decrement, incrementByAmount } from '@/redux/features/counterSlice';
import { useState } from 'react';

export default function Counter() {
  const count = useSelector((state: RootState) => state.counter.value);
  const dispatch = useDispatch<AppDispatch>();
  const [amount, setAmount] = useState(0);

  return (
    <div className="flex flex-col items-center gap-2">
      <h1>Count: {count}</h1>
      <div className="flex gap-2">
        <button onClick={() => dispatch(increment())} className="btn">+</button>
        <button onClick={() => dispatch(decrement())} className="btn">-</button>
      </div>
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(Number(e.target.value))}
        className="border px-2 py-1"
      />
      <button onClick={() => dispatch(incrementByAmount(amount))} className="btn">
        Add Amount
      </button>
    </div>
  );
}
```

---

# 7. Async Actions with `createAsyncThunk`

`redux/features/authSlice.ts`:

```ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

interface AuthState {
  user: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = { user: null, loading: false, error: null };

export const fetchUser = createAsyncThunk(
  'auth/fetchUser',
  async (userId: string) => {
    const res = await fetch(`https://jsonplaceholder.typicode.com/users/${userId}`);
    if (!res.ok) throw new Error('Failed to fetch');
    return (await res.json()).name;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: { logout: (state) => { state.user = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchUser.fulfilled, (state, action) => { state.loading = false; state.user = action.payload; })
      .addCase(fetchUser.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Error'; });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
```

---

# 8. Redux Toolkit with Next.js SSR/SSG

Install: `npm i next-redux-wrapper`

```ts
import { configureStore } from '@reduxjs/toolkit';
import { createWrapper } from 'next-redux-wrapper';
import counterReducer from './features/counterSlice';

export const makeStore = () => configureStore({ reducer: { counter: counterReducer }, devTools: true });
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
export const wrapper = createWrapper<AppStore>(makeStore);
```

`pages/index.tsx`:

```ts
export const getServerSideProps = wrapper.getServerSideProps((store) => async () => {
  store.dispatch(increment());
  return { props: {} };
});
```

---

# 9. Redux Persist

```bash
npm i redux-persist
```

`redux/store.ts`:

```ts
import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import counterReducer from './features/counterSlice';

const persistConfig = { key: 'root', storage };
const persistedReducer = persistReducer(persistConfig, counterReducer);

export const store = configureStore({
  reducer: { counter: persistedReducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false }),
});
export const persistor = persistStore(store);
```

Wrap in `_app.tsx`:

```ts
import { PersistGate } from 'redux-persist/integration/react';
import { persistor, store } from '@/redux/store';

<Provider store={store}>
  <PersistGate loading={null} persistor={persistor}>
    <Component {...pageProps} />
  </PersistGate>
</Provider>
```

---

# 10. Advanced Patterns

- **Selectors:** `createSelector` for memoized selectors
- **RTK Query:** API calls with caching
- **Custom hooks:** `useAppSelector`, `useAppDispatch`

`redux/hooks.ts`:

```ts
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from './store';
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
```

---

# 11. Real-World Project Example

**E-commerce Cart:**

- `cartSlice.ts`: Add/remove/update items
- `authSlice.ts`: Login/logout
- `productSlice.ts`: Fetch products
- Persist cart with `redux-persist`
- SSR product list using `wrapper.getServerSideProps`

---

# 12. Best Practices

1. Keep slices small & focused
2. Use `extraReducers` for async actions
3. Avoid deeply nested state
4. Use `createSelector` for performance
5. Type-safe payloads
6. Use `redux-persist` only client-side
7. Prefer `useAppSelector` & `useAppDispatch`

---

# Summary

- Redux Toolkit + Next.js + TypeScript = modern, type-safe, less boilerplate
- Core features: `createSlice`, `configureStore`, `createAsyncThunk`
- SSR: `next-redux-wrapper`
- Persist state: `redux-persist`
- Advanced patterns: selectors, RTK Query, custom hooks
