/** Guides santé éditoriaux (hors API) — clés = slugs d’URL. */

export type SanteGuideStatic = {
  title: string
  description: string
  content: {
    introduction: string
    steps: { title: string; description: string }[]
    tips: string[]
    documents?: string[]
    links?: { label: string; url: string }[]
  }
}

export const SANTE_GUIDES_STATIC: Record<string, SanteGuideStatic> = {
  "securite-sociale": {
    title: "S'inscrire a la Securite sociale",
    description:
      "Obtenez votre numero de securite sociale et votre carte vitale pour etre rembourse de vos frais de sante.",
    content: {
      introduction:
        "La Securite sociale est le systeme de protection sociale francais. En tant qu'etudiant etranger ou alternant, vous devez vous y inscrire pour beneficier du remboursement de vos frais medicaux. Cette demarche est gratuite et obligatoire.",
      steps: [
        {
          title: "Creer un compte Ameli",
          description:
            "Rendez-vous sur ameli.fr et creez votre compte personnel. Vous aurez besoin de votre piece d'identite et d'un justificatif de domicile.",
        },
        {
          title: "Remplir le formulaire d'affiliation",
          description:
            "Completez le formulaire de demande d'affiliation en ligne. Indiquez votre situation (etudiant, alternant, salarie).",
        },
        {
          title: "Envoyer les documents",
          description:
            "Telechargez les pieces justificatives demandees : piece d'identite, titre de sejour, justificatif de scolarite ou contrat de travail.",
        },
        {
          title: "Recevoir votre numero",
          description:
            "Sous 2 a 4 semaines, vous recevrez votre numero de securite sociale (15 chiffres) et votre attestation de droits.",
        },
        {
          title: "Commander votre carte vitale",
          description:
            "Une fois affilie, vous pouvez commander votre carte vitale depuis votre compte Ameli.",
        },
      ],
      tips: [
        "Gardez toujours une copie de votre attestation de droits sur votre telephone",
        "En attendant votre carte vitale, l'attestation papier suffit chez le medecin",
        "Votre numero de securite sociale ne change jamais, meme si vous demenagez",
      ],
      documents: [
        "Piece d'identite (passeport ou carte d'identite)",
        "Titre de sejour en cours de validite",
        "Justificatif de domicile de moins de 3 mois",
        "Certificat de scolarite ou contrat de travail",
        "RIB (pour les remboursements)",
      ],
      links: [
        { label: "Site officiel Ameli", url: "https://www.ameli.fr" },
        {
          label: "Creer un compte Ameli",
          url: "https://assure.ameli.fr/PortailAS/appmanager/PortailAS/assure?_somtc=true",
        },
      ],
    },
  },
  mutuelle: {
    title: "Choisir une mutuelle sante",
    description: "La mutuelle complementaire rembourse les frais non couverts par la Securite sociale.",
    content: {
      introduction:
        "La Securite sociale ne rembourse qu'une partie de vos frais medicaux (environ 70% pour une consultation). La mutuelle, ou complementaire sante, couvre le reste. En alternance, votre employeur doit vous proposer une mutuelle d'entreprise.",
      steps: [
        {
          title: "Verifier votre situation",
          description:
            "En alternance, vous beneficiez de la mutuelle d'entreprise (obligatoire). En tant qu'etudiant, vous pouvez souscrire une mutuelle etudiante ou rester sur celle de vos parents.",
        },
        {
          title: "Comparer les offres",
          description:
            "Utilisez des comparateurs en ligne pour trouver la mutuelle adaptee a vos besoins : soins courants, optique, dentaire.",
        },
        {
          title: "Verifier l'eligibilite CSS",
          description:
            "Si vos revenus sont modestes, vous pouvez peut-etre beneficier de la Complementaire Sante Solidaire (CSS), une aide de l'Etat.",
        },
        {
          title: "Souscrire et activer",
          description:
            "Une fois votre choix fait, souscrivez en ligne ou en agence. Vous recevrez votre carte de tiers payant sous quelques jours.",
        },
      ],
      tips: [
        "La mutuelle d'entreprise est souvent moins chere car l'employeur en paie une partie",
        "Verifiez les delais de carence : certains soins ne sont rembourses qu'apres quelques mois",
        "Gardez votre carte de mutuelle avec votre carte vitale",
      ],
      documents: ["Attestation de droits Securite sociale", "RIB", "Piece d'identite"],
      links: [
        { label: "Comparateur mutuelle", url: "https://www.lelynx.fr/mutuelle-sante/" },
        { label: "Info CSS", url: "https://www.complementaire-sante-solidaire.gouv.fr" },
      ],
    },
  },
  "medecin-traitant": {
    title: "Trouver un medecin traitant",
    description: "Declarer un medecin traitant est obligatoire pour etre mieux rembourse.",
    content: {
      introduction:
        "Le medecin traitant est votre interlocuteur principal pour votre sante. Il vous connait, suit votre dossier medical et vous oriente vers des specialistes si necessaire. Sans medecin traitant declare, vos remboursements sont reduits.",
      steps: [
        {
          title: "Rechercher un medecin",
          description:
            "Utilisez l'annuaire sante d'Ameli ou Doctolib pour trouver un medecin generaliste pres de chez vous qui accepte de nouveaux patients.",
        },
        {
          title: "Prendre rendez-vous",
          description:
            "Prenez un premier rendez-vous pour une consultation. Expliquez que vous cherchez un medecin traitant.",
        },
        {
          title: "Remplir la declaration",
          description:
            "Si le medecin accepte, il remplit avec vous le formulaire de declaration de medecin traitant, directement sur son ordinateur.",
        },
        {
          title: "Confirmation automatique",
          description:
            "La declaration est envoyee electroniquement a la Securite sociale. Vous n'avez rien d'autre a faire.",
        },
      ],
      tips: [
        "Un medecin peut refuser de devenir votre medecin traitant s'il a trop de patients",
        "Vous pouvez changer de medecin traitant a tout moment",
        "Les centres de sante acceptent souvent de nouveaux patients plus facilement",
      ],
      links: [
        { label: "Annuaire sante Ameli", url: "https://annuairesante.ameli.fr" },
        { label: "Doctolib", url: "https://www.doctolib.fr" },
      ],
    },
  },
  "pharmacies-garde": {
    title: "Pharmacies de garde",
    description: "Localisez les pharmacies ouvertes la nuit, le week-end et les jours feries.",
    content: {
      introduction:
        "Les pharmacies de garde assurent la continuite du service pharmaceutique en dehors des heures d'ouverture habituelles. Elles sont ouvertes la nuit, le dimanche et les jours feries.",
      steps: [
        {
          title: "Appeler le 3237",
          description:
            "Le numero national 3237 (0.35€/min) vous indique la pharmacie de garde la plus proche, 24h/24.",
        },
        {
          title: "Consulter en ligne",
          description:
            "Le site monpharmacien-idf.fr (pour l'Ile-de-France) ou les sites regionaux listent les pharmacies de garde.",
        },
        {
          title: "Verifier a la pharmacie",
          description:
            "Les pharmacies affichent sur leur porte les coordonnees de la pharmacie de garde du secteur.",
        },
      ],
      tips: [
        "Les pharmacies de garde appliquent un supplement la nuit (environ 8€)",
        "Munissez-vous de votre ordonnance si vous en avez une",
        "En cas d'urgence vitale, appelez le 15 (SAMU) plutot que de chercher une pharmacie",
      ],
      links: [
        { label: "3237 - Pharmacies de garde", url: "https://www.3237.fr" },
        { label: "Pharmacies IDF", url: "https://www.monpharmacien-idf.fr" },
      ],
    },
  },
  "numeros-urgence": {
    title: "Numeros d'urgence",
    description: "SAMU (15), Pompiers (18), Police (17), Urgences europeennes (112).",
    content: {
      introduction:
        "En cas d'urgence en France, plusieurs numeros sont a votre disposition. Ils sont gratuits et accessibles 24h/24 depuis n'importe quel telephone.",
      steps: [
        {
          title: "15 - SAMU",
          description:
            "Pour toute urgence medicale : malaise, accident grave, douleur thoracique. Un medecin regulateur evalue la situation et envoie les secours adaptes.",
        },
        {
          title: "18 - Pompiers",
          description:
            "Pour les incendies, accidents de la route, personnes en danger. Les pompiers interviennent aussi pour les urgences medicales.",
        },
        {
          title: "17 - Police/Gendarmerie",
          description:
            "Pour signaler une infraction en cours, une agression, un cambriolage ou toute situation dangereuse.",
        },
        {
          title: "112 - Urgences europeennes",
          description:
            "Numero unique europeen qui fonctionne dans tous les pays de l'UE. Utile si vous ne connaissez pas les numeros locaux.",
        },
        {
          title: "114 - Urgences par SMS",
          description:
            "Pour les personnes sourdes ou malentendantes, ce numero permet de contacter les urgences par SMS.",
        },
      ],
      tips: [
        "Restez calme et parlez clairement",
        "Indiquez votre localisation precise (adresse, etage, code d'acces)",
        "Decrivez la situation et l'etat de la personne",
        "Ne raccrochez pas avant qu'on vous le dise",
      ],
      links: [
        {
          label: "Service-public.fr - Urgences",
          url: "https://www.service-public.fr/particuliers/vosdroits/F24009",
        },
      ],
    },
  },
  "centres-sante": {
    title: "Centres de sante",
    description: "Consultations sans avance de frais avec plusieurs specialistes.",
    content: {
      introduction:
        "Les centres de sante sont des structures medicales qui regroupent plusieurs professionnels de sante (medecins generalistes, specialistes, infirmiers). Ils pratiquent le tiers payant integral : vous n'avancez pas les frais.",
      steps: [
        {
          title: "Trouver un centre",
          description:
            "Recherchez 'centre de sante' + votre ville sur Google ou consultez l'annuaire sante d'Ameli.",
        },
        {
          title: "Prendre rendez-vous",
          description:
            "Appelez ou prenez rendez-vous en ligne. Les centres de sante acceptent generalement de nouveaux patients.",
        },
        {
          title: "Se presenter avec ses documents",
          description:
            "Apportez votre carte vitale (ou attestation) et votre carte de mutuelle. Vous ne paierez rien ou seulement le reste a charge.",
        },
      ],
      tips: [
        "Les centres de sante municipaux sont souvent moins charges que les cabinets prives",
        "Certains centres proposent des consultations sans rendez-vous",
        "Vous pouvez y declarer votre medecin traitant",
      ],
      links: [{ label: "Annuaire sante Ameli", url: "https://annuairesante.ameli.fr" }],
    },
  },
  ame: {
    title: "Aide medicale d'Etat (AME)",
    description: "Couverture sante pour les personnes non eligibles a la Securite sociale.",
    content: {
      introduction:
        "L'Aide medicale d'Etat (AME) permet aux personnes en situation irreguliere de beneficier d'une prise en charge de leurs soins. Elle est accordee sous conditions de residence et de ressources.",
      steps: [
        {
          title: "Verifier l'eligibilite",
          description:
            "Vous devez resider en France depuis plus de 3 mois et avoir des ressources inferieures a un certain plafond.",
        },
        {
          title: "Constituer le dossier",
          description:
            "Rassemblez les justificatifs : identite, domicile, ressources. Le dossier se retire a la CPAM ou dans une association.",
        },
        {
          title: "Deposer la demande",
          description:
            "Deposez votre dossier a la CPAM de votre lieu de residence ou dans un centre d'action sociale.",
        },
        {
          title: "Recevoir l'attestation",
          description:
            "Si votre demande est acceptee, vous recevrez une attestation AME valable 1 an, renouvelable.",
        },
      ],
      tips: [
        "L'AME est gratuite",
        "Des associations comme Medecins du Monde peuvent vous aider dans vos demarches",
        "En attendant l'AME, les urgences hospitalieres ne peuvent pas refuser de vous soigner",
      ],
      links: [
        { label: "Service-public.fr - AME", url: "https://www.service-public.fr/particuliers/vosdroits/F3079" },
        { label: "Medecins du Monde", url: "https://www.medecinsdumonde.org" },
      ],
    },
  },
  css: {
    title: "Complementaire sante solidaire",
    description: "Aide pour payer votre complementaire sante si vous avez des revenus modestes.",
    content: {
      introduction:
        "La Complementaire sante solidaire (CSS) est une aide de l'Etat pour payer votre mutuelle. Selon vos revenus, elle est gratuite ou coute moins d'1€ par jour. Elle couvre le ticket moderateur, le forfait hospitalier et certaines lunettes/protheses.",
      steps: [
        {
          title: "Verifier l'eligibilite",
          description:
            "Vos revenus doivent etre inferieurs a un plafond (environ 10 000€/an pour une personne seule). Simulez vos droits sur ameli.fr.",
        },
        {
          title: "Faire la demande",
          description:
            "La demande se fait en ligne sur votre compte Ameli ou par courrier avec le formulaire Cerfa.",
        },
        {
          title: "Choisir un organisme",
          description:
            "Vous pouvez choisir la Securite sociale ou un organisme complementaire pour gerer votre CSS.",
        },
        {
          title: "Utiliser vos droits",
          description:
            "Une fois accepte, vous recevez une attestation. Presentez-la chez le medecin et le pharmacien : vous ne payez rien.",
        },
      ],
      tips: [
        "La CSS est renouvelable chaque annee",
        "En tant qu'etudiant boursier, vous etes souvent eligible",
        "La CSS inclut le tiers payant integral",
      ],
      documents: [
        "Justificatifs de revenus des 12 derniers mois",
        "Piece d'identite",
        "Attestation de droits Securite sociale",
      ],
      links: [
        { label: "Site officiel CSS", url: "https://www.complementaire-sante-solidaire.gouv.fr" },
        { label: "Simulateur de droits", url: "https://www.ameli.fr/simulateur-droits" },
      ],
    },
  },
}

/**
 * Chaîne `category` synthétique pour la liste / filtres (voir `santeCategoryToFilter` dans
 * `app/dashboard/sante/page.tsx`) — utilisée quand le guide n’existe pas encore en base.
 */
export const STATIC_SLUG_SYNTHETIC_CATEGORY: Record<string, string> = {
  "securite-sociale": "SECURITE_SOCIALE",
  mutuelle: "MUTUELLE",
  "medecin-traitant": "SOINS_MEDECIN_TRAITANT",
  "pharmacies-garde": "PHARMACIE_URGENCE",
  "numeros-urgence": "URGENCE_SAMU",
  "centres-sante": "CENTRE_SANTE_PUBLIC",
  ame: "AME_DROITS",
  css: "CSS_COMPLEMENTAIRE",
}

export type SanteGuideListItem = {
  id: number
  title: string
  summary: string | null
  sourceName: string
  sourceUrl: string
  category: string
  slug?: string | null
}

/** Ajoute les guides purement statiques à la liste API si le slug n’est pas déjà présent. */
export function mergeGuidesWithStatic(api: SanteGuideListItem[]): SanteGuideListItem[] {
  const bySlug = new Map<string, boolean>()
  for (const g of api) {
    const s = g.slug?.trim()
    if (s) bySlug.set(s, true)
  }
  const out: SanteGuideListItem[] = [...api]
  let extra = 0
  for (const slug of Object.keys(SANTE_GUIDES_STATIC)) {
    if (bySlug.has(slug)) continue
    const g = SANTE_GUIDES_STATIC[slug]
    const category = STATIC_SLUG_SYNTHETIC_CATEGORY[slug] ?? "GUIDE_DEMARCHES"
    out.push({
      id: 10_000 + extra++,
      title: g.title,
      summary: g.description,
      sourceName: "WelHome",
      sourceUrl: "",
      category,
      slug,
    })
  }
  return out
}

/** Correspondance id numérique (URL ou seed) → clé du dictionnaire */
export const SANTE_GUIDE_ID_TO_SLUG: Record<number, string> = {
  1: "securite-sociale",
  2: "mutuelle",
  3: "medecin-traitant",
  4: "pharmacies-garde",
  5: "numeros-urgence",
  6: "centres-sante",
  7: "ame",
  8: "css",
}

export function resolveStaticSanteGuideKey(slug: string): string | null {
  if (SANTE_GUIDES_STATIC[slug]) return slug
  const n = Number.parseInt(slug, 10)
  if (!Number.isNaN(n) && SANTE_GUIDE_ID_TO_SLUG[n]) {
    return SANTE_GUIDE_ID_TO_SLUG[n]
  }
  return null
}

export function getStaticSanteGuide(slug: string): SanteGuideStatic | null {
  const key = resolveStaticSanteGuideKey(slug)
  if (!key) return null
  return SANTE_GUIDES_STATIC[key] ?? null
}
