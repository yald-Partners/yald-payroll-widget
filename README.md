# yald-payroll-widget

Quatre simulateurs de paie à intégrer sur n'importe quel site, **par script ou par iframe**. Le calcul est délégué à l'API publique [mon-entreprise](https://mon-entreprise.urssaf.fr/développeur/api) de l'Urssaf. Aucun cookie, aucune mesure d'audience, aucune dépendance.

Documentation complète et démonstration : [yald-partners.org/outils/widget-simulateur](https://yald-partners.org/outils/widget-simulateur/). Proposé par [YALD Partners](https://yald-partners.org/).

## Simulateurs

| Nom | Calcul |
|---|---|
| `cout-employeur` | Du salaire brut au coût employeur et au net |
| `net-brut` | Du salaire net au brut et au coût employeur |
| `budget-embauche` | D'un budget mensuel au salaire brut et net possibles |
| `heures-sup` | Montant brut des heures supplémentaires, net en plus, coût en plus |

## Option 1 : script

```html
<div data-yald-simulateur="cout-employeur"></div>
<script src="https://yald-partners.org/widget/v1/simulateur.js" async></script>
```

- Un seul script suffit pour plusieurs simulateurs sur une même page.
- Le widget s'affiche dans un Shadow DOM : il ne modifie pas vos styles et vos styles ne le modifient pas.
- Votre site a une CSP ? Ajoutez `https://yald-partners.org` dans `script-src` et `https://mon-entreprise.urssaf.fr` dans `connect-src`.
- Vous préférez héberger le fichier vous-même ? `dist/simulateur.js` est identique à la version en ligne.

## Option 2 : iframe

```html
<iframe src="https://yald-partners.org/embed/cout-employeur/" title="Simulateur coût employeur"
        width="100%" height="540" loading="lazy" style="border:0;max-width:460px"></iframe>
```

- Adresses : `/embed/cout-employeur/`, `/embed/net-brut/`, `/embed/budget-embauche/`, `/embed/heures-sup/` (hauteur conseillée 640 px pour ce dernier).
- Ces pages sont les seules du site autorisées dans un cadre. Elles portent leur propre CSP (`frame-ancestors *`) et sont exclues de l'indexation (`noindex`).
- Votre site a une CSP ? Ajoutez `https://yald-partners.org` dans `frame-src`.

## Attribution facultative

Par défaut, le simulateur affiche « Simulateur proposé par YALD Partners ». Pour masquer ce lien :

- script : `data-attribution="non"` ;
- iframe : `?attribution=0` à la fin de l'adresse.

La mention « Calcul : moteur public de l'Urssaf » reste toujours affichée.

## Données et confidentialité

Les données ne partent qu'au clic sur « Calculer » : montants saisis, statut cadre, effectif et date du jour, envoyés à l'API de l'Urssaf. Le script et les pages d'iframe sont servis par yald-partners.org (Cloudflare), sans cookie. Si votre site a une politique de confidentialité, mentionnez cet envoi à l'Urssaf.

## Limites

Ce sont des estimations : CDI à temps plein, sans convention collective particulière, avec les valeurs par défaut du modèle de l'Urssaf. Elles ne remplacent ni un bulletin de paie ni un conseil.

## Versions

Le chemin `/widget/v1/` et les adresses `/embed/` restent stables. Une évolution incompatible prendrait un nouveau numéro de version.

## Licence

MIT.
