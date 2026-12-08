import { makeReactTopic, rq } from "./helper.js";

export const reactPart2Advanced = [
  makeReactTopic(
    6,
    "rendering-and-performance",
    "Rendering and Performance",
    "Intermediate",
    ["performance", "re-render", "lazy", "suspense"],
    [
      rq(
        51,
        "What causes a React component to re-render?",
        "A component re-renders when: (1) its own state updates via `useState`/`useReducer`, (2) its parent component re-renders (even if props didn't change, unless wrapped in `React.memo`), or (3) a subscribed Context value changes. Note that ref changes do NOT trigger re-renders."
      ),
      rq(
        52,
        "Does a child component re-render when its parent re-renders?",
        "Yes, by default in React, whenever a parent component renders, all of its child components re-render recursively regardless of whether their props changed—unless the child is wrapped in `React.memo` with stable props (or passed as unchanging `children` JSX)."
      ),
      rq(
        53,
        "How do you prevent unnecessary re-renders?",
        "Keep state local to the smallest subtree that needs it, pass components via `children` composition, wrap heavy pure leaves in `React.memo` paired with `useCallback`/`useMemo` for object/function props, and avoid recreating inline objects in Context providers."
      ),
      rq(
        54,
        "What is memoization in React?",
        "Memoization caches previous render results or expensive computations so React skips redundant CPU work when inputs haven't changed—using `React.memo` for components, `useMemo` for derived values, and `useCallback` for stable function references."
      ),
      rq(
        55,
        "What is lazy loading in React?",
        "Lazy loading defers downloading heavy components (like dashboards, charts, or modals) until they are actually needed using `React.lazy(() => import('./AdminPanel'))`, shrinking initial bundle size and speeding up first page load."
      ),
      rq(
        56,
        "What is code splitting?",
        "Code splitting lets bundlers like Vite or Webpack break one huge JavaScript bundle into smaller async chunks at dynamic `import()` route or feature boundaries so users download only the code for the page they currently visit."
      ),
      rq(
        57,
        "What is React Suspense?",
        "`<Suspense fallback={<Spinner />}>` wraps lazy components or Suspense-aware data fetches to render a clean fallback UI automatically while waiting for the async chunk or data to finish loading."
      ),
      rq(
        58,
        "What is the difference between rendering and re-rendering?",
        "Initial rendering happens once on mount when React creates and inserts DOM nodes for the component tree. Re-rendering occurs on subsequent state, prop, or context updates when React re-runs the component function, diffs the Virtual DOM, and updates only changed DOM attributes or text."
      ),
      rq(
        59,
        "What is the difference between Virtual DOM and Real DOM?",
        "The Real DOM is the browser's heavy C++/native object tree directly tied to CSS styling, layout, and pixel painting—making frequent updates slow. The Virtual DOM is a lightweight plain-JavaScript tree in memory that React diffs rapidly before applying batched minimal patches to the Real DOM."
      ),
      rq(
        60,
        "How would you optimize a slow React application?",
        "First profile with React DevTools Profiler to find slow commits; then virtualize long lists (`react-window` or `@tanstack/react-virtual`), split routes with `React.lazy`, debounce search inputs, co-locate state to stop root-level re-renders, and memoize expensive calculations or list rows."
      ),
    ]
  ),

  makeReactTopic(
    7,
    "lists-events-and-forms",
    "Lists, Events and Forms",
    "Beginner",
    ["lists", "keys", "events", "forms"],
    [
      rq(
        61,
        "Why are keys required when rendering lists?",
        "Keys give every list item a stable unique identity across renders so React's reconciliation algorithm knows exactly which items were added, removed, or reordered—reusing existing DOM nodes and preserving input state instead of rebuilding everything."
      ),
      rq(
        62,
        "Why should we avoid using array indexes as keys?",
        "If items are inserted at the start, deleted, or sorted, array indexes shift—tricking React into matching old state (like typed text inside inputs or checkbox states) to the wrong item! Indexes are only safe for purely static, non-reordered, read-only lists."
      ),
      rq(
        63,
        "What is conditional rendering?",
        "Conditional rendering displays different JSX elements based on state or props using standard JavaScript expressions: ternary operators (`isOpen ? <Modal /> : null`), short-circuiting (`hasError && <Alert />`), or early `if` returns (avoiding `{count && <List />}` since `0` renders literal `'0'`)."
      ),
      rq(
        64,
        "What is event handling in React?",
        "React handles interactions by passing camelCased function references as props (`onClick={handleSave}`, never `onClick={handleSave()}` which calls immediately on render). Since React 17, delegated listeners attach cleanly at the React root container rather than `document`."
      ),
      rq(
        65,
        "What is SyntheticEvent?",
        "A `SyntheticEvent` is React's cross-browser wrapper around the browser's native DOM event, exposing identical APIs (`preventDefault()`, `stopPropagation()`, `target`, `currentTarget`) consistently across browsers (and since React 17, event pooling was removed so events work safely in async handlers)."
      ),
      rq(
        66,
        "What is the difference between event.preventDefault() and event.stopPropagation()?",
        "`event.preventDefault()` stops the browser's native default behavior (such as reloading the page on `<form>` submit or navigating an `<a>` link). `event.stopPropagation()` stops the event from bubbling up to parent React component handlers without canceling defaults."
      ),
      rq(
        67,
        "What are controlled components?",
        "In a controlled component, React state is the single source of truth for an input: the input reads `value={text}` from state and updates it via `onChange={(e) => setText(e.target.value)}`, making instant validation, formatting, and conditional disabling easy."
      ),
      rq(
        68,
        "What are uncontrolled components?",
        "In an uncontrolled component, the DOM itself retains the form input's internal value, and React reads it on demand (typically on submit) using a `useRef` (`inputRef.current.value`) or `FormData`—avoiding re-renders on every keystroke (`<input type='file'>` is always uncontrolled)."
      ),
      rq(
        69,
        "What is the difference between controlled and uncontrolled components?",
        "Controlled inputs keep value inside React state (re-rendering per keystroke, great for live validation, masking, and dynamic multi-field rules). Uncontrolled inputs let the DOM track state via `useRef`/`FormData` (less code/re-renders for simple forms or libraries like React Hook Form)."
      ),
      rq(
        70,
        "How do you handle form validation in React?",
        "You can validate on change, blur, or submit using custom validation functions returning an `errors` object, HTML5 constraint attributes, or schema-driven tools like React Hook Form paired with Zod/Yup—calling `e.preventDefault()` on submit before sending valid payloads."
      ),
    ]
  ),

  makeReactTopic(
    8,
    "api-integration-and-authentication",
    "API Integration and Authentication",
    "Intermediate",
    ["api", "fetch", "axios", "jwt", "auth"],
    [
      rq(
        71,
        "How do you integrate REST APIs in React?",
        "Centralize `fetch` or Axios helpers in a service layer, call them inside `useEffect` (with `AbortController` cleanup) or inside event handlers, or use data-fetching libraries like TanStack Query (React Query) for automatic caching, retries, and background syncing."
      ),
      rq(
        72,
        "What is the difference between fetch and Axios?",
        "`fetch` is native to browsers/Node (zero bundle cost) and requires checking `res.ok` manually plus calling `res.json()`. Axios adds bundle size (~13KB) but automatically throws on 4xx/5xx statuses, parses JSON, supports request/response interceptors, timeouts, and upload progress tracking."
      ),
      rq(
        73,
        "How do you handle loading and error states?",
        "Maintain explicit status/error state (`isLoading`, `error`, `data`): set `isLoading = true` and clear old errors before calling the API, update `data` in `try`, store user-friendly messages in `catch` (ignoring `AbortError`), and set `isLoading = false` inside `finally`."
      ),
      rq(
        74,
        "How do you handle API errors globally?",
        "Wrap `fetch` in a shared API client or use Axios response interceptors (or React Query's `QueryCache` `onError` callback) to handle cross-cutting status codes consistently—such as redirecting or refreshing tokens on `401`, showing toast notifications on `500`, and normalizing errors."
      ),
      rq(
        75,
        "How do you implement pagination in React?",
        "Store `page` (or `cursor`) in state or URL query parameters (`useSearchParams`), fetch `?page=${page}&limit=20` whenever `page` changes, disable Next/Prev buttons at boundaries, or use cursor-based `useInfiniteQuery` for 'Load More' / infinite feeds."
      ),
      rq(
        76,
        "How do you implement search with API integration?",
        "Bind the search box to `query` state, derive a debounced query value after ~300ms, trigger the API fetch inside `useEffect` whenever the debounced value changes, and cancel previous in-flight requests using `AbortController` to avoid stale result overwrites."
      ),
      rq(
        77,
        "How do you implement debouncing in a search input?",
        "Keep `inputText` in state so typing stays instant, then use a `useEffect` with `setTimeout(() => setDebouncedQuery(inputText), 300)` returning `() => clearTimeout(id)`—ensuring API calls run only 300ms after the user stops typing."
      ),
      rq(
        78,
        "How do you implement JWT authentication in React?",
        "On login, the server verifies credentials and issues a short-lived Access Token (attached in `Authorization: Bearer ...` headers or secure cookie) plus a Refresh Token (`HttpOnly` cookie). When an API call returns `401`, an interceptor transparently calls `/refresh`, retries once, or logs the user out."
      ),
      rq(
        79,
        "How do you protect routes from unauthorized users?",
        "Create a `<ProtectedRoute />` wrapper component reading auth state from Context/store: while auth hydration is loading show a spinner, if unauthenticated redirect with `<Navigate to='/login' replace />`, and optionally verify user roles before rendering `<Outlet />`. Always enforce authorization on the backend too."
      ),
      rq(
        80,
        "Where should you store authentication tokens, and why?",
        "Prefer **`HttpOnly; Secure; SameSite=Lax`** cookies managed by the backend so JavaScript cannot access tokens if XSS occurs. If an API requires header tokens, keep short-lived access tokens in JS memory (never long-lived secrets in `localStorage`, which any XSS script can read)."
      ),
    ]
  ),

  makeReactTopic(
    9,
    "routing-and-state-management",
    "Routing and State Management",
    "Intermediate",
    ["react-router", "redux", "redux-toolkit", "state-management"],
    [
      rq(
        81,
        "What is React Router?",
        "React Router is the standard client-side routing library for React SPAs. It synchronizes the browser URL with rendered UI components using the History API without triggering full HTTP page reloads."
      ),
      rq(
        82,
        "What is the difference between Link and useNavigate?",
        "`<Link to='/about'>` renders an accessible `<a>` anchor tag for declarative user clicks (supporting middle-click open-in-new-tab). `useNavigate()` returns an imperative `navigate('/dashboard')` function used after logic like form submissions, login, or programmatic redirects."
      ),
      rq(
        83,
        "What is the difference between BrowserRouter and HashRouter?",
        "`BrowserRouter` uses HTML5 `history.pushState` for clean SEO-friendly URLs (`/users/42`), requiring server rewrites so refreshing `/users/42` serves `index.html`. `HashRouter` puts routes after `#` (`/#/users/42`), requiring zero server config for static hosts though less clean for SEO."
      ),
      rq(
        84,
        "How do you implement protected routes?",
        "In React Router v6+, wrap private `<Route>` elements inside a parent `<Route element={<RequireAuth />}>`: inside `RequireAuth`, check `isAuthenticated ? <Outlet /> : <Navigate to='/login' state={{ from: location }} replace />` so users return seamlessly after signing in."
      ),
      rq(
        85,
        "What is Redux?",
        "Redux is a predictable state container implementing a unidirectional flux loop: UI dispatches plain `action` objects, pure `reducer` functions compute the next immutable state in a single `store`, and subscribed components re-render via selective hooks (`useSelector`)."
      ),
      rq(
        86,
        "What is Redux Toolkit?",
        "Redux Toolkit (RTK) is the official recommended way to write Redux. It eliminates legacy boilerplate with `configureStore`, `createSlice` (powered by Immer so 'mutating' draft syntax compiles immutably), `createAsyncThunk`, and RTK Query for server caching."
      ),
      rq(
        87,
        "What is the difference between Redux and Context API?",
        "Context API passes values down the tree without fine-grained subscription selectors, causing all consumers to re-render on updates. Redux (especially RTK) offers selector-level optimization (`useSelector`), middleware pipelines, DevTools time-travel debugging, and structured scalability across large teams."
      ),
      rq(
        88,
        "What are actions, reducers, and the store in Redux?",
        "The **Store** holds the centralized application state tree. **Actions** are plain `{ type, payload }` event objects describing what happened. **Reducers** are pure `(state, action) => newState` functions determining how state updates in response to actions."
      ),
      rq(
        89,
        "What is middleware in Redux?",
        "Redux middleware intercepts dispatched actions between `dispatch(action)` and reaching the reducer—allowing async side effects (Thunks/Sagas), logging, crash reporting, analytics, or modifying/canceling actions cleanly in one central pipeline."
      ),
      rq(
        90,
        "What is the difference between Redux Thunk and Redux Saga?",
        "Redux Thunk lets action creators return functions (`async (dispatch, getState) => ...`) for simple async fetches with minimal learning curve. Redux Saga uses ES6 Generator functions (`takeLatest`, `call`, `put`) for complex concurrency like debouncing, cancellation, and multi-step workflows (though RTK Query/TanStack Query replaces many Saga use cases today)."
      ),
    ]
  ),

  makeReactTopic(
    10,
    "advanced-and-scenario-based-questions",
    "Advanced and Scenario-Based Questions",
    "Advanced",
    ["error-boundaries", "ssr", "hydration", "architecture"],
    [
      rq(
        91,
        "What are Error Boundaries in React?",
        "Error Boundaries are class components implementing `static getDerivedStateFromError` and `componentDidCatch` that catch rendering and lifecycle errors in child component trees below them, showing a fallback UI instead of crashing the entire app. Note they don't catch async errors or event handlers—handle those with `try...catch`."
      ),
      rq(
        92,
        "What is the difference between useEffect and useMemo?",
        "`useMemo` runs DURING rendering to synchronously cache a pure calculation or object reference without side effects. `useEffect` runs AFTER React commits and paints to perform external side effects like network fetches, timers, or subscriptions."
      ),
      rq(
        93,
        "What is prop drilling, and how can you avoid it?",
        "Prop drilling is passing props through multiple intermediate wrapper components that don't use them just to reach a deeply nested child. Avoid it via component composition (`children`), React Context API, or lightweight state stores like Zustand/Redux."
      ),
      rq(
        94,
        "What is hydration in React?",
        "Hydration is the client-side step after Server-Side Rendering (SSR) where React downloads the JS bundle on the browser, attaches event listeners, and reconciles existing server-rendered HTML markup (`hydrateRoot`) instead of throwing away and recreating DOM nodes from scratch."
      ),
      rq(
        95,
        "What is server-side rendering (SSR)?",
        "SSR executes React components on a Node/edge server per request (used in Next.js or Remix) to send complete, populated HTML immediately to the browser—improving initial First Contentful Paint and search engine indexing before client hydration completes."
      ),
      rq(
        96,
        "What is the difference between CSR and SSR?",
        "In Client-Side Rendering (CSR, like a Vite SPA), the server sends an empty HTML shell and JavaScript builds the entire UI in the browser (fast subsequent transitions, slower initial content/SEO). In SSR, the server sends ready HTML per request (faster first visible content and stronger SEO, at higher server compute cost)."
      ),
      rq(
        97,
        "How do you handle API race conditions in React?",
        "When Request A resolves slower than Request B (e.g., rapid tab clicks or search typing), use `AbortController` inside `useEffect` cleanup to cancel superseded fetches, or track a boolean `let ignore = false` cleanup flag (or TanStack Query) so outdated responses never overwrite newer state."
      ),
      rq(
        98,
        "How would you manage global state in a large React application?",
        "Separate **server state** (API caching, pagination, optimistic updates via TanStack Query or RTK Query) from **client UI state** (modals, filters, session via Zustand or Redux Toolkit, plus Context strictly for low-frequency theme/locale), keeping component-local UI state inside `useState`."
      ),
      rq(
        99,
        "How would you structure a scalable React project?",
        "Organize by feature/domain (`src/features/auth/`, `src/features/checkout/` holding feature components, hooks, and API services together) alongside shared `components/ui/`, `hooks/`, `services/apiClient`, `utils/`, and `routes/`—keeping files cohesive and avoiding deep nested dependencies."
      ),
      rq(
        100,
        "How would you debug and optimize a React application in production?",
        "Use React DevTools Profiler and Chrome Performance flame charts to locate wasted re-renders and long tasks, check Network/Lighthouse Core Web Vitals (LCP/INP/CLS), analyze bundle size for large dependencies (`vite-bundle-visualizer`), inspect Sentry hidden source-map stack traces, and apply lazy splitting, virtualization, and selective memoization."
      ),
    ]
  ),
];
