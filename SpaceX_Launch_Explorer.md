# Project: SpaceX Launch Explorer

## 1. Project Overview
A web application built with Nuxt 3 that allows users to interactively browse, filter, paginate, and view details and imagery of past and upcoming SpaceX launches.

## 2. Tech Stack & Environment
* **Framework:** Nuxt 3 (Vue 3, Composition API)
* **Language:** TypeScript
* **Styling:** Tailwind CSS
* **Data Fetching:** Nuxt's built-in `useFetch` / `useAsyncData`
* **Image Optimization:** `@nuxt/image`
* **API Engine:** SpaceX REST API v4

## 3. API Integration
**Base URL:** `https://api.spacexdata.com/v4/launches`

**Crucial Note on Pagination:** To support pagination and filtering simultaneously, you **must** use the POST query endpoint.
* **Fetch Paginated Launches:** `POST /launches/query`
* **Fetch Single Launch:** `GET /launches/:id`
* **Image Data Paths:** Images are found in the `links` object (`links.patch.small`, `links.flickr.original`).

## 4. UI/UX: Loading Skeletons & Error Handling
To ensure a high-quality user experience, the agent must implement resilient UI patterns for all network requests.

### Loading Skeletons
* **Implementation:** Always utilize the `pending` or `status` reactive variables provided by Nuxt's `useFetch` or `useAsyncData`.
* **Visuals:** Do NOT use generic loading spinners for list data. Instead, build a skeleton loader component (`<LaunchCardSkeleton />`) that mimics the exact layout of the actual `LaunchCard`.
* **Styling:** Use Tailwind's `animate-pulse` utility classes (e.g., `bg-slate-200 dark:bg-slate-700 rounded`) to block out the image area, title, and text lines. Display a grid of these skeletons while data is fetching.

### Error Handling
* **Implementation:** Always check the `error` reactive variable returned by the fetching composables. 
* **User-Facing UI:** If the API fails or times out, render a dedicated `<ErrorMessage />` component instead of an empty screen or broken UI. 
* **Required Error State Elements:**
  1. A clear, user-friendly message (e.g., "Unable to load SpaceX launches right now.").
  2. The technical error code or message rendered in smaller text for debugging.
  3. A **"Retry" button** that triggers the `refresh` or `execute` function provided by the Nuxt fetching composable to re-attempt the API call without reloading the entire page.

## 5. Development Phases

### Phase 1: Project Setup & Scaffolding
* Initialize a new Nuxt 3 project and configure Tailwind CSS and `@nuxt/image`.
* Create the baseline directory structure (`/pages`, `/components`, `/layouts`, `/types`, `/composables`).
* Define rigorous TypeScript interfaces for the SpaceX API response (`Launch`, `Links`, `PaginatedResponse`).

### Phase 2: Core Data Fetching & State
* Create a composable (`useSpaceXLaunches.ts`) to manage data fetching, pagination state (`currentPage`), and filtering.
* Implement server-side fetching using `useAsyncData` passing the pagination state into the `POST /launches/query` body.
* Expose `data`, `pending`, `error`, and `refresh` variables from the composable to the UI components.

### Phase 3: Interactive UI & Component Implementation
* **Launch Card & Skeleton:** Implement the actual card and its corresponding skeleton loader.
* **Pagination & Controls:** Create Next/Previous buttons, page indicators, and filter toggles ("All", "Past", "Upcoming"). Disable controls appropriately while `pending` is true.
* **Launch Detail View:** Dynamic route (`/launches/[id].vue`). Implement standalone loading and error states for this specific page.

### Phase 4: Polish & Optimization
* Add list transitions (using Vue's `<TransitionGroup>`) and handle empty states (e.g., "No launches found for this filter").
* Ensure a mobile-first, responsive grid layout for the launch cards.

## 6. Strict Coding Guidelines for AI Copilot
* Use the `<script setup lang="ts">` syntax exclusively.
* Leverage Nuxt 3 auto-imports for components, composables, and Vue reactivity APIs.
* **Never ignore network states:** Every component that fetches data MUST explicitly handle the `pending` and `error` states. Do not assume the API will always succeed.
* Pagination state must be tracked via URL query parameters (e.g., `?page=2`).
* Do not use client-only fetching patterns (like `onMounted` with `fetch`) for initial data; always prefer Nuxt's SSR-friendly data fetching methods.