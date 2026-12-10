/* Weiterleitung der alten Adressen unter leouli23.github.io (Härtungsplan C1; erzeugt von umzug-c1/baue_weiterleitungen.py,
   nicht von Hand ändern). Gilt für index.html und 404.html jedes umgezogenen Repositorys.
   - Ziel ist fest die neue Adresse NEU + derselbe Pfad (nur die drei bekannten Repositorys, sonst die App), Suche und Anker
     bleiben (z. B. #lesen, ?plan=…, datenschutz/, datei/…). Keine offene Weiterleitung.
   - Alle Seiten unter dieser Adresse teilen einen Gerätespeicher; entfernt werden die Daten aller umgezogenen Seiten:
     Anmeldung „tpb-auth“ (ohne Löschen bliebe das Refresh-Token ohne Zeitlimit nutzbar), letzter Stand der App mit
     Mitgliederliste, Dateien für unterwegs, Ansicht, Installationshinweis, Stückauswahl der Instrumentenübersicht, Speicher
     und Service Worker der App.
   - Eigene Aufstellungen des Bühnenplaners („buehnenplaner_v1“, mindestens eine Aufstellung mit Inhalt) liegen nur auf dem
     Gerät. Dann wird nicht still weitergeleitet: Die Seite bietet „Als Datei sichern“ (gleiches Format wie „Sichern (Datei)“
     im Bühnenplaner, an der neuen Adresse mit „Laden (Datei)“ zurückholen, und zwar vor dem Anlegen neuer Aufstellungen,
     weil „Laden (Datei)“ alle ersetzt) und „Löschen und weiter“ an. Ohne Inhalt wird
     die leere Aufstellung entfernt und sofort weitergeleitet. */
(function () {
  var NEU = "https://thephilharmonicbrass.github.io";
  var REPOS = ["TPB-App", "TPB-B-hnenplan", "TPB-Schlagwerk-Disposition"];
  var BP_KEY = "buehnenplaner_v1";
  var WEG = ["tpb-auth", "tpb-offline-stand", "tpb-offline-manuell", "tpb-beta-ui", "tpb-install-hint", "tpb_instrumente_v1"];

  var teil = location.pathname.split("/")[1] || "";
  var repo = REPOS.indexOf(teil) >= 0 ? teil : "TPB-App";
  var pfad = location.pathname;
  if (pfad.indexOf("/" + repo + "/") !== 0 || /^\/[^\/]+\/(404\.html|weiter\.(js|css)|sw\.js)$/.test(pfad)) pfad = "/" + repo + "/";
  var ziel = NEU + pfad + location.search + location.hash;

  function speicher(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function entferne(k) { try { localStorage.removeItem(k); } catch (e) { /* ohne Speicher */ } }
  WEG.forEach(entferne);

  var aufraeumen = [];
  try {
    if (window.caches) aufraeumen.push(caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return /^tpb-(ensemble|dateien)-/.test(k); }).map(function (k) { return caches.delete(k); }));
    }));
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) aufraeumen.push(navigator.serviceWorker.getRegistrations().then(function (regs) {
      return Promise.all(regs.filter(function (r) {
        var p = new URL(r.scope).pathname;
        return REPOS.some(function (x) { return p.indexOf("/" + x + "/") === 0; });
      }).map(function (r) { return r.unregister(); }));
    }));
  } catch (e) { /* weiter ohne Aufräumen */ }

  var weg = false;
  function weiter() { if (!weg) { weg = true; location.replace(ziel); } }

  /* Bühnenplaner: eigene Aufstellungen auf dem Gerät? */
  var roh = speicher(BP_KEY), plaene = null;
  if (roh) {
    try {
      var d = JSON.parse(roh);
      if (d && Array.isArray(d.programs) && d.programs.some(function (p) { return p && Array.isArray(p.items) && p.items.length > 0; })) plaene = roh;
    } catch (e) { /* unlesbar: wie leer */ }
    if (!plaene) entferne(BP_KEY);
  }
  if (!plaene) {
    Promise.all(aufraeumen).then(weiter, weiter);
    setTimeout(weiter, 1500);
    return;
  }

  function knopf(text, haupt, tun) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = text; if (haupt) b.className = "haupt";
    b.addEventListener("click", tun);
    return b;
  }
  function zeigen() {
    var box = document.getElementById("sichern");
    if (!box) return;
    var p = document.createElement("p");
    p.textContent = "Auf diesem Gerät liegen eigene Aufstellungen aus dem Bühnenplaner. Bitte zuerst als Datei sichern und an der neuen Adresse im Bühnenplaner unter „Aufstellungen“ → „Laden (Datei)“ wieder öffnen, und zwar bevor du dort neue Aufstellungen anlegst: „Laden (Datei)“ ersetzt alle Aufstellungen auf dem Gerät. Aufstellungen, die in der TPB-App gespeichert sind, bleiben ohnehin erhalten.";
    box.appendChild(p);
    box.appendChild(knopf("Als Datei sichern (buehnenplaene.json)", true, function () {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([plaene], { type: "application/json" }));
      a.download = "buehnenplaene.json";
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }));
    box.appendChild(knopf("Vom Gerät löschen und zur neuen Adresse", false, function () {
      entferne(BP_KEY);
      Promise.all(aufraeumen).then(weiter, weiter);
      setTimeout(weiter, 1500);
    }));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", zeigen); else zeigen();
})();
