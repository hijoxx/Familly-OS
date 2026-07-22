// ESM replacement for `use-sync-external-store/shim`.
// React 18+ ships `useSyncExternalStore` natively, so the CJS shim (which does
// `require('react')` and breaks under rolldown-vite's ESM build) is unnecessary.
export { useSyncExternalStore } from 'react'
