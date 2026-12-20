/** Guides santé éditoriaux (hors API) — clés = slugs d’URL. */

export type SanteGuideStatic = {
  title: string
  description: string
  content: {
    introduction: string
    /** Affiche la liste des numéros d'urgence à la place des étapes. */
    showEmergencyNumbers?: boolean
    steps: { title: string; description: string }[]
    tips: string[]
    documents?: string[]
    links?: { label: string; url: string }[]
  }
}

/**
 * Numéros d'urgence, écrits dans le code pour rester affichés même si un service est en panne.
 * Source : https://www.service-public.gouv.fr/particuliers/vosdroits/F33954
 */
export const EMERGENCY_NUMBERS: {
  number: string
  name: string
  description: string
  href: string
}[] = [
  {
    number: "15",
    name: "Samu",
    description: "Urgence médicale : malaise, blessure grave.",
    href: "tel:15",
  },
  {
    number: "17",
    name: "Police secours",
    description: "Agression, vol, infraction en cours.",
    href: "tel:17",
  },
  {
    number: "18",
    name: "Pompiers",
    description: "Incendie, accident, personne en danger.",
    href: "tel:18",
  },
  {
    number: "112",
    name: "Urgences en Europe",
    description: "Oriente vers le bon service, partout dans l'Union européenne.",
    href: "tel:112",
  },
  {
    number: "114",
    name: "Par SMS",
    description: "Pour les personnes sourdes, malentendantes, sourdaveugles ou aphasiques.",
    href: "sms:114",
  },
]

export const EMERGENCY_SOURCE_URL =
  "https://www.service-public.gouv.fr/particuliers/vosdroits/F33954"

/*
 * Chaque affirmation ci-dessous a été vérifiée sur une page officielle
 * (liste affirmation → source : suivi/docs/sources-sante.md, 20 décembre 2026).
 */
export const SANTE_GUIDES_STATIC: Record<string, SanteGuideStatic> = {
  "securite-sociale": {
    title: "S'inscrire à la Sécurité sociale",
    description:
      "Étudiant international : inscrivez-vous sur etudiant-etranger.ameli.fr pour que vos frais de santé soient pris en charge.",
    content: {
      introduction:
        "Si vous venez de l'étranger pour étudier en France, l'inscription à la Sécurité sociale se fait sur un site dédié : etudiant-etranger.ameli.fr. Le compte ameli ne s'ouvre que plus tard, une fois votre numéro définitif attribué. Exception : avec une carte européenne d'assurance maladie (CEAM) valable jusqu'à la fin de l'année universitaire, vous n'avez pas à vous inscrire. Si vous êtes déjà rattaché à la Sécurité sociale française, vous n'avez aucune démarche à faire.",
      steps: [
        {
          title: "S'inscrire sur etudiant-etranger.ameli.fr",
          description:
            "Renseignez votre identité, votre adresse en France et la date de début de votre scolarité, puis déposez vos justificatifs.",
        },
        {
          title: "Garder votre numéro provisoire",
          description:
            "Le site vous attribue un numéro de sécurité sociale provisoire. Téléchargez votre attestation provisoire : elle permet déjà de déclarer un médecin traitant et de prendre une complémentaire santé.",
        },
        {
          title: "Suivre votre dossier",
          description:
            "Consultez votre espace personnel sur le même site : vous pouvez y ajouter les pièces manquantes ou refusées. Le délai de validation varie selon les dossiers.",
        },
        {
          title: "Télécharger l'attestation définitive",
          description:
            "Elle est disponible dans votre espace personnel une fois votre inscription validée.",
        },
        {
          title: "Demander la carte Vitale et ouvrir un compte ameli",
          description:
            "Après l'attribution du numéro définitif, vous recevez un formulaire pour demander votre carte Vitale et vous pouvez ouvrir un compte ameli.",
        },
      ],
      tips: [
        "Gardez une copie de votre attestation de droits sur votre téléphone",
        "Les étudiants de l'UE, de l'EEE ou de Suisse sans CEAM peuvent fournir un formulaire S1 ou, à défaut, une attestation de ressources suffisantes",
        "Inscription en ligne impossible ? Appelez le 09 74 75 36 46 (depuis l'étranger : +33 9 74 75 36 46). Un conseiller peut répondre en anglais",
        "Certains pays ont des règles particulières (Québec, Andorre, Monaco) : consultez la page ameli",
      ],
      documents: [
        "Passeport ou carte nationale d'identité",
        "Titre de séjour (sauf ressortissants de l'UE, de l'EEE ou de Suisse)",
        "Attestation de scolarité de l'année en cours",
        "Acte de naissance (copie intégrale ou extrait avec filiation), livret de famille ou acte de mariage",
        "RIB ou IBAN, pour recevoir vos remboursements",
      ],
      links: [
        { label: "S'inscrire : etudiant-etranger.ameli.fr", url: "https://etudiant-etranger.ameli.fr/" },
        {
          label: "Ameli : vous venez étudier en France",
          url: "https://www.ameli.fr/assure/droits-demarches/europe-international/protection-sociale-france/vous-venez-etudier-en-france",
        },
      ],
    },
  },
  mutuelle: {
    title: "Choisir une mutuelle santé",
    description:
      "La mutuelle, ou complémentaire santé, rembourse tout ou partie de ce que la Sécurité sociale ne paie pas.",
    content: {
      introduction:
        "La Sécurité sociale ne rembourse qu'une partie de vos frais : 70 % du tarif d'une consultation chez votre médecin traitant, moins 2 € de participation forfaitaire. La mutuelle, ou complémentaire santé, complète ce remboursement. Salarié ou alternant, vous avez en principe accès à celle de votre entreprise.",
      steps: [
        {
          title: "Vérifier si vous avez droit à la Complémentaire santé solidaire",
          description:
            "Si vos revenus sont modestes, cette aide peut remplacer une mutuelle payante. Commencez par là : consultez notre fiche « Complémentaire santé solidaire ».",
        },
        {
          title: "Regarder ce que propose votre employeur",
          description:
            "Une entreprise doit proposer une complémentaire santé à tous ses salariés. Vous pouvez demander à en être dispensé dans certains cas.",
        },
        {
          title: "Sinon, comparer plusieurs contrats",
          description:
            "Comparez le prix et les remboursements qui comptent pour vous : soins courants, lunettes, dentiste, hospitalisation.",
        },
        {
          title: "Lire le contrat avant de signer",
          description:
            "Vérifiez la date de début, les plafonds et un éventuel délai de carence, c'est-à-dire une période au début du contrat pendant laquelle certains soins ne sont pas remboursés.",
        },
      ],
      tips: [
        "Votre attestation provisoire de Sécurité sociale suffit pour adhérer à une complémentaire santé",
        "Présentez votre carte de mutuelle avec votre carte Vitale",
      ],
      links: [
        {
          label: "Service-Public : la complémentaire santé",
          url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F20314",
        },
        {
          label: "Salariés et alternants : refuser la mutuelle d'entreprise",
          url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F20740",
        },
        {
          label: "Ameli : remboursement d'une consultation",
          url: "https://www.ameli.fr/assure/remboursements/rembourse/consultations-telemedecine/metropole",
        },
      ],
    },
  },
  "medecin-traitant": {
    title: "Trouver un médecin traitant",
    description: "Déclarer un médecin traitant permet d'être mieux suivi et mieux remboursé.",
    content: {
      introduction:
        "Le médecin traitant est celui que vous consultez en premier. Il suit votre dossier et vous oriente vers un spécialiste si besoin. Vous êtes libre d'en déclarer un ou non, mais sans lui vous êtes moins bien remboursé : 8,40 € au lieu de 19 € pour une consultation à 30 € chez un généraliste de secteur 1.",
      steps: [
        {
          title: "Chercher un médecin",
          description:
            "Utilisez l'annuaire santé d'ameli. Le médecin traitant peut être généraliste ou spécialiste, et exercer en cabinet, en centre de santé ou à l'hôpital.",
        },
        {
          title: "Lui demander son accord",
          description:
            "Profitez d'une consultation pour lui poser la question. Le médecin doit accepter ce rôle.",
        },
        {
          title: "Faire la déclaration",
          description:
            "Avec votre carte Vitale, le médecin peut l'envoyer en ligne. Sinon, remplissez ensemble le formulaire S3704 et transmettez-le à votre caisse d'assurance maladie.",
        },
      ],
      tips: [
        "Vous pouvez changer de médecin traitant quand vous le souhaitez, sans justificatif",
        "Aucun médecin n'accepte ? Contactez votre caisse d'assurance maladie (CPAM)",
        "Gynécologue, ophtalmologue, stomatologue et, de 16 à 25 ans, psychiatre : vous pouvez les consulter directement dans certains cas",
        "Avec une carte européenne d'assurance maladie (CEAM), vous n'êtes pas concerné par cette déclaration",
      ],
      links: [
        { label: "Annuaire santé d'ameli", url: "https://annuairesante.ameli.fr/" },
        {
          label: "Service-Public : médecin traitant",
          url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F163",
        },
        {
          label: "Ameli : parcours de soins",
          url: "https://www.ameli.fr/assure/remboursements/etre-bien-rembourse/medecin-traitant-parcours-soins-coordonnes",
        },
      ],
    },
  },
  "pharmacies-garde": {
    title: "Pharmacies de garde",
    description: "Trouvez une pharmacie ouverte la nuit, le dimanche ou un jour férié.",
    content: {
      introduction:
        "Les pharmacies de garde prennent le relais la nuit, le dimanche et les jours fériés. La façon de les trouver change selon les départements.",
      steps: [
        {
          title: "Appeler le 3237 ou consulter 3237.fr",
          description:
            "Ce service indique la pharmacie de garde la plus proche, 24 h/24 (0,35 € par minute). Il ne couvre pas tous les départements.",
        },
        {
          title: "En Île-de-France, utiliser MonPharmacien",
          description:
            "Ce service officiel indique les pharmacies ouvertes. La nuit, hors de Paris, présentez-vous au commissariat avec une pièce d'identité et une ordonnance du jour : il vous orientera.",
        },
        {
          title: "Ailleurs, demander à votre mairie",
          description:
            "La mairie, notamment sur son site internet, peut fournir la liste des médecins et pharmacies de garde.",
        },
      ],
      tips: [
        "Un supplément s'applique aux ordonnances pendant les gardes. Avec une ordonnance, il est pris en charge par l'Assurance Maladie et votre mutuelle",
        "Emportez votre ordonnance, votre carte Vitale ou votre attestation, et une pièce d'identité",
        "Urgence médicale : appelez le 15, ne cherchez pas une pharmacie",
      ],
      links: [
        { label: "3237.fr", url: "https://www.3237.fr/" },
        { label: "MonPharmacien (Île-de-France)", url: "https://monpharmacien-idf.fr/" },
        {
          label: "ARS Île-de-France : pharmacies de garde",
          url: "https://www.iledefrance.ars.sante.fr/trouver-la-pharmacie-de-garde-la-plus-proche-monpharmacien",
        },
      ],
    },
  },
  "numeros-urgence": {
    title: "Numéros d'urgence",
    description: "Samu (15), police (17), pompiers (18), urgences en Europe (112), par SMS (114).",
    content: {
      introduction:
        "Ces numéros sont gratuits et joignables 24 h/24, 7 j/7. Si vous ne savez pas lequel choisir, appelez le 112.",
      showEmergencyNumbers: true,
      steps: [],
      tips: [
        "Donnez votre nom, votre adresse précise et la raison de votre appel",
        "Les appels d'urgence fonctionnent même si votre forfait est épuisé, tant qu'une carte SIM est dans le téléphone",
        "Si les secours vous rappellent, le 0 800 112 112 s'affiche : vous pouvez décrocher",
      ],
      links: [
        { label: "Service-Public : numéros d'urgence", url: EMERGENCY_SOURCE_URL },
        { label: "Urgence 114 (application, tchat, visio)", url: "https://info.urgence114.fr/" },
      ],
    },
  },
  "centres-sante": {
    title: "Centres de santé",
    description: "Consulter un médecin dans un centre de santé, et les questions à poser sur les frais.",
    content: {
      introduction:
        "Des médecins exercent en centre de santé. Avant de prendre rendez-vous, demandez au centre ses tarifs et s'il pratique le tiers payant, qui vous évite d'avancer la part remboursée par l'Assurance Maladie.",
      steps: [
        {
          title: "Trouver un centre",
          description: "Cherchez un centre de santé près de chez vous dans l'annuaire santé d'ameli.",
        },
        {
          title: "Prendre rendez-vous",
          description: "Contactez le centre pour connaître ses spécialités, ses horaires, ses tarifs et les délais.",
        },
        {
          title: "Venir avec vos documents",
          description:
            "Apportez votre carte Vitale ou votre attestation, et votre carte de mutuelle si vous en avez une. Demandez ce qui restera à votre charge.",
        },
      ],
      tips: ["Un médecin de centre de santé peut être votre médecin traitant"],
      links: [
        { label: "Annuaire santé d'ameli", url: "https://annuairesante.ameli.fr/" },
        {
          label: "Ameli : le tiers payant",
          url: "https://www.ameli.fr/assure/remboursements/etre-bien-rembourse/tiers-payant",
        },
      ],
    },
  },
  ame: {
    title: "Aide médicale de l'État (AME)",
    description: "Prise en charge des soins pour les personnes étrangères en situation irrégulière.",
    content: {
      introduction:
        "L'aide médicale de l'État (AME) permet aux personnes étrangères sans titre de séjour valable de se faire soigner. Elle dépend de vos ressources et de la durée de votre présence en France. Elle ne s'applique pas à Mayotte.",
      steps: [
        {
          title: "Vérifier les conditions",
          description:
            "Vous devez vivre en France sans interruption depuis plus de 3 mois et ne pas dépasser un plafond de ressources, le même que pour la Complémentaire santé solidaire gratuite.",
        },
        {
          title: "Préparer le dossier",
          description:
            "Remplissez le formulaire de demande et joignez vos justificatifs d'identité, de présence en France et de ressources.",
        },
        {
          title: "Déposer la demande",
          description:
            "La première demande se dépose en personne à la caisse d'assurance maladie ou dans un espace France Services.",
        },
        {
          title: "Retirer la carte",
          description:
            "Si la demande est acceptée, la caisse vous convoque pour vous remettre la carte. L'aide est accordée pour un an.",
        },
      ],
      tips: [
        "Un centre communal d'action sociale (CCAS), une association agréée ou un hôpital peut vous aider à remplir le dossier",
        "Les enfants mineurs y ont droit sans attendre 3 mois",
        "Sans AME, les soins urgents peuvent être pris en charge sous certaines conditions",
      ],
      links: [
        {
          label: "Ameli : demander l'AME",
          url: "https://www.ameli.fr/assure/droits-demarches/situations-particulieres/situation-irreguliere-ame",
        },
        {
          label: "Service-Public : AME",
          url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F3079",
        },
      ],
    },
  },
  css: {
    title: "Complémentaire santé solidaire",
    description: "Une complémentaire santé gratuite ou à petit prix si vos revenus sont modestes.",
    content: {
      introduction:
        "La Complémentaire santé solidaire prend en charge la part de vos frais que l'Assurance Maladie ne rembourse pas, dans la limite de ses tarifs. Selon vos revenus, elle est gratuite ou coûte au maximum 1 € par jour et par personne.",
      steps: [
        {
          title: "Vérifier vos ressources",
          description:
            "Pour une personne seule en métropole, elle est gratuite jusqu'à 10 421 € par an et payante jusqu'à 14 069 € (plafonds au 1er avril 2026). Une aide au logement ajoute un forfait à vos ressources.",
        },
        {
          title: "Vérifier si vous pouvez demander seul",
          description:
            "Avant 25 ans, la demande se fait en général avec vos parents. Une demande individuelle est possible, par exemple si vous ne vivez plus chez eux, faites votre propre déclaration de revenus et ne recevez pas de pension alimentaire qu'ils déduisent de leurs impôts.",
        },
        {
          title: "Faire la demande",
          description:
            "Depuis votre compte ameli, ou avec le formulaire papier envoyé à votre caisse d'assurance maladie (CPAM).",
        },
        {
          title: "Attendre la réponse",
          description:
            "La caisse étudie un dossier complet dans un délai de 2 mois. Votre attestation est ensuite disponible dans votre compte ameli, ou envoyée par courrier.",
        },
      ],
      tips: [
        "Avec cette aide, vous n'avancez pas les frais si vous respectez le parcours de soins",
        "Les médecins ne peuvent pas vous facturer de dépassement d'honoraires",
        "Être boursier ne donne pas automatiquement droit à cette aide : ce sont vos ressources qui comptent",
      ],
      documents: [
        "Avis d'imposition ou avis de situation déclarative",
        "Si vous viviez à l'étranger dans les 12 derniers mois : justificatifs de situation fiscale et sociale du pays concerné",
      ],
      links: [
        {
          label: "Service-Public : conditions et plafonds",
          url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F10027",
        },
        {
          label: "Ameli : faire la demande",
          url: "https://www.ameli.fr/assure/droits-demarches/difficultes-acces-droits-soins/complementaire-sante/complementaire-sante-solidaire-demande",
        },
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
  const bySlug = new Set<string>()
  const out: SanteGuideListItem[] = api.map((g) => {
    const s = g.slug?.trim()
    if (!s) return g
    bySlug.add(s)
    // La fiche ouverte sera le guide WelHome : la carte affiche donc le même titre et le même résumé.
    const own = SANTE_GUIDES_STATIC[s]
    return own ? { ...g, title: own.title, summary: own.description } : g
  })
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
