// Service worker: deixa o app abrir offline e exibe as notificações agendadas.
const CACHE = 'plano-alimentar-v3';

const SHELL = [
  './',
  'index.html',
  'app.css',
  'icon.svg',
  'manifest.webmanifest',
  'src/main.js',
  'src/ui.js',
  'src/data.js',
  'src/model.js',
  'src/picker.js',
  'src/schedule.js',
  'src/state.js',
  'src/notify.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

// O GitHub Pages responde com `Cache-Control: max-age=600`, então o cache HTTP do
// navegador serviria a versão antiga por até 10 minutos depois de um deploy.
// `cache: 'no-cache'` força uma revalidação condicional: barata (304 quando nada
// mudou) e faz a atualização chegar já no próximo carregamento.
function revalidatingFetch(request) {
  // Requisições de navegação não podem ser reconstruídas; vão como estão.
  if (request.mode === 'navigate') return fetch(request);
  try {
    return fetch(new Request(request, { cache: 'no-cache' }));
  } catch {
    return fetch(request);
  }
}

// Rede primeiro, cache como rede de segurança: o app atualiza sozinho quando
// há conexão e continua abrindo quando não há.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    revalidatingFetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return response;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || caches.match('index.html'))),
  );
});

// Tocar na notificação traz o app para a frente.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const open = clients.find((client) => 'focus' in client);
      if (open) return open.focus();
      return self.clients.openWindow('./');
    }),
  );
});
