# Signalements des usagers — architecture de l'interprétation par IA

Document de travail DigitInfra pour le démonstrateur GIN²CO / ONDRG. Données fictives.

## 1. Principe

Un usager ou un riverain signale une dégradation : photos, message écrit ou note vocale, en français ou dans une langue locale (soussou, pular, maninka, kissi, toma, kpèlè…).
Une IA transforme ce signalement en **données techniques** : élément de l'ouvrage, désordre, note d'état proposée (1 à 4), risque sécuritaire imminent, action recommandée.
**Un technicien de l'ANSR contrôle, corrige et valide** la proposition avant toute intégration. L'IA ne modifie jamais seule le patrimoine.

Chaque étape ajoute une version au signalement, sans rien écraser :
v1 reçu → v2 interprété par l'IA → v3 validé, rejeté ou visite demandée.

## 2. Chaîne cible

| Étape | Rôle | Brique cible |
|---|---|---|
| 1. Capture | Page publique (QR code posé sur l'ouvrage), application ; plus tard WhatsApp, serveur vocal (USSD/IVR) | Formulaire web, passerelle de messagerie |
| 2. Stockage des médias | Photos et notes vocales chiffrées, métadonnées (ouvrage, date, position facultative) | Stockage objet de l'organisation |
| 3. Reconnaissance vocale | Transcription multilingue des notes vocales | Modèle de reconnaissance vocale adapté aux langues de Guinée |
| 4. Traduction | Traduction en français technique | Modèle de traduction |
| 5. Extraction | Données techniques selon un schéma imposé (ci-dessous), avec les raisons | Modèle de langage, sortie structurée |
| 6. Analyse d'image (option) | Type de désordre visible sur la photo, contrôle de cohérence | Modèle de vision |
| 7. Contrôle humain | Le technicien de l'ANSR valide, corrige ou rejette ; il peut aussi demander une visite | Plateforme GIN²CO, espace Entretien |
| 8. Intégration | Nouvelle version de l'élément et de la fiche du registre, besoin curatif, historique | Plateforme GIN²CO |

## 3. Contrat d'interface (schéma 1.0)

**Requête** : `POST {endpoint}` (JSON).

```json
{ "schema": "1.0", "id": "S-2026-007", "asset": "PR-05", "lang": "fuf",
  "text": null, "audio": "<référence du média>", "photos": 2, "when": "2026-12-09 17:18" }
```

**Réponse** :

```json
{ "model": "…", "transcript": "…", "translation_fr": "…",
  "element": "PR-05-PL3", "part": "chaus",
  "defect": "Plateforme coupée par l'eau", "defect_en": "…",
  "rating": 4, "imminent_risk": true,
  "action": "Signalisation de la coupure, accès de secours…",
  "confidence": 0.74, "rationale": ["…", "…"] }
```

Règle à respecter par le modèle : la note 4 (Critique) n'est proposée que si le désordre implique un risque sécuritaire imminent.
Cela inclut une piste dont les coupures isolent des villages (30 jours par an ou plus).

## 4. Dans le démonstrateur

Le code se trouve dans `ai.js` (moteurs) et `maint.js` (contrôle et intégration).

- **Règles locales** (moteur par défaut, fonctionne hors ligne) : il analyse un message écrit en français à partir de mots-clés et désigne l'élément le plus probable. Il ne transcrit pas les notes vocales.
- **Interprétation simulée** : réservée aux exemples fictifs de notes vocales en langue locale. La traduction affichée a été préparée à l'avance. Aucun enregistrement réel n'est fourni.
- **Service distant** : c'est le contrat ci-dessus. Il s'active si la page déclare `window.GIN2CO_AI = { endpoint: "https://…" }`.
  - Si le service ne répond pas, la plateforme revient aux règles locales.
  - **Aucune clé d'accès ne doit figurer dans la page.** Le point d'accès appartient à l'organisation (serveur mandataire), et c'est ce serveur qui détient les clés des fournisseurs d'IA.
- **Stockage** : la page publique dépose les signalements dans le navigateur (`sigbox.js`). La plateforme les récupère au chargement. En production, ce module est remplacé par l'API de l'organisation.

## 5. Points de vigilance

- **Données personnelles** :
  - recueillir le consentement ;
  - le nom est facultatif et la position aussi ;
  - ne photographier ni visages ni plaques ;
  - fixer une durée de conservation et une procédure d'anonymisation.
- **Hébergement** : il doit respecter les exigences nationales de souveraineté des données.
- **Langues locales** : la qualité de la reconnaissance vocale doit être évaluée langue par langue sur des enregistrements de terrain. Un corpus annoté est à constituer avec les partenaires.
- **Responsabilité** : la décision reste au technicien. Le taux de correction de l'IA est suivi pour améliorer les modèles.
- **Urgence** : la page publique n'est pas un numéro d'urgence ; elle le dit explicitement.
