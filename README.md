<div align="center">

# AgentOffice Commerce

**Le coworking IA qui fait tourner ton back-office Shopify.**

Lance une tâche. Tes agents IA analysent, préparent et sécurisent les actions à valider.

</div>

---

AgentOffice Commerce n'est ni un chatbot, ni un dashboard Shopify de plus.
C'est un **bureau IA** : vous lancez une mission depuis le Dashboard, et une **équipe de 20 agents spécialisés** travaille ensemble sur Shopify, Google Sheets, fournisseurs, WhatsApp, catalogue, SEO, SAV, prix et marges — puis vous présente des **actions sécurisées à valider**, avec preuves, simulation, score de confiance et rollback.

> Le principe : les modèles IA n'agissent jamais directement. Ils **proposent**, le backend **vérifie**, vous **validez**, puis l'action s'exécute.

## ✨ Ce que fait la V1

- **Dashboard centre de contrôle** — Brief du jour, score boutique (78/100) détaillé, lancement de tâche, mission active, actions à valider, activité récente.
- **Lancement de mission** — champ libre façon Raycast (⌘K) ou missions suggérées ; le Chef de Room compose l'équipe.
- **Espace de travail actif** — animation premium « infinie » montrant les agents en orbite autour de la mission, lignes de connexion vers les sources, cartes d'agents qui passent de *analyse* → *vérification* → *brouillon prêt*, conversation d'équipe en direct, sources consultées, timeline.
- **Agent Anti-Bêtise** — intégré à chaque mission : bloque les actions risquées, vérifie cohérence produit / variante / image / prix et impose la validation humaine.
- **Mode simulation** — « Simulation avant application » détaillant l'impact exact avant tout changement.
- **Centre de validation** — chaque action avec source, agent responsable, risque, score de confiance, preuves, **avant/après**, rollback, et boutons valider / modifier / refuser / demander révision.
- **Historique & Rollback** — chaque modification garde une version précédente restaurable (avec simulation de restauration).
- **Mémoire boutique** — identité de marque, règles Shopify / SEO / fournisseurs / SAV et niveau d'autonomie des agents.
- **Page Agents** — les 20 agents (Direction, Shopify, SEO, Opérations, SAV) avec rôle, accès, actions autorisées et interdictions V1.
- **Missions** — missions immédiates + missions planifiées + **War Room**.
- **Connecteurs** — Shopify, Google Sheets (mapping de colonnes), WhatsApp (brouillons V1), modèles IA.

## 🆕 V2 — finition premium & fonctionnalité réelle

- **Command Palette (⌘K)** — façon Raycast : lancer une mission, chercher une action, un agent, une commande Shopify ou un produit, naviguer partout, au clavier.
- **Mission vivante & multi-états** — l'animation passe par *En cours → Vérification (halo Anti-Bêtise orange) → Bloqué → Actions prêtes*, avec paquets de données qui circulent vers les sources, sources bloquées en orange, et une carte mission qui évolue en direct (jamais 100 % tant que la mission tourne).
- **Drawer détail action** — simulation (ce qui change / ne change pas), preuves, éléments concernés, avant/après, **journal des outils (logs)**, et boutons valider / valider la sélection / demander révision / refuser (avec raison).
- **Side panel agent** — clic sur un agent : statut, accès utilisés, dernières actions, décisions, blocages, messages générés, interdictions V1.
- **Panneau de mission** — objectif, agents mobilisés, données consultées, actions en préparation, risques, prochaine étape.
- **Boutons réellement interactifs** — chaque action change un statut, déclenche un toast premium et met à jour l'activité récente (validation, refus, révision « en cours », rollback, pause, arrêt).
- **Rollback ultra rassurant** — timeline, filtres par type / agent, comparatif avant/après, confirmation et simulation de restauration.
- **Missions planifiées** — vraie modale de création (instruction, fréquence, heure, agents, autonomie, validation requise) ; en V1 elles préparent, elles n'appliquent rien.
- **Système de surfaces hiérarchisé** — cartes primaires (`panel`), secondaires (`surface`) et verre translucide (`glass`) pour les éléments flottants ; ombres douces, typographie renforcée, micro-interactions.

## 🧠 V3 — la couche agents (prête à brancher sur Claude / OpenAI)

Le module `src/lib/agents/` transforme les agents affichés en **vrais spécialistes métier** :

- **`definitions.ts`** — les 20 fiches exécutables (`CommerceAgent`) : mission, **skills typés** (`AgentSkill` avec entrées requises, schéma de sortie, risque, validation), outils autorisés / interdits, données utilisées, règles de décision, quality checks, règles d'escalade, bonne décision vs erreur à éviter, exemple d'output.
- **`prompts.ts`** — un prompt système interne par agent, assemblé avec la mémoire boutique et le contrat de sortie structuré au branchement modèle.
- **`router.ts` — le Skill Engine** : `routeMission()` sélectionne les bons agents selon l'instruction libre (SEO ≠ commandes ≠ War Room), `buildPipeline()` pilote les 7 étapes visibles (compréhension → sélection → collecte → analyse → génération → **vérification Anti-Bêtise** → actions prêtes), et `antiBetiseGate()` applique un contrôle **déterministe** à chaque action (confiance ≥ 80, rollback, envoi externe, marge ≥ 45 %, interdits V1) — affiché en clair dans le drawer d'action.
- **`risk.ts`** — hiérarchie `low / medium / high / critical` avec règles de validation associées.
- **`mockRuns.ts`** — outputs structurés réalistes (`humanMessage` + preuves + `raw` JSON + confiance + risque) et **scorecards** par agent (fiabilité, actions préparées / bloquées, révisions, risques détectés, dernier fait marquant).
- **`SHOP_MEMORY`** (`lib/memory.ts`) — la mémoire boutique **machine** (seuils marge / confiance / fournisseurs, produits verrouillés, actions interdites V1) réellement lue par le gate et affichée en JSON dans la page Mémoire.

Côté interface : page **Agents** refaite (fiches complètes + scorecards + drawer spécialiste), **pipeline de mission** dans l'espace de travail, **plan du Chef de Room** dans le panneau mission, panel agent enrichi (compétences, décisions, output JSON, prompt), et le scénario **#1062 — hausse fournisseur Wang +18 %** (marge 42 % < seuil 45 %) qui traverse tout le produit : commande suspendue, message de l'Agent Prix, blocage Anti-Bêtise motivé et action à trancher dans le centre de validation.

## 🧱 Stack

- **Vite** + **React 18** + **TypeScript** (strict)
- **Tailwind CSS** — design system premium (verre dépoli, blanc / bleu / gris très clair, type Apple / Linear / Raycast)
- **Framer Motion** — animations et micro-interactions
- **Zustand** — état de la mission active, validations et rollback
- **lucide-react** — iconographie

## 🚀 Démarrer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de production (tsc --noEmit && vite build)
npm run preview  # prévisualiser le build
```

## 🗂️ Structure

```
src/
├── lib/
│   ├── types.ts        # modèle de données (missions, approvals, rollback, …)
│   ├── agents.ts       # les 20 agents et leurs règles
│   ├── data.ts         # boutique de démo « Lumio » (produits, commandes, fournisseurs…)
│   ├── missions.ts     # templates + exécutions scénarisées (conversation, simulation, résultat)
│   ├── memory.ts       # mémoire boutique (marque, règles, autonomie)
│   └── utils.ts        # accents, risques, statuts, helpers
├── store/useAppStore.ts# lancement de mission, ticker, validations, rollback, toasts
├── components/
│   ├── ui/             # GlassCard, Button, ScoreRing, AgentAvatar, primitives…
│   ├── layout/         # Sidebar, Topbar, AppLayout, PageHeader
│   ├── mission/        # AgentOrbit (animation), conversation, timeline, simulation, résultat
│   └── validation/     # carte d'action + comparatif avant/après
└── pages/              # Dashboard, Workspace, Validation, Agents, Memory, History,
                        # Missions, Connectors, Settings
```

## 🏪 Données de démonstration — Lumio

Boutique fictive de **luminaires** (lampes de chevet, suspensions, plafonniers, lustres).
Fournisseurs Chen, Lisa, Wang, Supplier Pro, Alibaba Agent. Commandes #1058 → #1072.
Toutes les données (prix, marges, délais, scores fournisseurs, brouillons WhatsApp, avant/après SEO) sont réalistes — aucun lorem ipsum.

## 🔒 Sécurité produit (V1)

- Aucune modification Shopify sensible sans validation
- Aucun envoi WhatsApp sans validation
- Aucun changement de prix sans marge calculée
- Aucune modification du thème publié
- Rollback obligatoire pour les modifications produits
- Agent Anti-Bêtise obligatoire avant chaque action
- Preuves visibles et score de confiance pour chaque action

---

<div align="center"><sub>V1 — coworking IA e-commerce pour Shopify. Données de démonstration mock, prêtes à brancher sur de vrais connecteurs.</sub></div>
