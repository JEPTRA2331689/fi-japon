# F1 Japon — contexte du projet

Site en français pour le Grand Prix du Japon : une voiture de F1 en 3D, pilotée par le scroll, vit une « aventure » sur 7 chapitres, dans une esthétique ukiyo-e / sumi-e. Une page `/affiches` vend 3 affiches (interface de démonstration seulement, sans paiement).

Toujours répondre à l'utilisateur en français.

## Lancer

- `npm install`, puis `npm run dev` (http://localhost:8090).
- Le port 5173 est bloqué sur la machine d'origine : le script `dev` force donc `--port 8090 --strictPort`.
- Pour l'aperçu dans l'app Claude, ajouter à `.claude/launch.json` une configuration `npm run dev` sur le port 8090.
- `npm run build` passe. Il signale un chunk d'environ 1,2 Mo ; c'est connu, un découpage du code est possible.

## Pile

Toutes les versions sont exactes (épinglées) :

- Vite 5.4.10
- React 18.3.1
- three 0.169.0
- @react-three/fiber 8.17.10
- drei 9.114.0
- @react-three/postprocessing 2.16.3
- gsap 3.12.5 (ScrollTrigger)
- lenis 1.1.14
- react-router-dom 6.27.0

## Architecture

- `src/store.js` contient :
  - `story` = `{ target, current }`, l'état narratif partagé hors de React ;
  - `runtime.lenis` et `scrollToTarget` ;
  - les données `POSTERS` et `FORMATS`, et le formateur de prix `euro()`.
  - En dev, `window.__story` est exposé pour le débogage.
- `src/App.jsx` :
  - détecte le mouvement réduit et le mobile (≤ 768px) ;
  - branche Lenis sur le ticker GSAP ;
  - remonte en haut et appelle `ScrollTrigger.refresh` à chaque changement de route ;
  - gère l'état du panier ;
  - affiche `Stage` (canvas fixe), `Nav` et les routes `/`, `/affiches` et `*`.
- `src/pages/Home.jsx` : 7 chapitres (灯 速 蛇 門 停 勝 絵). Chaque section a un ScrollTrigger (`start 'top center'`, ou `'top top'` pour la hero ; `end 'bottom center'`) qui fixe `story.target = i + progress`. Les sections sont sticky (`.chapter__track` puis `.chapter__sticky`).
- `src/pages/Posters.jsx` fixe `story.target = 6.6`, c'est-à-dire la vitrine. On y trouve 3 affiches (`aka` rouge 45 €, `ai` indigo 55 €, `kin` or 65 €), un format XL à +25 €, un panier, un toast et une note de démonstration au clic sur « Commander ».
- `src/components/Ink.jsx` : filtres SVG d'encre, tracé du circuit en huit (`circuitPoints` / `circuitD`), Hanko, silhouettes, rouleaux `Emaki` animés par la variable CSS `--p`.
- `src/three/` :
  - `World.jsx` : un seul `useFrame` amortit `story.current` vers `target` (λ 3.2, dt plafonné à 0.1).
  - La voiture reste à l'origine et c'est le monde qui défile de `d` le long de +Z ; `d` est interpolé dans `D_KEYS`.
  - Les caméras C0 à C6 sont des tableaux `[px,py,pz,lx,ly,lz,fov]`, interpolés en smoothstep.
  - Positions le long de la piste : portique des feux -4, torii -85, stand -105, arrivée -140.
  - `Car.jsx` : la voiture. `Props.jsx` : Gantry, Torii, Pit, Finish, Pedestal, Scenery. `textures.js` : textures dessinées sur canvas.
  - `Stage.jsx` : Canvas `flat`, brouillard blanc (22 à 110), périmètre d'erreur. L'EffectComposer (Bloom, bruit MULTIPLY, Vignette) n'est actif que sur bureau sans mouvement réduit.
- `src/styles.css` : tout le système de style, avec un bloc mobile et un bloc mouvement réduit.

## Règles de style « Exaggerated Minimalism »

- Couleurs : noir #000, blanc #FFF, rouge #FF0000, gris #4B5563 et #E5E7EB.
- Titres en Archivo Black, majuscules, `clamp(3rem,12vw,12rem)`, line-height .85, tracking -0.05em. Hors de la hero, `clamp(3rem,9vw,10rem)`.
- Mots en contour : stroke 1.5px, tracking -0.02em.
- Numéros d'index décoratifs en #E5E7EB, avec `aria-hidden`.
- Boutons et cartes : inversion des couleurs instantanée au survol. Cartes avec une bordure haute de 2px.
- Liens de navigation barrés au survol.
- Focus : contour rouge de 3px, décalé de 4px.
- Exigences : contraste WCAG AA, `aria-label` sur les contrôles à icône seule, respect de `prefers-reduced-motion`.
- Aucune marque ni logo officiel F1, FIA ou Suzuka. Tout est original, et le pied de page porte une mention de non-affiliation.

## Pièges déjà résolus (ne pas réintroduire)

- **Canvas invisible** : le canvas est en z-index -1, donc `body` doit rester transparent et le fond doit être porté par `html`.
- **Contour des titres** : un `-webkit-text-stroke` sur une police variable comme Inter fait apparaître les recouvrements de glyphes. D'où le passage à Archivo Black, avec `font-synthesis: none`.
- **Titres coupés** : `.line` utilise `clip-path: inset(0 -100vw 0 -2rem)` et `white-space: nowrap`.
- **Avertissements GSAP « target not found »** : ne pas animer une NodeList vide.
- **Volet du navigateur masqué** : il tourne à environ 1,5 fps. Pour les captures, forcer `__story.current = __story.target`.

## Limites connues

- La fluidité n'a pas été observée à pleine vitesse.
- Le cône du mont lointain paraît plat sous certains angles.
