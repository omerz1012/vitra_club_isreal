// Minimal service worker: lets Chrome/Android offer "install app".
// Nothing is cached, so the site always shows fresh content.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
