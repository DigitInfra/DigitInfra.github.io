# Photos d'inspection du démonstrateur GIN²CO

Les éléments dégradés des maquettes 3D affichent trois vues : `overview` (vue d'ensemble), `detail` (détail du défaut) et `measure` (mesure). Par défaut, ce sont des illustrations fictives générées par le code. Une photo de terrain les remplace dès qu'elle est déclarée dans `manifest.json`.

## Déclarer une photo

Déposer l'image (JPEG, 1600 px de large conseillé) dans ce dossier, puis l'ajouter au manifeste :

```json
{
  "crack_open": { "detail": "fissure-ouverte-detail.jpg", "measure": "fissure-ouverte-mesure.jpg", "credit": "Photo : auteur, lieu, date" },
  "OA-01-PI1": { "overview": "oa01-pile-p1-ensemble.jpg", "credit": "Photo : auteur, date" }
}
```

Une clé de type de défaut s'applique à tous les éléments qui présentent ce défaut ; une clé de code d'élément (étiquette IFC, par exemple `OA-01-PI1`) ne vaut que pour cet élément et passe avant la première.

## Types de défauts et prises de vue utiles

| Clé | Défaut | Prises de vue conseillées |
|---|---|---|
| `crack_fine` | Fissures fines (< 0,3 mm) sur béton ou enduit | détail, mesure au fissuromètre |
| `crack_open` | Fissures ouvertes (0,3 à 1 mm) avec rouille | ensemble, détail, mesure au fissuromètre |
| `spall` | Épaufrures sans armatures apparentes | détail, mesure au mètre |
| `rebar` | Armatures apparentes et corrodées | ensemble, détail, mesure |
| `scour` | Affouillement au pied d'une semelle ou d'une pile | ensemble, détail |
| `silt` | Buse ou dalot ensablé | ensemble (tête de buse), détail |
| `ditch` | Fossé comblé | ensemble, détail |
| `joint` | Joint de chaussée usé et encombré | détail |
| `corr_surf` | Corrosion superficielle (garde-corps, buse) | détail |
| `corr_adv` | Corrosion avancée, fixations desserrées | ensemble, détail |
| `corr_perf` | Corrosion perforante (buse métallique) | détail, mesure |
| `potholes` | Nids-de-poule et orniérage (enrobé) | ensemble, détail, mesure |
| `washboard` | Tôle ondulée (piste en latérite) | ensemble, détail |
| `gullies` | Ravinement de piste | ensemble, détail |
| `mud` | Bourbier et ornières profondes | ensemble, détail |
| `riprap` | Enrochements déplacés | ensemble |
| `sign` | Panneau tordu, délavé ou absent | ensemble |
| `broken` | Garde-corps arraché ou rompu | ensemble, détail |

Ne publier que des photos dont on détient les droits, et indiquer l'auteur dans `credit`.
