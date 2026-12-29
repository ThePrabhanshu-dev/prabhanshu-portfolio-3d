// Static asset worker for Freebuff Sites.
// The site is a fully static Vite build; every request is served from the
// uploaded dist/ folder. Missing paths fall back to index.html (spa: true).
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
