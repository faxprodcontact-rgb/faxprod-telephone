/*
 * Service worker de l'app FaxProd du téléphone : la page s'ouvre même sans réseau (dernière version gardée).
 * Réseau d'abord, copie gardée ensuite ; seulement les fichiers de la page elle-même, jamais les appels à GitHub
 * (les données restent chiffrées dans le stockage de la page).
 */
const CACHE = 'faxprod-telephone'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copie = r.clone()
          void caches.open(CACHE).then((c) => c.put(e.request, copie))
        }
        return r
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html') || caches.match('./')))
  )
})
