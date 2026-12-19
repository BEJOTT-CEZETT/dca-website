// ============================================
// SAISON-KACHEL (z. B. Weihnachtsgruß)
// Einstellungen stehen in projekte.js unter SAISON_KACHEL.
// Die Kachel steht vor dem ersten Projekt und öffnet beim Klick
// ein Overlay mit dem Bild. Sie ist kein Projekt: keine Werkliste,
// keine Vor/Zurück-Navigation.
// ============================================
function saisonKachelEinfuegen(grid) {
    if (typeof SAISON_KACHEL === 'undefined' || !SAISON_KACHEL.aktiv) return;
    const k = SAISON_KACHEL;
    if (k.bis && new Date() > new Date(k.bis + 'T23:59:59')) return;

    // Styles einmalig anlegen
    const css = document.createElement('style');
    css.textContent = `
        .saison-overlay {
            position: fixed; inset: 0; z-index: 10000;
            background: rgba(28, 30, 33, 0.96);
            display: flex; align-items: center; justify-content: center;
            opacity: 0; visibility: hidden;
            transition: opacity 0.4s ease, visibility 0s linear 0.4s;
            cursor: pointer;
        }
        .saison-overlay.offen {
            opacity: 1; visibility: visible;
            transition: opacity 0.4s ease, visibility 0s;
        }
        .saison-karte {
            height: min(90vh, calc(90vw * ${k.hoehe} / ${k.breite}));
            aspect-ratio: ${k.breite} / ${k.hoehe};
            background: center / contain no-repeat;
            box-shadow: 0 2rem 6rem rgba(0,0,0,0.45);
            cursor: default;
        }
        .saison-schliessen {
            position: absolute; top: 1.5rem; right: 2rem;
            background: none; border: 0; padding: 0.5rem;
            color: rgba(255,255,255,0.8);
            font: 300 3.2rem/1 "Segoe UI", -apple-system, sans-serif;
            cursor: pointer;
        }
        .saison-schliessen:hover { color: #fff; }
    `;
    document.head.appendChild(css);

    // Kachel
    const thumb = document.createElement('a');
    thumb.href = '#' + k.anker;
    thumb.className = 'thumb saison-thumb';
    thumb.innerHTML = `
        <img src="${k.vorschau}" alt="${k.alt}" loading="lazy" decoding="async">
        <div class="title">${k.titel}</div>
    `;
    grid.insertBefore(thumb, grid.firstChild);

    // Overlay (Bild als Hintergrund, wie der Bildschutz auf den Projektseiten)
    const overlay = document.createElement('div');
    overlay.className = 'saison-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', k.titel);
    overlay.innerHTML = `
        <button class="saison-schliessen" aria-label="Schließen">&times;</button>
        <div class="saison-karte" role="img" aria-label="${k.alt}"></div>
    `;
    document.body.appendChild(overlay);
    const karte = overlay.querySelector('.saison-karte');

    function oeffnen() {
        karte.style.backgroundImage = `url("${k.bild}")`;
        overlay.classList.add('offen');
        document.documentElement.style.overflow = 'hidden';
    }
    function schliessen() {
        overlay.classList.remove('offen');
        document.documentElement.style.overflow = '';
        if (location.hash === '#' + k.anker) {
            history.replaceState(null, '', location.pathname + location.search);
        }
    }

    thumb.addEventListener('click', e => {
        e.preventDefault();
        history.replaceState(null, '', '#' + k.anker);
        oeffnen();
    });
    overlay.addEventListener('click', e => { if (e.target !== karte) schliessen(); });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && overlay.classList.contains('offen')) schliessen();
    });
    overlay.addEventListener('contextmenu', e => e.preventDefault());

    // Direktlink, z. B. dca.koeln/#weihnachtsgruss
    if (location.hash === '#' + k.anker) oeffnen();
}
