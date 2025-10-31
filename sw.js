// sw.js - Minimal working service worker

self.addEventListener('install', () => {
  console.log('Service Worker: Installed!');
});

self.addEventListener('activate', () => {
  console.log('Service Worker: Activated!');
});

self.addEventListener('fetch', (event) => {
  console.log('Service Worker: Fetching', event.request.url);
});