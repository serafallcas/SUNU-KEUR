# SUNU KËR · Kër Finder Sénégal

Site moderne de recherche et de proposition de logements au Sénégal : **Dakar, Thiès, Petite Côte et Saint-Louis**.

## Fonctionnalités

- Annonces issues de sites ouverts (expat.com, CoinAfrique, Expat-Dakar, Keur Immo, Loger Dakar…), avec lien vers l'annonce d'origine.
- Filtres par **disponibilité**, **prix**, **zone** et **standing**.
- Carte interactive (OpenStreetMap / CARTO et vue satellite) pour **positionner l'adresse de la cible** et classer les logements par distance.
- Itinéraire Google Maps depuis l'adresse cible.

## Développement (Bolt, StackBlitz ou en local)

Le projet est un projet **Vite** : il s'ouvre directement dans [Bolt](https://bolt.new) en important ce dépôt GitHub.

```bash
npm install
npm run dev      # serveur de développement
npm run build    # build de production dans dist/
npm run preview  # prévisualiser le build
```

Le HTML et le CSS sont dans `index.html`, le JavaScript dans `src/main.js`. La carte (Leaflet + leaflet.markercluster, installés via npm) est dans `src/main.js`, son habillage dans `src/map.css`.

## Mise en ligne (GitHub Pages)

Le workflow `.github/workflows/deploy.yml` construit le site et le publie à chaque push sur `main`. À activer une seule fois :

1. **Settings → Pages** du dépôt.
2. *Source* : **GitHub Actions**.
3. Le site est alors disponible sur `https://serafallcas.github.io/SUNU-KEUR/`.

> Les fonctions d'ajout de photos (stockage partagé) ne sont actives que dans la version hébergée sur Claude ; sur GitHub Pages, le reste du site fonctionne normalement.

## Données

Les prix et disponibilités sont indicatifs et doivent être vérifiés auprès de l'annonceur.
