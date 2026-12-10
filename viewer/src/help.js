// GIN²CO — help for the co-branded demonstrator (GIP set): your role, the project cycle, a guide per space, a glossary
// and step-by-step demonstration paths; plus the guided tour shown at a profile's first sign-in. Data are fictitious.
import { STEPS, PHASES } from './projects.js';
import { MEMBERS, RIGHTS, ACTOR } from './store.js';

const L = (fr, en) => ({ fr, en });
const SECTIONS = ['role', 'cycle', 'spaces', 'glossary', 'paths'];
const T = {
  fr: { title: 'Aide', intro: 'Cette aide explique ce que vous pouvez faire selon votre profil, le cycle d’un projet et les fonctions de chaque espace. Les données du démonstrateur sont fictives.',
    sec: { role: 'Votre rôle', cycle: 'Le cycle d’un projet', spaces: 'Guide par espace', glossary: 'Glossaire', paths: 'Parcours de démonstration' },
    tour: 'Relancer la visite guidée', you: (n, a) => `Vous êtes connecté(e) en tant que ${n} (${a}).`, mission: 'Votre mission', can: 'Ce que vous pouvez faire', expect: 'Ce qu’on attend de vous', start: 'Par où commencer', spacesL: 'Espaces ouverts', dashL: 'Tableaux de bord', none: 'aucun',
    cyc: ['Phase', 'Étape', 'Produit par', 'Vérifié par', 'Validé par'], take: 'Prendre ce profil', open: 'Ouvrir', profile: 'Profil', steps: 'Étapes', reset: 'Pour rejouer un parcours depuis le début, utilisez « Réinitialiser les données » dans le menu de votre profil (en haut à droite), si l’option est proposée, ou videz les données du site dans votre navigateur.' },
  en: { title: 'Help', intro: 'This help explains what you can do with your profile, the project cycle and the functions of each space. The demonstrator’s data are fictitious.',
    sec: { role: 'Your role', cycle: 'The project cycle', spaces: 'Guide by space', glossary: 'Glossary', paths: 'Demonstration paths' },
    tour: 'Replay the guided tour', you: (n, a) => `You are signed in as ${n} (${a}).`, mission: 'Your mission', can: 'What you can do', expect: 'What is expected of you', start: 'Where to start', spacesL: 'Spaces open to you', dashL: 'Dashboards', none: 'none',
    cyc: ['Phase', 'Step', 'Produced by', 'Checked by', 'Validated by'], take: 'Use this profile', open: 'Open', profile: 'Profile', steps: 'Steps', reset: 'To replay a path from the start, use “Reset data” in your profile menu (top right) if offered, or clear the site data in your browser.' },
};

const RIGHT_L = {
  editAsset: L('modifier les fiches des ouvrages', 'edit asset records'), addAsset: L('ajouter un ouvrage au registre', 'add an asset to the register'), manageData: L('gérer les comptes et les imports', 'manage accounts and imports'),
  manageProject: L('piloter les projets de votre ministère et valider leurs étapes', 'run your ministry’s projects and validate their steps'), proposeIdea: L('proposer une idée de projet', 'propose a project idea'),
  keepPPT: L('tenir le programme de préinvestissement triennal : signaler les doublons, retenir les idées', 'keep the three-year pre-investment programme: flag duplicates, retain ideas'),
  avisBTAP: L('rendre l’avis du BTAP à la porte PIP', 'give the BTAP opinion at the PIP gate'), avisACGP: L('rendre l’avis de l’ACGP (bloquant) à la porte PIP', 'give the ACGP opinion (blocking) at the PIP gate'),
  suspend: L('suspendre un projet en mise en œuvre et lever la suspension', 'suspend a project under implementation and lift the suspension'), decidePIP: L('décider l’inscription au PIP et valider la pertinence', 'decide PIP entry and validate relevance'),
  reportProgress: L('rendre compte de l’avancement des travaux', 'report the progress of works'), publishReport: L('publier le rapport semestriel', 'publish the half-yearly report'),
  seizeCCIP: L('saisir le CCIP d’un désaccord', 'refer a disagreement to the CCIP'), arbitrate: L('arbitrer les conflits et suivre les protocoles', 'arbitrate disputes and follow protocols'),
  checkQuality: L('renseigner les points de contrôle de votre ressort', 'fill in the checkpoints in your remit'), assignTask: L('attribuer des tâches', 'assign tasks'),
  uploadDoc: L('déposer des documents', 'upload documents'), publishDoc: L('publier des documents', 'publish documents'), comment: L('commenter et échanger', 'comment and discuss'),
};
const SPACE_L = { home: L('Accueil', 'Home'), map: L('Carte', 'Map'), assets: L('Registre', 'Register'), dash: L('Priorisation', 'Prioritisation'), proj: L('Projets', 'Projects'), collab: L('Collaboration', 'Collaboration'), ged: L('Documents (GED)', 'Documents (EDMS)') };
const VIEW_L = { ministre: L('Vue stratégique', 'Strategic view'), mo: L('Programmation', 'Programming'), tech: L('État technique', 'Technical condition'), bailleur: L('Bancabilité', 'Bankability'), audit: L('Contrôle des données', 'Data control') };

const ROLE = {
  sect: { mission: L('Vous portez les projets de votre ministère : vous les identifiez, faites produire les études, rédigez la fiche projet, passez les marchés, suivez les travaux et réceptionnez les ouvrages.', 'You carry your ministry’s projects: you identify them, have the studies produced, write the project sheet, run procurement, follow works and accept the assets.'),
    expect: L('Valider les étapes qui vous reviennent, accepter les livrables vérifiés, tenir les fiches des ouvrages à jour et passer les projets en entretien à la réception définitive.', 'Validate the steps that fall to you, accept checked deliverables, keep asset records up to date and hand projects over to maintenance at final acceptance.'),
    start: L('Ouvrez l’accueil : le bandeau « À traiter » liste les livrables à accepter et les étapes prêtes à valider. Depuis la fiche d’un ouvrage sur la carte, « Proposer une idée de projet » l’inscrit au PPT.', 'Open the home page: the “To handle” banner lists deliverables to accept and steps ready to validate. From an asset record on the map, “Propose a project idea” enters it in the PPT.') },
  btap: { mission: L('Vous tenez le programme de préinvestissement triennal (PPT) et accompagnez la maturation des projets jusqu’à la porte PIP.', 'You keep the three-year pre-investment programme (PPT) and support project preparation up to the PIP gate.'),
    expect: L('Examiner les idées (doublons, rétention), vérifier les fiches d’identification et les études de faisabilité, confirmer l’alignement stratégique et rendre votre avis à la porte PIP.', 'Review ideas (duplicates, retention), check identification sheets and feasibility studies, confirm strategic alignment and give your opinion at the PIP gate.'),
    start: L('Projets → « Programme triennal (PPT) » : la colonne « Recoupements » signale les idées qui portent sur les mêmes ouvrages.', 'Projects → “Three-year programme (PPT)”: the “Overlaps” column flags ideas on the same assets.') },
  acgp: { mission: L('Vous contrôlez la conformité des études, de la passation et des livrables. Votre avis à la porte PIP est bloquant et vous pouvez suspendre un projet en mise en œuvre.', 'You check the compliance of studies, procurement and deliverables. Your opinion at the PIP gate is blocking and you can suspend a project under implementation.'),
    expect: L('Rendre un avis motivé sur chaque livrable soumis (conforme, avec réserves, non conforme), renseigner les points de contrôle, suspendre en cas de manquement grave puis lever la suspension.', 'Give a reasoned opinion on each submitted deliverable (compliant, with reservations, non-compliant), fill in checkpoints, suspend in case of serious failure, then lift the suspension.'),
    start: L('L’accueil liste les livrables qui attendent votre vérification ; chaque ligne ouvre l’onglet « Étapes, livrables et avis » du projet.', 'The home page lists deliverables waiting for your check; each line opens the project’s “Steps, deliverables and opinions” tab.') },
  dgip: { mission: L('Vous validez la pertinence des projets identifiés, décidez leur inscription au PIP, suivez leur exécution et publiez le rapport semestriel.', 'You validate the relevance of identified projects, decide their entry into the PIP, monitor their execution and publish the half-yearly report.'),
    expect: L('Décider à la porte PIP une fois les avis BTAP et ACGP rendus (inscrire, ajourner ou rejeter), accepter les fiches projet, publier le rapport chaque semestre.', 'Decide at the PIP gate once the BTAP and ACGP opinions are in (enter, defer or reject), accept project sheets, publish the report every half-year.'),
    start: L('L’accueil signale les décisions PIP en attente ; Projets → « CCIP » donne les indicateurs et le PIP consolidé.', 'The home page flags pending PIP decisions; Projects → “CCIP” gives the indicators and the consolidated PIP.') },
  ccip: { mission: L('Vous assurez le secrétariat du CCIP : suivi des six indicateurs, registre des conflits, arbitrage et protocoles de collaboration.', 'You run the CCIP secretariat: the six indicators, the dispute register, arbitration and collaboration protocols.'),
    expect: L('Arbitrer les conflits en moins de 30 jours, suivre la signature des protocoles, évaluer les acteurs chaque année.', 'Arbitrate disputes within 30 days, follow the signature of protocols, assess actors every year.'),
    start: L('Projets → « CCIP » : les conflits ouverts depuis plus de 30 jours sont surlignés.', 'Projects → “CCIP”: disputes open for more than 30 days are highlighted.') },
  gouv: { mission: L('Vous suivez le patrimoine et le PIP sans intervenir dans le cycle.', 'You follow the assets and the PIP without acting in the cycle.'),
    expect: L('Consulter la vue stratégique, les indicateurs du CCIP et le PIP consolidé ; commenter si besoin.', 'Consult the strategic view, the CCIP indicators and the consolidated PIP; comment if needed.'),
    start: L('L’accueil affiche votre tableau de bord ; Projets → « CCIP » donne les indicateurs.', 'The home page shows your dashboard; Projects → “CCIP” gives the indicators.') },
  ptf: { mission: L('Vous suivez les projets que vous financez.', 'You follow the projects you fund.'),
    expect: L('Consulter l’avancement, les montants engagés et décaissés et la bancabilité des ouvrages ; commenter.', 'Consult progress, committed and disbursed amounts and the bankability of assets; comment.'),
    start: L('Projets → « Projets » n’affiche que les projets que vous financez.', 'Projects → “Projects” shows only the projects you fund.') },
  ageroute: { mission: L('Vous êtes maître d’ouvrage délégué des projets routiers qui vous sont confiés : vous conduisez la passation, suivez les travaux et prononcez la réception provisoire à la place du ministère.', 'You are the delegated project owner of the road projects entrusted to you: you run procurement, follow the works and pronounce provisional acceptance in place of the ministry.'),
    expect: L('Accepter les livrables de passation et de travaux une fois vérifiés, rendre compte de l’avancement, valider les étapes de passation, de travaux et de réception provisoire. Le ministère reprend la main à la réception définitive.', 'Accept procurement and works deliverables once checked, report progress, validate the procurement, works and provisional acceptance steps. The ministry takes over again at final acceptance.'),
    start: L('L’accueil liste les livrables à accepter et les étapes prêtes à valider sur vos projets délégués.', 'The home page lists deliverables to accept and steps ready to validate on your delegated projects.') },
  ansr: { mission: L('Vous surveillez l’état du réseau routier : vous inspectez les ouvrages et tenez à jour leur note d’état, leur IRI et leur date d’inspection.', 'You monitor the condition of the road network: you inspect assets and keep their condition rating, IRI and inspection date up to date.'),
    expect: L('Mettre à jour les fiches après chaque inspection (note, IRI, date, observations) ; signaler les ouvrages critiques. Vous ne modifiez ni les coûts ni le financement.', 'Update records after each inspection (rating, IRI, date, notes); flag critical assets. You change neither costs nor funding.'),
    start: L('Patrimoine → Registre → « Modifier » sur un ouvrage ; la vue « Contrôle des données » montre les inspections anciennes.', 'Assets → Register → “Edit” on an asset; the “Data control” view shows old inspections.') },
  bet: { mission: L('Vous produisez les études, les maquettes et les plans des projets auxquels vous êtes affecté.', 'You produce the studies, models and drawings of the projects you are assigned to.'),
    expect: L('Soumettre vos livrables pour vérification et reprendre ceux jugés non conformes (nouvel indice P02, P03…).', 'Submit your deliverables for checking and revise those found non-compliant (new revision P02, P03…).'),
    start: L('L’accueil liste les livrables à reprendre ; l’onglet « Maquette 3D » d’un projet montre la maquette.', 'The home page lists deliverables to revise; a project’s “3D model” tab shows the model.') },
  entreprise: { mission: L('Vous réalisez les travaux des projets qui vous sont attribués.', 'You carry out the works of the projects awarded to you.'),
    expect: L('Soumettre le plan d’assurance qualité, le journal, les essais et les situations ; rendre compte de l’avancement ; produire les dossiers de réception.', 'Submit the quality plan, site diary, tests and payment statements; report progress; produce the acceptance records.'),
    start: L('Projets → votre projet → « Étapes, livrables et avis ».', 'Projects → your project → “Steps, deliverables and opinions”.') },
  controle: { mission: L('Vous contrôlez l’exécution des travaux sur le chantier.', 'You supervise works on site.'),
    expect: L('Vérifier les livrables de l’entreprise avant l’ACGP et renseigner les points de contrôle de chantier.', 'Check the contractor’s deliverables before ACGP and fill in the site checkpoints.'),
    start: L('L’accueil liste les livrables qui attendent votre vérification.', 'The home page lists deliverables waiting for your check.') },
  admin: { mission: L('Vous administrez la plateforme : comptes, imports, paramètres.', 'You administer the platform: accounts, imports, settings.'),
    expect: L('Vous n’avez pas de rôle dans le cycle des projets et ne validez aucun contenu.', 'You have no role in the project cycle and validate no content.'),
    start: L('Vous voyez tous les espaces en lecture ; la gestion des données est dans le menu de votre profil.', 'You see all spaces read-only; data management is in your profile menu.') },
  usager: { mission: L('Vous empruntez les routes ou vivez à proximité : vous signalez les dégradations que vous constatez.', 'You use the roads or live nearby: you report the damage you see.'),
    expect: L('Envoyer une photo, un message ou une note vocale, en français ou dans votre langue. Un technicien de l’ANSR contrôle chaque signalement avant de l’intégrer.', 'Send a photo, a message or a voice note, in French or your language. An ANSR technician reviews each report before integrating it.'),
    start: L('Entretien → Signalements des usagers ; ou, sans compte, le QR code posé sur l’ouvrage.', 'Maintenance → User reports; or, without an account, the QR code on the asset.') },
};

const SPACES = [
  { id: 'home', n: L('Accueil', 'Home'), t: L('Le bandeau en haut résume ce qui vous attend selon votre rôle ; « Voir le détail » descend à la liste. Viennent ensuite votre tableau de bord, puis « À traiter », « Projets suivis » et « Mes tâches ». Chaque ligne ouvre l’élément concerné.', 'The banner at the top sums up what is waiting for you according to your role; “See details” scrolls to the list. Then come your dashboard, then “To handle”, “Projects followed” and “My tasks”. Each line opens the item concerned.') },
  { id: 'map', n: L('Patrimoine — Carte', 'Assets — Map'), t: L('La carte montre les ouvrages colorés selon leur état, les flux agricoles, les bassins et les projets en cours (étiquettes avec le code du projet). Les ouvrages projetés apparaissent en pointillé. Cliquer un ouvrage ouvre sa fiche : état, impact, maquette 3D, projet en cours, projets réceptionnés et « Proposer une idée de projet ». Le curseur d’enveloppe à droite montre les ouvrages finançables.', 'The map shows assets coloured by condition, farm flows, basins and ongoing projects (labels with the project code). Planned assets appear dashed. Clicking an asset opens its record: condition, impact, 3D model, ongoing project, received projects and “Propose a project idea”. The envelope slider on the right shows fundable assets.') },
  { id: 'assets', n: L('Patrimoine — Registre', 'Assets — Register'), t: L('Le registre liste tous les ouvrages avec leur note d’état, leur coût de remise en état et leur date d’inspection. Le ministère sectoriel peut modifier une fiche ou ajouter un ouvrage ; chaque modification est tracée dans le journal.', 'The register lists all assets with their condition rating, repair cost and inspection date. The sector ministry can edit a record or add an asset; each change is logged.') },
  { id: 'dash', n: L('Patrimoine — Priorisation', 'Assets — Prioritisation'), t: L('Classement des ouvrages selon des critères pondérables (état, trafic, flux, aléa…) et comparaison de scénarios d’enveloppe.', 'Ranking of assets by weighted criteria (condition, traffic, flows, hazard…) and comparison of envelope scenarios.') },
  { id: 'proj', n: L('Projets', 'Projects'), t: L('Trois vues : « Programme triennal (PPT) » pour les idées en maturation, « Projets » pour le portefeuille, « CCIP » pour les indicateurs et les conflits. Seul le code du projet est affiché ; l’intitulé apparaît au survol. Dans l’espace d’un projet : « Synthèse », « Fiche projet » (annexe 3), « Étapes, livrables et avis » (circuit, porte PIP, suspension, passage en entretien), « Maquette 3D », « Tâches », « Documents », « Discussions », « Équipe et historique ».', 'Three views: “Three-year programme (PPT)” for ideas under preparation, “Projects” for the portfolio, “CCIP” for indicators and disputes. Only the project code is shown; the title appears on hover. In a project space: “Summary”, “Project sheet” (annex 3), “Steps, deliverables and opinions” (circuit, PIP gate, suspension, hand-over to maintenance), “3D model”, “Tasks”, “Documents”, “Discussions”, “Team and history”.') },
  { id: 'photos', n: L('Photos d’inspection', 'Inspection pictures'), t: L('Dans une maquette 3D, sélectionnez un élément dégradé (dans la vue ou dans le tableau) : trois vignettes apparaissent sous ses propriétés — vue d’ensemble, détail du défaut, mesure. Un clic ouvre la visionneuse. Ce sont des illustrations fictives générées d’après le matériau et le désordre consignés ; elles seront remplacées par des photos de terrain au fur et à mesure.', 'In a 3D model, select a degraded element (in the view or the table): three thumbnails appear under its properties — overview, defect detail, measurement. A click opens the viewer. They are fictitious illustrations generated from the recorded material and defect; they will be replaced by field photos over time.') },
  { id: 'maint', n: L('Entretien', 'Maintenance'), t: L('Cinq onglets. Préventif : alertes de visite et d’entretien ; l’échéance = dernière réalisation + intervalle, réduit selon la durée de service, l’état, le trafic et l’aléa inondation, puis aligné sur la saison des pluies. Curatif : programme sur 12 mois des éléments Dégradés ou Critiques, sous contrainte de budget, d’équipes, d’engins et de saison ; le ministère propriétaire enregistre une version, un autre membre la valide, ce qui crée les interventions. Suivi : programmée → ordre de service → en cours → réalisée → réceptionnée (ANSR, ou bureau de contrôle au-delà de 1 milliard GNF avec AGEROUTE). Historique : depuis l’intégration de l’ouvrage, ou depuis la programmation du projet pour un ouvrage neuf ; exports Excel et Word. Surveillance : tout ce qui renseigne sur l’état en dehors des visites — signalements des usagers (photos, message ou note vocale, en français ou en langue locale, interprétés par l’IA), campagnes de drone et passages satellite (radar Sentinel-1, interférométrie) ; une seule file de contrôle, filtrable par source, où un technicien de l’ANSR valide chaque observation ; un risque imminent déclenche une alerte automatique (ANSR et gestionnaire du réseau, copie à AGEROUTE, visible sur leur accueil) et un bandeau « en attente de constat » ; QR codes des ouvrages et page publique sans compte ; la carte affiche les zones en eau détectées. Chaque mise à jour crée une version : rien n’est écrasé.', 'Five tabs. Preventive: visit and upkeep alerts; due date = last completion + interval, shortened by service life, condition, traffic and flood hazard, then aligned with the rainy season. Repairs: 12-month programme of the Poor or Critical elements, under budget, crew, plant and season constraints; the owner ministry saves a version, another member validates it, which creates the interventions. Follow-up: scheduled → work order → in progress → completed → accepted (ANSR, or the supervision engineer above GNF 1 billion with AGEROUTE). History: since the asset was integrated, or since the project was programmed for a new asset; Excel and Word exports. Monitoring: everything that informs on the condition outside visits — user reports (photos, message or voice note, in French or a local language, interpreted by AI), drone campaigns and satellite passes (Sentinel-1 radar, interferometry); a single review queue, filterable by source, where an ANSR technician validates each observation; an imminent risk triggers an automatic alert (ANSR and the network manager, copied to AGEROUTE, shown on their home page) and a « waiting for inspection » banner; asset QR codes and a public page without an account; the map shows the water detected. Every update creates a version: nothing is overwritten.') },
  { id: 'reports', n: L('Rapports', 'Reports'), t: L('Le menu « Rapports » propose les rapports ouverts à votre profil : état du patrimoine, registre des ouvrages, programmation sous enveloppe, fiche projet, rapport d’avancement, registre des livrables, rapport semestriel du PIP, tableau de bord du CCIP. Les rapports Word comportent une page de garde, un sommaire, des tableaux et des graphiques ; les classeurs ont un onglet « Lisez-moi ». Des raccourcis existent dans le registre, l’espace d’un projet et la vue CCIP. L’IRI, la VAN et le TRIE renseignés y sont repris.', 'The “Reports” menu offers the reports open to your profile: asset condition, asset register, programming within the envelope, project sheet, progress report, deliverables register, half-yearly PIP report, CCIP dashboard. Word reports include a cover page, contents, tables and charts; workbooks have a “Read me” sheet. Shortcuts exist in the register, a project space and the CCIP view. The IRI, NPV and EIRR entered are included.') },
  { id: 'collab', n: L('Collaboration', 'Collaboration'), t: L('Tâches attribuées, discussions et fil d’activité. Les éléments sont rattachés à un code de projet ou d’ouvrage.', 'Assigned tasks, discussions and activity feed. Items are linked to a project or asset code.') },
  { id: 'ged', n: L('Documents (GED)', 'Documents (EDMS)'), t: L('Documents classés par projet et par phase, nommés selon l’ISO 19650 (le champ projet reprend le code sans tirets, par exemple MTP25001). Statuts : S0 en cours, partagé, A1 publié, archivé ; révisions P01, P02… puis C01. La recherche accepte un code de projet. Droits : l’État voit tous les documents ; les intervenants (bureau d’études, entreprise, bureau de contrôle) ne voient que les projets dont ils sont titulaires. Les avis portent sur la version en vigueur d’un document partagé ; ils se ferment dès qu’une nouvelle version est déposée ou que le document est publié, et une version remplacée est verrouillée : seul son auteur garde l’accès. Le journal des actions enregistre dépôts, versions, statuts, avis et consultations (export Excel). Recherche instantanée par mot-clé, commune, type d’ouvrage, entreprise et période.', 'Documents filed by project and phase, named per ISO 19650 (the project field is the code without dashes, e.g. MTP25001). Statuses: S0 work in progress, shared, A1 published, archived; revisions P01, P02… then C01. Search accepts a project code. Rights: the State sees every document; contributors (design consultant, contractor, supervision engineer) only the projects they are contracted on. Opinions are given on the current version of a shared document; they close as soon as a new version is uploaded or the document is published, and a superseded version is locked: only its author keeps access. The action log records uploads, versions, statuses, opinions and views (Excel export). Instant search by keyword, municipality, asset type, company and period.') },
  { id: 'assistant', n: L('Assistant de requêtes', 'Query assistant'), t: L('En bas à droite : posez une question sur le patrimoine ou tapez un code d’ouvrage ou de projet (par exemple MTP-26-002) pour l’ouvrir.', 'Bottom right: ask a question about the assets or type an asset or project code (e.g. MTP-26-002) to open it.') },
];

const GLOSS = [
  ['PIP', L('Programme d’investissements publics : projets inscrits et financés.', 'Public investment programme: projects entered and funded.')],
  ['PPT', L('Programme de préinvestissement triennal : idées et projets en maturation, tenu par le BTAP.', 'Three-year pre-investment programme: ideas and projects under preparation, kept by BTAP.')],
  ['BTAP', L('Dans le démonstrateur : acteur qui tient le PPT, accompagne la maturation et rend un avis à la porte PIP.', 'In the demonstrator: actor that keeps the PPT, supports preparation and gives an opinion at the PIP gate.')],
  ['ACGP', L('Dans le démonstrateur : acteur du contrôle de conformité ; avis bloquant à la porte PIP, peut suspendre un projet.', 'In the demonstrator: compliance control actor; blocking opinion at the PIP gate, can suspend a project.')],
  ['DGIP', L('Dans le démonstrateur : acteur qui valide la pertinence, décide l’inscription au PIP, suit l’exécution et publie le rapport semestriel.', 'In the demonstrator: actor that validates relevance, decides PIP entry, monitors execution and publishes the half-yearly report.')],
  ['CCIP', L('Dans le démonstrateur : comité de coordination ; suit six indicateurs et arbitre les conflits entre acteurs.', 'In the demonstrator: coordination committee; follows six indicators and arbitrates disputes between actors.')],
  [L('Porte PIP', 'PIP gate'), L('Étape entre formulation et mise en œuvre : avis BTAP, avis ACGP, puis décision DGIP. Un avis défavorable, une non-conformité ou un ajournement renvoie le projet en formulation.', 'Step between formulation and implementation: BTAP opinion, ACGP opinion, then DGIP decision. An unfavourable opinion, a non-compliance or a deferral sends the project back to formulation.')],
  [L('Code projet', 'Project code'), L('<ministère>-<année>-<numéro>, par exemple MTP-25-001 ; un code n’est jamais réutilisé.', '<ministry>-<year>-<number>, e.g. MTP-25-001; a code is never reused.')],
  ['S0', L('Livrable en cours de production.', 'Deliverable in progress.')],
  ['S1', L('Livrable soumis pour vérification ; le vérificateur est alerté.', 'Deliverable submitted for checking; the checker is alerted.')],
  [L('Vérifié', 'Checked'), L('Tous les vérificateurs ont rendu un avis favorable ou avec réserves ; reste l’acceptation.', 'All checkers gave a favourable opinion or one with reservations; acceptance remains.')],
  ['A1 / C01', L('Livrable accepté et publié ; la version est figée (C01).', 'Deliverable accepted and published; the version is frozen (C01).')],
  ['P01, P02…', L('Indice de révision : un avis « non conforme » renvoie le livrable en S0 avec l’indice suivant.', 'Revision index: a “non-compliant” opinion sends the deliverable back to S0 with the next index.')],
  ['HDM', L('Modèle de la Banque mondiale pour l’évaluation économique des routes (version 4 en service, version 5 annoncée pour 2027). Ses résultats (VAN, TRIE) peuvent être saisis dans la fiche projet.', 'World Bank model for the economic appraisal of roads (version 4 in use, version 5 announced for 2027). Its results (NPV, EIRR) can be entered in the project sheet.')],
  ['IRI', L('Indice international d’uni, en m/km : mesure la régularité de la chaussée, donnée d’entrée de HDM. Sans mesure saisie, le démonstrateur en déduit une valeur fictive de la note d’état ; l’IRI est repris dans les rapports.', 'International Roughness Index, in m/km: measures pavement smoothness, an HDM input. Without a measured value, the demonstrator derives a fictitious one from the condition rating.')],
  [L('VAN, TRIE', 'NPV, EIRR'), L('Valeur actuelle nette et taux de rentabilité interne économique, issus d’une étude économique (par exemple HDM) ; saisis dans la fiche projet, joints à l’avis du BTAP et repris dans les rapports.', 'Net present value and economic internal rate of return, from an economic study (e.g. HDM); entered in the project sheet, attached to the BTAP opinion and used in reports.')],
  [L('Note d’état', 'Condition rating'), L('1 Bon : pas de désordre significatif. 2 Moyen : désordres légers, surveillance et entretien courant. 3 Dégradé : fonction ou niveau de service altéré, sans risque sécuritaire imminent. 4 Critique : risque sécuritaire imminent (et seulement dans ce cas), y compris une piste dont les coupures isolent des villages (30 jours par an ou plus) ; un bandeau « Restriction ou fermeture recommandée » s’affiche alors sur l’ouvrage. Recalculée au passage en entretien.', '1 Good: no significant defect. 2 Fair: minor defects, monitoring and routine maintenance. 3 Poor: function or level of service impaired, with no imminent safety risk. 4 Critical: imminent safety risk (and only then), including a track whose closures isolate villages (30 days a year or more); a « Restriction or closure recommended » banner is then shown on the asset. Recalculated at the hand-over to maintenance.')],
  [L('Coût de l’inaction', 'Cost of inaction'), L('Pertes annuelles évitables si l’ouvrage n’est pas remis en état (fictif).', 'Avoidable yearly losses if the asset is not repaired (fictitious).')],
  [L('Passage en entretien', 'Hand-over to maintenance'), L('À la réception définitive : l’ouvrage entre ou est mis à jour au registre, sa fiche renvoie au projet, le projet est clos.', 'At final acceptance: the asset enters or is updated in the register, its record links to the project, the project is closed.')],
  [L('Ouvrage projeté', 'Planned asset'), L('Ouvrage neuf d’un projet, affiché en pointillé sur la carte jusqu’à sa mise en service.', 'New asset of a project, shown dashed on the map until it is put into service.')],
  [L('Suspension', 'Suspension'), L('Décidée par l’ACGP en mise en œuvre : gèle livrables, avancement et validation jusqu’à sa levée.', 'Decided by ACGP during implementation: freezes deliverables, progress and validation until lifted.')],
];

const PATHS = [
  { n: L('Inscrire un projet au PIP', 'Enter a project in the PIP'), who: 'm14', pid: 'MTP-26-002',
    s: [L('Prenez le profil DGIP.', 'Use the DGIP profile.'), L('Projets → « Projets » → MTP-26-002 → « Étapes, livrables et avis ».', 'Projects → “Projects” → MTP-26-002 → “Steps, deliverables and opinions”.'), L('Les avis BTAP (favorable) et ACGP (conforme) sont déjà rendus : choisissez « Inscrit au PIP » et enregistrez.', 'The BTAP (favourable) and ACGP (compliant) opinions are already given: choose “Entered in the PIP” and record.'), L('Variante : avec le profil ACGP, passez l’avis à « Non conforme » avec un motif ; le projet revient en formulation.', 'Variant: with the ACGP profile, set the opinion to “Non-compliant” with a reason; the project goes back to formulation.')] },
  { n: L('Faire reprendre un livrable', 'Have a deliverable revised'), who: 'm4', pid: 'MTP-26-001',
    s: [L('Prenez le profil ACGP.', 'Use the ACGP profile.'), L('Ouvrez MTP-26-001 → « Étapes, livrables et avis » : la maquette IFC attend votre avis.', 'Open MTP-26-001 → “Steps, deliverables and opinions”: the IFC model awaits your opinion.'), L('Choisissez « Non conforme », saisissez un motif et rendez l’avis : la maquette repasse en S0, indice P02.', 'Choose “Non-compliant”, type a reason and give the opinion: the model goes back to S0, revision P02.'), L('Prenez le profil du bureau d’études : l’accueil affiche « livrable à reprendre ».', 'Use the design consultant profile: the home page shows “deliverable to revise”.')] },
  { n: L('Proposer une idée et la retenir', 'Propose an idea and retain it'), who: 'm2', pid: null,
    s: [L('Prenez le profil du ministère des Travaux publics (Ibrahima Sow).', 'Use the Ministry of Public Works profile (Ibrahima Sow).'), L('Patrimoine → carte → cliquez OA-06 → « Proposer une idée de projet », complétez puis « Proposer ».', 'Assets → map → click OA-06 → “Propose a project idea”, fill in, then “Propose”.'), L('Prenez le profil BTAP : Projets → PPT. Signalez MAG-26-003 comme doublon (même piste que MAG-26-002), puis retenez une idée : elle devient un projet à l’étape d’identification.', 'Use the BTAP profile: Projects → PPT. Flag MAG-26-003 as a duplicate (same track as MAG-26-002), then retain an idea: it becomes a project at the identification step.')] },
  { n: L('Suspendre puis lever', 'Suspend, then lift'), who: 'm4', pid: 'MTP-25-001',
    s: [L('Prenez le profil ACGP et ouvrez MTP-25-001 → « Étapes, livrables et avis » (étape Travaux).', 'Use the ACGP profile and open MTP-25-001 → “Steps, deliverables and opinions” (Works step).'), L('« Suspendre le projet », saisissez un motif : avancement, livrables et validation sont gelés.', '“Suspend the project”, type a reason: progress, deliverables and validation are frozen.'), L('« Lever la suspension » pour reprendre.', '“Lift the suspension” to resume.')] },
  { n: L('Mener un projet jusqu’à l’entretien', 'Take a project to maintenance'), who: 'm6', pid: 'MTP-25-001',
    s: [L('Entreprise : soumettez les livrables de l’étape Travaux.', 'Contractor: submit the Works step deliverables.'), L('Bureau de contrôle puis ACGP : rendez les avis et passez les points de contrôle à « Conforme » ou « Réserve planifiée ».', 'Supervision engineer then ACGP: give opinions and set checkpoints to “Compliant” or “Scheduled snag”.'), L('AGEROUTE (Mariam Soumah), maître d’ouvrage délégué : acceptez les livrables et validez l’étape ; même chose pour la réception provisoire. Le ministère des Travaux publics (Fatoumata Camara) reprend la main pour la réception définitive.', 'AGEROUTE (Mariam Soumah), delegated project owner: accept the deliverables and validate the step; same for provisional acceptance. The Ministry of Public Works (Fatoumata Camara) takes over for final acceptance.'), L('À la réception définitive, « Passer en entretien » : sur la carte, OA-01 passe à « Bon » et sa fiche renvoie à MTP-25-001.', 'At final acceptance, “Hand over to maintenance”: on the map, OA-01 turns “Good” and its record links to MTP-25-001.')] },
  { n: L('Arbitrer un conflit et publier le rapport', 'Arbitrate a dispute and publish the report'), who: 'm15', pid: null,
    s: [L('Prenez le profil du secrétariat du CCIP : Projets → « CCIP ».', 'Use the CCIP secretariat profile: Projects → “CCIP”.'), L('Le conflit MAG-26-002 est ouvert depuis plus de 30 jours : saisissez la décision et « Arbitrer » ; l’indicateur des conflits se recalcule.', 'The MAG-26-002 dispute has been open for more than 30 days: type the decision and “Arbitrate”; the dispute indicator is recalculated.'), L('Prenez le profil DGIP : « Publier le rapport semestriel » ; l’indicateur des rapports passe à 2 / an.', 'Use the DGIP profile: “Publish the half-yearly report”; the reports indicator reaches 2 / yr.')] },
];

export function createHelpBoard(el, ctx) {
  const { lang, esc, store } = ctx;
  const t = (k) => T[lang()][k];
  const nm = (o) => (o ? o[lang()] : '');
  const act = (r) => nm(ACTOR[r]) || r;
  let focus = null;

  function role() {
    const me = store.me(), r = ROLE[me.role] || ROLE.admin;
    const rights = Object.keys(RIGHTS).filter((k) => RIGHTS[k].includes(me.role) && RIGHT_L[k]);
    const acc = ctx.access ? ctx.access() : null;
    return `<p><b>${esc(t('you')(me.name, act(me.role)))}</b></p>
      <h5 class="pl-h5">${esc(t('mission'))}</h5><p>${esc(nm(r.mission))}</p>
      <h5 class="pl-h5">${esc(t('can'))}</h5>${rights.length ? `<ul class="hp-ul">${rights.map((k) => `<li>${esc(nm(RIGHT_L[k]))}</li>`).join('')}</ul>` : `<p class="bv-muted">${esc(lang() === 'en' ? 'Read only.' : 'Consultation seule.')}</p>`}
      <h5 class="pl-h5">${esc(t('expect'))}</h5><p>${esc(nm(r.expect))}</p>
      <h5 class="pl-h5">${esc(t('start'))}</h5><p>${esc(nm(r.start))}</p>
      ${acc ? `<p class="cc-note">${esc(t('spacesL'))} : ${esc(acc.spaces.filter((k) => SPACE_L[k]).map((k) => nm(SPACE_L[k])).join(', '))} · ${esc(t('dashL'))} : ${esc(acc.views.length ? acc.views.map((v) => nm(VIEW_L[v])).join(', ') : t('none'))}</p>` : ''}`;
  }
  function cycle() {
    const uniq = (xs) => [...new Set(xs)];
    const rows = STEPS.map((st, i) => {
      const prod = uniq(st.deliv.flatMap((d) => d.prod)), ver = uniq(st.deliv.flatMap((d) => d.ver).concat(st.chk || []));
      const P_ = st.gate ? '—' : st.k === 'ent' ? act('sect') : prod.map(act).join(', ') || '—';
      const V_ = st.gate ? `${act('btap')}, ${act('acgp')}` : ver.map(act).join(', ') || '—';
      return `<tr><td>${esc(nm(PHASES[st.ph]))}</td><td><b>${i + 1}. ${esc(nm(st.n))}</b></td><td>${esc(P_)}</td><td>${esc(V_)}</td><td>${esc(act(st.val))}</td></tr>`;
    }).join('');
    const E = lang() === 'en';
    return `<p>${esc(E ? 'A project goes through 10 steps in 4 phases. A step is validated only when all its deliverables are accepted (A1), its checkpoints are compliant or with a scheduled snag, and by the actor in charge.' : 'Un projet passe par 10 étapes réparties en 4 phases. Une étape n’est validée que si tous ses livrables sont acceptés (A1), ses points de contrôle conformes ou en réserve planifiée, et par l’acteur qui en a la charge.')}</p>
      <div class="bv-table-wrap"><table class="bv-table pf-table hp-t"><thead><tr>${t('cyc').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
      <h5 class="pl-h5">${esc(E ? 'Deliverable circuit' : 'Circuit d’un livrable')}</h5>
      <p class="hp-flow"><span>S0</span>→<span>S1</span>→<span>${esc(E ? 'Checked' : 'Vérifié')}</span>→<span>A1 · C01</span>→<span>${esc(E ? 'Archived' : 'Archivé')}</span></p>
      <p>${esc(E ? 'The producer submits (S1); each checker gives a reasoned opinion in turn; a “non-compliant” opinion sends the deliverable back to S0 with the next revision (P02, P03…); the accepter then publishes it (A1). Deliverables are archived when the project is closed.' : 'Le producteur soumet (S1) ; chaque vérificateur rend à son tour un avis motivé ; un avis « non conforme » renvoie le livrable en S0 avec l’indice suivant (P02, P03…) ; l’accepteur le publie ensuite (A1). Les livrables sont archivés à la clôture du projet.')}</p>
      <h5 class="pl-h5">${esc(E ? 'PIP gate, suspension, maintenance' : 'Porte PIP, suspension, entretien')}</h5>
      <ul class="hp-ul"><li>${esc(E ? 'PIP gate: BTAP opinion and ACGP opinion (blocking), then DGIP decision; unfavourable, non-compliant or deferred → back to formulation.' : 'Porte PIP : avis BTAP et avis ACGP (bloquant), puis décision DGIP ; défavorable, non conforme ou ajourné → retour en formulation.')}</li>
      <li>${esc(E ? 'Suspension: ACGP can suspend a project under implementation; everything is frozen until it lifts the suspension.' : 'Suspension : l’ACGP peut suspendre un projet en mise en œuvre ; tout est gelé jusqu’à la levée.')}</li>
      <li>${esc(E ? 'Maintenance: at final acceptance, the sector ministry hands the project over; the register is updated and the project closed.' : 'Entretien : à la réception définitive, le ministère sectoriel passe le projet en entretien ; le registre est mis à jour et le projet clos.')}</li></ul>`;
  }
  const spaces = () => SPACES.map((x) => `<section class="hp-sp" id="hp-sp-${x.id}"><h5 class="pl-h5">${esc(nm(x.n))}</h5><p>${esc(nm(x.t))}</p></section>`).join('');
  const glossary = () => `<dl class="hp-dl">${GLOSS.map(([k, v]) => `<dt>${esc(typeof k === 'string' ? k : nm(k))}</dt><dd>${esc(nm(v))}</dd>`).join('')}</dl>`;
  function paths() {
    const proj = (code) => (store.state.projects || []).find((p) => p.code === code);
    return `<p class="cc-note">${esc(t('reset'))}</p>${PATHS.map((x, i) => {
      const m = MEMBERS.find((y) => y.id === x.who), p = x.pid && proj(x.pid);
      return `<article class="hm-card hp-path"><header><h4 class="bv-h">${i + 1}. ${esc(nm(x.n))}</h4></header>
        <p class="cc-note">${esc(t('profile'))} : ${esc(m ? `${m.name} — ${act(m.role)}` : '')}${x.pid ? ` · <span class="mono">${esc(x.pid)}</span>` : ''}</p>
        <ol class="hp-ol">${x.s.map((st) => `<li>${esc(nm(st))}</li>`).join('')}</ol>
        <p>${m && store.me().id !== m.id ? `<button type="button" class="bv-btn" data-hp-as="${esc(m.id)}">${esc(t('take'))}</button> ` : ''}${p ? `<button type="button" class="sg-link" data-hp-open="${esc(p.id)}">${esc(t('open'))} ${esc(x.pid)}</button>` : ''}</p></article>`;
    }).join('')}`;
  }
  function render() {
    const body = { role, cycle, spaces, glossary, paths };
    el.innerHTML = `<div class="hp"><div class="hp-head"><h2 class="hp-h">${esc(t('title'))}</h2><button type="button" class="bv-btn" data-hp-tour>${esc(t('tour'))}</button></div>
      <p class="sd-intro">${esc(t('intro'))}</p>
      <nav class="hp-toc">${SECTIONS.map((k) => `<a href="#hp-${k}" data-hp-go="${k}">${esc(t('sec')[k])}</a>`).join('')}</nav>
      ${SECTIONS.map((k) => `<section class="hp-sec" id="hp-${k}"><h3 class="hp-h3">${esc(t('sec')[k])}</h3>${body[k]()}</section>`).join('')}</div>`;
    if (focus) { const f = focus; focus = null; requestAnimationFrame(() => { const x = el.querySelector(`#hp-sp-${f}`) || el.querySelector(`#hp-${f}`); if (x) { x.scrollIntoView({ block: 'start' }); x.classList.add('hp-flash'); setTimeout(() => x.classList.remove('hp-flash'), 1600); } }); }
  }
  el.addEventListener('click', (e) => {
    const g = e.target.closest('[data-hp-go]');
    if (g) { e.preventDefault(); const x = el.querySelector(`#hp-${g.dataset.hpGo}`); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (e.target.closest('[data-hp-tour]')) { ctx.startTour(); return; }
    const a = e.target.closest('[data-hp-as]'); if (a) { store.setUser(a.dataset.hpAs); return; }
    const o = e.target.closest('[data-hp-open]'); if (o) ctx.openProject(o.dataset.hpOpen);
  });
  return { render, open(section) { focus = section; render(); } };
}

/* --- guided tour: a few highlighted stops, shown once per profile and browser */
const TOUR = [
  { sel: '.hm-banner', t: L('Ce bandeau résume ce qui vous attend selon votre rôle. « Voir le détail » descend à la liste des actions.', 'This banner sums up what is waiting for you according to your role. “See details” scrolls to the list of actions.') },
  { sel: '.hm-dash:not([hidden])', t: L('Votre tableau de bord : les indicateurs utiles à votre profil.', 'Your dashboard: the indicators useful to your profile.') },
  { sel: '.ga-item[data-tab=map]', t: L('Patrimoine : la carte, le registre des ouvrages et la priorisation. Cliquez un ouvrage pour ouvrir sa fiche.', 'Assets: the map, the asset register and prioritisation. Click an asset to open its record.') },
  { sel: '.ga-item[data-tab=maint]', t: L('Entretien : alertes de visite préventive, programme curatif sur 12 mois, suivi des interventions, historique et signalements des usagers.', 'Maintenance: preventive visit alerts, 12-month repair programme, intervention follow-up, history and user reports.') },
  { sel: '.ga-item[data-tab=proj]', t: L('Projets : le programme triennal (PPT), le portefeuille avec le cycle en 10 étapes, et la vue CCIP.', 'Projects: the three-year programme (PPT), the portfolio with the 10-step cycle, and the CCIP view.') },
  { sel: '.ga-item[data-tab=collab]', t: L('Collaboration : tâches, discussions et fil d’activité.', 'Collaboration: tasks, discussions and activity feed.') },
  { sel: '.ga-item[data-tab=ged]', t: L('Documents : la GED, classée par projet et par phase selon l’ISO 19650.', 'Documents: the EDMS, filed by project and phase per ISO 19650.') },
  { sel: '.ga-who', t: L('Votre profil : changez-en pour voir la plateforme avec les yeux d’un autre acteur.', 'Your profile: switch to see the platform through another actor’s eyes.') },
  { sel: '.ga-item[data-tab=help]', t: L('L’aide : votre rôle, le cycle, un guide par espace, un glossaire et des parcours de démonstration. Le bouton « ? » en haut ouvre l’aide de l’espace où vous êtes.', 'Help: your role, the cycle, a guide by space, a glossary and demonstration paths. The “?” button at the top opens help for the space you are in.') },
];
export function startTour(lang, onEnd) {
  const stops = TOUR.filter((s) => { const x = document.querySelector(s.sel); return x && x.offsetParent !== null; });
  if (!stops.length) return;
  const E = lang() === 'en';
  const ov = document.createElement('div');
  ov.className = 'tour';
  ov.innerHTML = `<div class="tour-spot"></div><div class="tour-pop" role="dialog" aria-modal="true" aria-labelledby="tour-t"><p class="tour-n mono"></p><p id="tour-t" class="tour-t"></p><div class="tour-b"><button type="button" class="sg-link" data-tour-skip>${E ? 'Skip' : 'Passer'}</button><button type="button" class="bv-btn" data-tour-prev>${E ? 'Back' : 'Précédent'}</button><button type="button" class="btn btn-primary" data-tour-next></button></div></div>`;
  document.body.append(ov);
  const spot = ov.querySelector('.tour-spot'), pop = ov.querySelector('.tour-pop');
  let i = 0;
  const prevFocus = document.activeElement;
  function end() { ov.remove(); document.removeEventListener('keydown', key); window.removeEventListener('resize', place); if (prevFocus && prevFocus.focus) prevFocus.focus(); if (onEnd) onEnd(); }
  function place() {
    const x = document.querySelector(stops[i].sel); if (!x) return;
    x.scrollIntoView({ block: 'nearest' });
    const r = x.getBoundingClientRect(), pad = 6;
    Object.assign(spot.style, { top: `${r.top - pad}px`, left: `${r.left - pad}px`, width: `${r.width + 2 * pad}px`, height: `${Math.min(r.height, window.innerHeight * 0.5) + 2 * pad}px` });
    const pw = Math.min(340, window.innerWidth - 24);
    let left = r.right + 16, top = r.top;
    if (left + pw > window.innerWidth - 12) { left = Math.max(12, Math.min(r.left, window.innerWidth - pw - 12)); top = Math.min(r.top + Math.min(r.height, window.innerHeight * 0.5) + 16, window.innerHeight - 200); }
    Object.assign(pop.style, { left: `${left}px`, top: `${Math.max(12, top)}px`, width: `${pw}px` });
  }
  function show() {
    pop.querySelector('.tour-n').textContent = `${i + 1} / ${stops.length}`;
    pop.querySelector('.tour-t').textContent = stops[i].t[lang()];
    pop.querySelector('[data-tour-prev]').hidden = i === 0;
    pop.querySelector('[data-tour-next]').textContent = i === stops.length - 1 ? (E ? 'Finish' : 'Terminer') : (E ? 'Next' : 'Suivant');
    place(); pop.querySelector('[data-tour-next]').focus();
  }
  function key(e) { if (e.key === 'Escape') end(); else if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft' && i) { i -= 1; show(); } }
  function next() { if (i < stops.length - 1) { i += 1; show(); } else end(); }
  ov.addEventListener('click', (e) => {
    if (e.target.closest('[data-tour-skip]')) end();
    else if (e.target.closest('[data-tour-prev]')) { i -= 1; show(); }
    else if (e.target.closest('[data-tour-next]')) next();
  });
  document.addEventListener('keydown', key);
  window.addEventListener('resize', place);
  show();
}
