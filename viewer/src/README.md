# Visionneuse GIN²CO — sources

Démonstration openBIM de la page `ginco.html` : un dalot **fictif** en IFC 4, lu dans le navigateur.

| Fichier | Rôle |
|---|---|
| `make_dalot.py` | Génère `../models/DLT01.ifc` (IfcOpenShell) avec le Pset `Pset_GIN2CO_Patrimoine` (données fictives) |
| `ifc_lib.py`, `gen_models.py` | Génèrent les 24 autres maquettes `../models/<code>.ifc` (15 types d'ouvrages). L'élément le plus dégradé porte l'état de l'ouvrage ; la somme des coûts des éléments est égale au coût affiché sur la carte. |
| `viewer.js` | Visionneuse : web-ifc (lecture IFC) + three.js (rendu), sélection, coloration, filtres, tableau triable |

## Reconstruire

```bash
pip install ifcopenshell
python3 make_dalot.py ../models/DLT01.ifc
python3 gen_models.py ../sig-data.json ../models

npm i web-ifc three esbuild
npx esbuild viewer.js --bundle --format=esm --minify --outfile=../gin2co-viewer.js
cp node_modules/web-ifc/web-ifc.wasm ../

# plateforme (SIG, espaces, GED, entretien…) et page publique de signalement
npm i esbuild leaflet@1.9.4 exceljs@4.4.0 docx qrcode-generator@1.4.4
npx esbuild sig.js --bundle --format=esm --splitting --minify --outdir=.. --entry-names=gin2co-sig --chunk-names=sig-chunks/[name]-[hash]
npx esbuild signal.js --bundle --format=esm --minify --outfile=../gin2co-signal.js
```

Licences : three.js (MIT), web-ifc (MPL-2.0).

## SIG d'aide à la décision

| Fichier | Rôle |
|---|---|
| `gen_sig.py` | Génère `../sig-data.json` : 25 ouvrages fictifs, maille population / aléa inondation / géotechnique, points de trafic, équipements, volet financier. Les emplacements sont calés sur un rendu OpenStreetMap (z14) assemblé dans `mosaic.png` (terre / eau / voirie / zones humides) ; toutes les valeurs sont fictives. |
| `sig.js` | Carte Leaflet + fond OpenStreetMap : couches, score multicritère à poids réglables, enveloppe budgétaire, classement, lien vers la maquette 3D (DLT01). |

```bash
npm i leaflet
npx esbuild sig.js --bundle --format=esm --minify --outfile=../gin2co-sig.js
cp node_modules/leaflet/dist/leaflet.css ../
```

Licences : Leaflet (BSD-2-Clause). Fond de carte © contributeurs OpenStreetMap (ODbL).

## Liaison carte → 3D

Depuis la fiche d'un ouvrage sur la carte, « Voir en 3D » zoome sur l'ouvrage puis ouvre un panneau plein écran avec sa maquette. Les couches actives au moment du clic sont reprises : dans la scène (sol teinté, bloc géotechnique, lame d'eau de référence, étiquette de trafic, repères des équipements à moins de 500 m) et dans le panneau latéral (mini-carte et valeurs).

## Impact et assistant de requêtes

| Fichier | Rôle |
|---|---|
| `impact.py` | Exécuté par `gen_sig.py` : calcule pour chaque ouvrage l'impact (aire de desserte, flux agricoles depuis des bassins fictifs, surface et ménages protégés), l'efficacité actuelle et après réhabilitation, le verdict (suffisant ≥ 85 %, à renforcer, à compléter) et le complément chiffré. |
| `assistant.js` | Interpréteur de requêtes local (FR/EN, sans IA générative) : filtres sur les ouvrages, actions sur la carte (couches, couleurs, budget, poids), ouverture des maquettes et requêtes sur leurs éléments. |

## Démonstrateurs par zone

Chaque zone a sa page : `ginco-benin.html` (patrimoine urbain, FCFA) et `ginco-guinee.html` (routes et flux agricoles, GNF). La page `ginco.html` sert d'accueil et redirige les anciennes ancres `#demo` et `#sig` vers le Bénin. Les mêmes modules (`sig.js`, `viewer.js`, `assistant.js`) lisent le profil de zone dans `meta.zone` du fichier de données : devise, familles, sols, équipements, sources de financement et vocabulaire de l'assistant.

| Fichier | Rôle |
|---|---|
| `gen_sig_gn.py` | Génère `../gn/sig-data.json` : 25 ouvrages routiers fictifs, maille de 600 m, trafic, équipements, axes d'arrière-pays, bassins de production et marchés fictifs. Les flux agricoles suivent le réseau routier (plus court chemin pondéré sur un rendu OpenStreetMap z13). |
| `impact_gn.py` | Exécuté par `gen_sig_gn.py` : flux traversant chaque ouvrage, restrictions liées à l'état, jours de coupure (submersion, bourbiers), pertes après récolte, ménages agricoles reliés, efficacité, verdict et complément chiffré. |
| `gen_models_gn.py` | Génère `../gn/models/<code>.ifc` (pont à poutres, dalots, buse métallique, radier submersible, sections de route, pistes en latérite et en terre). Coûts en GNF, cohérents avec la carte. |

```bash
python3 gen_sig_gn.py ../gn/sig-data.json        # à lancer à côté de mosaic.png (tuiles z13)
python3 gen_models_gn.py ../gn/sig-data.json ../gn/models
```

## Démonstrateur co-marqué : cadre intégré des investissements publics (jeu de profils `gip`)

La page `demo-ondrg/index.html` charge la plateforme avec `profileSet: 'gip'`. Les profils sont ceux du cadre intégré : ministères sectoriels (`sect`, dont la Direction nationale des infrastructures), AGEROUTE (`ageroute`, maître d'ouvrage délégué des projets routiers pour la passation, les travaux et la réception provisoire), Agence nationale de surveillance des routes (`ansr`, inspections : note, IRI, date), BTAP, ACGP, DGIP, secrétariat du CCIP, gouvernance en consultation (`gouv`), partenaire financier (`ptf`), intervenants (bureau d'études, entreprise, bureau de contrôle) et administrateurs. `plateforme-guinee.html` garde son jeu de profils générique. Toutes les données sont fictives.

| Fichier | Rôle |
|---|---|
| `store.js` | Jeu `gip` : membres, espaces, vues de tableau de bord et droits (proposer une idée, tenir le PPT, avis BTAP, avis ACGP, suspendre, décider l'inscription au PIP, rendre compte, rapport semestriel, saisir le CCIP, arbitrer). Stockage local séparé (`-gip`). |
| `projects.js` | Cycle générique en 7 étapes ; avec le jeu `gip`, remplacé par le cycle en 10 étapes et 4 phases (`GIP_STEPS`) : identification, faisabilité, APS, APD et fiche projet, porte PIP, passation, travaux, réceptions, entretien. |
| `gip.js` | Espace Projets du jeu `gip` : codification `<MIN>-<AA>-<NNN>` (seul le code est affiché, l'intitulé au survol, dans l'en-tête et la fiche), porte PIP (avis BTAP, avis ACGP bloquant, décision DGIP ; retour en formulation sinon), circuit des livrables (S0 → S1 → vérifié → A1/C01 → archivé, indices P01, P02… à chaque non-conformité), suspension par l'ACGP, fiche projet (annexe 3), passage en entretien, alertes par rôle pour la page d'accueil. |
| `ppt.js` | Programme de préinvestissement triennal tenu par le BTAP : idées proposées depuis la fiche d'un ouvrage ou saisies, ouvrage neuf placé sur la carte, recoupements, doublons, rétention en projet sous le même code. Les codes ne sont jamais réutilisés. |
| `hdm.js` | Données économiques : IRI à côté de la note d'état (valeur fictive déduite de la note si aucune mesure n'est saisie) et périmètre des modèles de chaussée (les ouvrages d'art en sont exclus). La fiche projet reçoit la VAN, le TRIE et le scénario retenu (pièce de l'avis du BTAP à la porte PIP, non bloquante). Ces données sont reprises dans les rapports. |
| `reports.js` | Rapports Word (.docx) et classeurs (.xlsx) produits dans le navigateur, filtrés par profil : état du patrimoine (ISO 55001 § 9.1), registre des ouvrages (ISO 55001 § 7.5), programmation sous enveloppe, fiche projet (annexe 3), rapport d'avancement (ISO 21502), registre des livrables (ISO 19650-2), rapport semestriel du PIP, tableau de bord du CCIP. Page de garde co-marquée, sommaire, tableaux et graphiques ; onglet « Lisez-moi » dans les classeurs. |
| `photos.js` | Photos d'inspection des éléments dégradés (démonstrateur co-marqué) : trois vues par élément (ensemble, détail, mesure) dessinées par le code d'après le matériau et le désordre de la maquette, marquées « illustration fictive » ; pastilles dans la vue 3D, vignettes et visionneuse. Une photo de terrain déclarée dans `viewer/gn/photos/manifest.json` remplace l'illustration (voir `viewer/gn/photos/LISEZ-MOI.md`). |
| `help.js` | Aide du démonstrateur : votre rôle (selon le profil connecté), le cycle d'un projet, un guide par espace, un glossaire et des parcours de démonstration avec bascule de profil ; bouton « ? » contextuel dans l'en-tête ; visite guidée à la première connexion d'un profil dans le navigateur. |
| `ccip.js` | Vue CCIP : six indicateurs calculés sur les projets, registre des conflits (alerte au-delà de 30 jours), PIP consolidé, rapports semestriels, évaluation annuelle des acteurs, protocoles de collaboration. Ouverte à la gouvernance en lecture. |

Passage en entretien : à la réception définitive, le ministère sectoriel verse l'ouvrage au registre (note d'état remise à « Bon », coût de remise en état et date d'inspection mis à jour, donc score et priorité recalculés) ; un ouvrage neuf passe de la couche « ouvrages projetés » au registre ; la fiche de l'ouvrage renvoie au code du projet. Le nommage ISO 19650 des documents reprend le code du projet sans tirets (`MTP25001-…`). L'assistant et la GED retrouvent un projet par son code.


## État « Critique » (règle)
Un élément est noté 4 Critique si et seulement si son désordre implique un risque sécuritaire imminent (texte du désordre explicite : risque de rupture, de ruine, de chute, d'effondrement, d'accident, d'instabilité). Les désordres sans enjeu de sécurité immédiat (fossés, signalisation, ensablement, chaussée des pistes) sont plafonnés à 3 Dégradé, sauf la chaussée d'une piste dont les coupures isolent des villages (30 jours par an ou plus, `isolating()` dans `gen_models_gn.py` et `safety.js`). Dans le démonstrateur co-brandé, un ouvrage noté 4 porte le bandeau « Restriction ou fermeture recommandée » (carte, registre, maquette 3D). Voir `gen_models.py` (`assign(..., safety=...)`) et `gen_models_gn.py` (`SAFETY`). Les maquettes 3D n'affichent plus de pastilles : les photos d'inspection sont consultables depuis le panneau de l'élément.


## Entretien (démonstrateur ONDRG)
- `maintcore.js` : moteur sans interface. Il contient :
  - les gammes préventives et leurs intervalles, ajustés selon la durée de service, l'état, le trafic et l'aléa inondation, puis alignés sur la saison des pluies ;
  - les besoins curatifs, tirés des éléments notés Dégradé ou Critique ;
  - le planificateur sur 12 mois, qui respecte le budget, les équipes, les ateliers d'engins et la saison des pluies ;
  - l'historique ;
  - les données d'amorçage fictives.
- `maint.js` : l'espace Entretien, avec cinq onglets (préventif, curatif, suivi, historique, signalements). Les rôles suivent le cadre GIP : observer, décider, exécuter, contrôler.
- Versions : toute mise à jour ajoute une version, qu'il s'agisse d'une intervention, du programme, d'un signalement, d'une fiche du registre ou d'un élément. Rien n'est écrasé.
- Début de l'historique : à l'intégration de l'ouvrage dans le système pour les ouvrages existants, à la programmation du projet pour les ouvrages créés par un projet.
- `ai.js`, `sigbox.js`, `signal.js` : signalements des usagers, page publique `demo-ondrg/signaler.html` ouverte par QR code, interprétation par IA. Voir `ARCHITECTURE-IA-SIGNALEMENTS.md`.
- `gen_conditions.py` : produit `gn/conditions.json` (état de chaque élément IFC) à partir des maquettes.


## Drone et satellite (télédétection)
Onglet « Surveillance » de l'espace Entretien (`tele.js`, qui réunit depuis décembre 2026 les anciens onglets « Drone et satellite » et « Signalements et observations ») : campagnes de drone (détections rattachées aux éléments de la maquette, mesures comparées à la campagne précédente), passages radar Sentinel-1 (zones en eau, avec une fausse alerte rejetée) et série d'interférométrie (InSAR) sur un remblai. Chaque détection devient une observation au format `gin2co.observation/1.1`, contrôlée par l'ANSR dans la même file que les signalements des usagers. Un risque imminent nouveau déclenche une alerte automatique et un bandeau « en attente de constat » (fiche de la carte, vue 3D) ; la note d'état ne change qu'après le constat. La carte propose la couche « Zones en eau détectées (satellite radar) ». Un bouton simule l'arrivée d'un passage radar ou d'un vol de drone pour montrer la chaîne complète. Toutes les données sont fictives.


## Navigation (démonstrateur co-brandé)
Chaque écran a sa propre adresse (`#/maint/surv`, `#/proj/<id>/<onglet>`, `#/map/<ouvrage>`, `#/3d/<ouvrage>`…) : les boutons Précédent et Suivant du navigateur et le geste retour du téléphone fonctionnent, et un lien ouvre directement l'écran voulu après connexion. Fermer la vue 3D retire son entrée de l'historique. La plateforme générique n'est pas concernée.


## GED : droits, versions, journal, recherche (démonstrateur co-brandé)
`ged_cde.js` : l'État (niveaux 1 à 4 et administration) voit tous les documents ; les intervenants (bureau d'études, entreprise, bureau de contrôle) ne voient que les projets dont ils sont titulaires et leurs propres documents en cours ; les partenaires financiers, les documents publiés des projets financés. Les avis (favorable, avec réserves, défavorable) portent uniquement sur la version en vigueur d'un document partagé (S2) ; ils se ferment dès qu'une nouvelle version est déposée ou que le document est publié, et une version remplacée est verrouillée pour tous, État compris : seul son auteur garde l'accès (la personne si elle est membre de la plateforme, sinon son organisme). Le journal des actions (dépôt, version, statut, avis, consultation, rattachement) est en ajout seul et s'exporte en Excel. La recherche est instantanée (index préparé, insensible aux accents) par mot-clé, commune, type d'ouvrage, entreprise ou organisme et période ; environ 130 documents fictifs d'exploitation et d'entretien sont ajoutés pour la démonstration. Les communes sont une approximation de démonstration.

## Traçabilité des données d'ouvrage (démonstrateur co-brandé)

`trace.js` tient un journal en ajout seul de toute modification d'une fiche d'ouvrage ou de l'état d'un élément : date, auteur, organisme, rôle (la correspondance avec les rôles ISO 19650 est dans `ISO`), droit utilisé (`RIGHT_T`, avec les champs que chaque droit peut modifier), source (formulaire, visite, entretien, réception, observation drone, satellite, terrain ou signalement), valeur avant et après. Chaque entrée porte l'empreinte SHA-256 de son contenu et de l'empreinte précédente (`append`, `verify`) : une retouche directe dans la base est détectée. `sig.js` alimente le journal depuis `updateAsset` (paramètre `meta` : droit et source) et expose la vue dans Patrimoine → Registre ; la fiche d'un ouvrage sur la carte affiche la dernière modification. L'administrateur peut simuler une altération pour la démonstration, puis restaurer la valeur d'origine.

## Collecte terrain sur smartphone (démonstrateur co-brandé)

`field.js` : mode terrain des profils ANSR (Entretien → Surveillance). Hors ligne : position simulée, élément, photo (appareil photo ou photo de démonstration), proposition d'un modèle embarqué simulé (désordre, note, confiance ; pour une vraie photo, un indice de texture calculé sur le téléphone), constat confirmé ou corrigé, enregistrement scellé par une empreinte. À la synchronisation, l'empreinte est vérifiée, un changement de la fiche depuis la collecte est signalé, et l'observation (`src: 'terrain'`) rejoint la file de contrôle. La personne qui a collecté une donnée ne peut pas la valider (profil m22 Ousmane Diallo pour la collecte, m19 Alseny Camara pour le contrôle).

## Sécurité dès la conception et mention « Confidentiel »

L'aide comporte une section « Sécurité dès la conception » (mesures démontrées et mesures prévues en production, cadre juridique guinéen). Le démonstrateur co-brandé, ses rapports Word et Excel, les exports et le paquet hors ligne portent la mention « Confidentiel ». La page générique `plateforme-guinee.html` n'est pas concernée.

## Démonstrateur ONDRG sans nom de plateforme

Le démonstrateur co-brandé n'affiche plus le nom de la plateforme : formulations neutres (« la plateforme », « le démonstrateur », « gestion du patrimoine ») dans les écrans, l'aide, les rapports, les exports et le paquet hors ligne (`ONDRG-demonstrateur.zip`). Les fichiers téléchargés commencent par `ONDRG`. La visionneuse 3D n'affiche pas les noms des jeux de propriétés des maquettes (option `hidePset`). Les identifiants techniques internes (noms des fichiers JavaScript, clés de stockage du navigateur, jeux de propriétés IFC) et la page générique `plateforme-guinee.html` ne changent pas.

