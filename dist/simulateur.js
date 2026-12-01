/*! YALD Partners · Widget simulateur de paie v1 · licence MIT · https://yald-partners.org/outils/widget-simulateur/
 * Usage : <div data-yald-simulateur="cout-employeur"></div>  modes : cout-employeur | net-brut | budget-embauche | heures-sup
 *         <script src="https://yald-partners.org/widget/v1/simulateur.js" async></script>
 * Option : data-attribution="non" masque le lien vers YALD Partners (la source Urssaf reste affichée).
 * Calcul délégué à l'API publique mon-entreprise de l'Urssaf (modèle « modele-social »), au clic sur « Calculer » uniquement.
 * Aucun cookie, aucun stockage, aucune mesure d'audience. Données envoyées à l'Urssaf : montants, statut cadre, effectif, date.
 */
(() => {
  const API = 'https://mon-entreprise.urssaf.fr/api/v1/evaluate';
  const ORIGIN = 'https://yald-partners.org';
  const R = {
    brut: 'salarié . contrat . salaire brut',
    net: 'salarié . rémunération . net . à payer avant impôt',
    cout: 'salarié . coût total employeur',
    hs: 'salarié . rémunération . heures supplémentaires',
  };
  const HS = 'salarié . temps de travail . heures supplémentaires';
  const MODES = {
    'cout-employeur': { title: 'Du salaire brut au coût employeur', label: 'Salaire brut mensuel (€)', value: 3000, input: R.brut, out: [['cout', 'Coût total employeur'], ['net', 'Salaire net avant impôt']], page: '/simulateur-cout-employeur/' },
    'net-brut': { title: 'Du salaire net au brut', label: 'Salaire net mensuel avant impôt (€)', value: 2000, input: R.net, out: [['brut', 'Salaire brut'], ['cout', 'Coût total employeur']], page: '/simulateur-salaire-net-brut/' },
    'budget-embauche': { title: 'Quel salaire pour votre budget ?', label: 'Budget mensuel, coût total employeur (€)', value: 3000, input: R.cout, out: [['brut', 'Salaire brut possible'], ['net', 'Salaire net avant impôt']], page: '/simulateur-budget-embauche/' },
    'heures-sup': { title: 'Le coût des heures supplémentaires', label: 'Salaire brut mensuel de base (€)', value: 2500, input: R.brut, hours: true, out: [['hs', 'Montant brut des heures'], ['netPlus', 'Net en plus pour le salarié'], ['coutPlus', "Coût en plus pour l'entreprise"]], page: '/simulateur-heures-supplementaires/' },
  };
  const CSS = `
    :host{all:initial;display:block;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0f1e3d}
    .w{border:1px solid #ddd8cd;border-radius:14px;background:#fff;padding:18px;max-width:440px;box-sizing:border-box}
    h3{font-size:17px;margin:0 0 12px;font-weight:650}
    label{display:block;font-size:13px;font-weight:600;margin:0 0 10px}
    input,select{display:block;width:100%;box-sizing:border-box;margin-top:5px;border:1px solid #b9b7b1;border-radius:8px;padding:9px 10px;font:inherit;color:inherit;background:#fff}
    input:focus,select:focus,button:focus-visible{outline:2px solid #0c6e56;outline-offset:2px}
    button{margin-top:4px;border:0;border-radius:999px;padding:10px 18px;font:inherit;font-weight:600;background:#0c6e56;color:#fff;cursor:pointer}
    button[disabled]{opacity:.6;cursor:wait}
    dl{margin:14px 0 0;display:grid;gap:8px;border-top:1px solid #eee9df;padding-top:12px}
    dl div{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
    dt{font-size:13px;color:#4a5568}dd{margin:0;font-weight:650;white-space:nowrap}
    .err{color:#8a1c1c;font-size:13px;margin:10px 0 0}
    .foot{margin:12px 0 0;font-size:12px;color:#4a5568}
    .foot a{color:#0c6e56}
    [hidden]{display:none!important}`;
  const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
  const today = () => { const d = new Date(); return [d.getDate(), d.getMonth() + 1].map((n) => String(n).padStart(2, '0')).join('/') + '/' + d.getFullYear(); };
  const call = async (situation, keys) => {
    const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ situation, expressions: keys.map((k) => R[k]) }) });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    return Object.fromEntries(keys.map((k, i) => { const v = data.evaluate?.[i]?.nodeValue; if (typeof v !== 'number') throw new Error('valeur'); return [k, v]; }));
  };
  let uid = 0;

  function mount(host) {
    if (host.shadowRoot || host.dataset.yaldMounted) return;
    host.dataset.yaldMounted = '1';
    const mode = MODES[host.getAttribute('data-yald-simulateur')] || MODES['cout-employeur'];
    // Attribution facultative : attribut data-attribution="non", ou ?attribution=0 sur les pages /embed/ (iframe).
    const noAttr = host.getAttribute('data-attribution') === 'non' || (host.hasAttribute('data-embed') && new URLSearchParams(location.search).get('attribution') === '0');
    const id = `yald-sim-${++uid}`;
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style>
      <form class="w" novalidate aria-labelledby="${id}-t">
        <h3 id="${id}-t">${mode.title}</h3>
        <label>${mode.label}<input name="montant" type="number" inputmode="decimal" min="100" max="100000" step="0.01" value="${mode.value}" required></label>
        ${mode.hours ? '<label>Heures supplémentaires dans le mois<input name="heures" type="number" inputmode="decimal" min="1" max="60" step="0.5" value="10" required></label>' : ''}
        <label>Statut<select name="cadre"><option value="non">Non cadre</option><option value="oui">Cadre</option></select></label>
        <label>Effectif de l'entreprise<input name="effectif" type="number" inputmode="numeric" min="1" max="100000" step="1" value="10" required></label>
        <button type="submit">Calculer</button>
        <p class="err" role="alert" hidden></p>
        <dl aria-live="polite" hidden>${mode.out.map(([k, l]) => `<div><dt>${l}</dt><dd data-k="${k}"></dd></div>`).join('')}</dl>
        <p class="foot">Calcul : moteur public de l'Urssaf (mon-entreprise), CDI temps plein, estimation.${noAttr ? '' : ` Simulateur proposé par <a href="${ORIGIN}${mode.page}" target="_blank" rel="noopener">YALD Partners</a>.`}</p>
      </form>`;
    const form = root.querySelector('form');
    const err = root.querySelector('.err');
    const dl = root.querySelector('dl');
    const btn = root.querySelector('button');
    const fail = (m) => { err.textContent = m; err.hidden = false; dl.hidden = true; };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      err.hidden = true;
      const montant = Number(String(form.montant.value).replace(',', '.'));
      const effectif = Math.round(Number(form.effectif.value));
      if (!(montant >= 100 && montant <= 100000)) return fail('Saisissez un montant mensuel entre 100 et 100 000 €.');
      if (!(effectif >= 1 && effectif <= 100000)) return fail("Saisissez un effectif d'au moins 1 salarié.");
      const base = { 'salarié . contrat': "'CDI'", 'salarié . contrat . statut cadre': form.cadre.value === 'oui' ? 'oui' : 'non', 'entreprise . salariés . effectif': effectif, [mode.input]: `${montant} €/mois`, date: today() };
      let heures = 0;
      if (mode.hours) {
        heures = Number(String(form.heures.value).replace(',', '.'));
        if (!(heures > 0 && heures <= 60)) return fail("Saisissez un nombre d'heures entre 1 et 60.");
      }
      btn.disabled = true; btn.textContent = 'Calcul…';
      try {
        let v;
        if (mode.hours) {
          const avec = await call({ ...base, [HS]: `${heures} heures/mois` }, ['hs', 'net', 'cout']);
          const sans = await call(base, ['net', 'cout']);
          v = { hs: avec.hs, netPlus: avec.net - sans.net, coutPlus: avec.cout - sans.cout };
        } else v = await call(base, mode.out.map(([k]) => k));
        for (const [k] of mode.out) root.querySelector(`[data-k="${k}"]`).textContent = eur.format(v[k]);
        dl.hidden = false;
      } catch (x) {
        fail("Le service de calcul de l'Urssaf ne répond pas. Réessayez dans un instant.");
      } finally { btn.disabled = false; btn.textContent = 'Calculer'; }
    });
  }
  const scan = () => document.querySelectorAll('[data-yald-simulateur]').forEach(mount);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
})();
