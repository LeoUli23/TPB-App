/* TPB-App · Abschalter für den Service Worker der alten Adresse leouli23.github.io/TPB-App (Härtungsplan C1; erzeugt von
   umzug-c1/baue_weiterleitungen.py). Ersetzt den bisherigen Worker beim nächsten Update-Abgleich des Geräts: löscht die
   Speicher der App (tpb-ensemble-…, tpb-dateien-…; fremde Speicher bleiben), meldet sich ab und schickt offene Fenster der
   App an die neue Adresse (Pfad und Anker bleiben). Ohne Fetch-Handler: alle Abrufe gehen direkt ans Netz (dort liegt die
   Weiterleitung, die auch die Gerätedaten räumt). */
const NEU = "https://thephilharmonicbrass.github.io";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => /^tpb-(ensemble|dateien)-/.test(k)).map((k) => caches.delete(k)));
    await self.registration.unregister();
    const fenster = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    await Promise.all(fenster.map((c) => {
      const u = new URL(c.url);
      if (u.origin !== location.origin || !u.pathname.startsWith("/TPB-App/")) return null;
      return c.navigate(NEU + u.pathname + u.search + u.hash).catch(() => null);
    }));
  })());
});
