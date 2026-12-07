import { getFirestore, initializeFirestore, connectFirestoreEmulator } from 'firebase/firestore'
import { app, emulatorHost } from './firebase'

// Firestore: preview mode uses initializeFirestore with ssl:true (Cloud Run terminates TLS,
// nginx proxies to emulator over HTTP — avoids mixed-content block from connectFirestoreEmulator)
export const db = emulatorHost
  ? initializeFirestore(app, { host: emulatorHost, ssl: true })
  : getFirestore(app)

// Local dev: connecting an already started Firestore throws, so a hot reload must skip it.
const EMULATOR_CONNECTED_KEY = '__firestore_emulator_connected'

if (
  import.meta.env.DEV &&
  !emulatorHost &&
  !(globalThis as Record<string, unknown>)[EMULATOR_CONNECTED_KEY]
) {
  ;(globalThis as Record<string, unknown>)[EMULATOR_CONNECTED_KEY] = true
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
