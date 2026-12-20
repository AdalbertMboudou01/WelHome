export interface Resource {
  id: string
  title: string
  description: string
  category: string
  icon: string // nom de l'icone (ex: "Search", "Euro", "Shield")
  slug: string
  createdAt: string
  updatedAt: string
}

export interface ResourceDetail extends Resource {
  content: {
    introduction: string
    steps?: {
      title: string
      description: string
    }[]
    documents?: string[]
    tips?: string[]
    /** Sources externes en bas de fiche (sites tiers), pas le corps du contenu WelHome */
    links?: {
      label: string
      url: string
    }[]
  }
}

export interface Category {
  id: string
  label: string
}

export interface ApiResponse<T> {
  data: T
  error?: string
}

// ─── Données externes (France Travail + CROUS) ────────────────────────────────

/** Offre d'emploi étudiant normalisée depuis France Travail */
export interface StudentJob {
  id: string
  title: string
  company: string
  city: string
  postalCode: string
  /** Ex: "Contrat à durée déterminée" */
  contractType: string
  /** Ex: "Temps partiel" ou "20H SEMAINE" */
  workTime: string
  /** Libellé du salaire (ex: "Mensuel de 1200 à 1400 Euros") ou null */
  salary: string | null
  /** Description complète (HTML strippé, jusqu'à 3000 caractères) */
  description: string
  /** Extrait de description (250 premiers caractères) */
  descriptionSnippet: string
  source: "France Travail"
  /** URL de candidature */
  sourceUrl: string
  publishedAt: string
  isStudentFriendly: boolean
  /** Score de pertinence "job étudiant" (plus élevé = plus pertinent) */
  studentFriendlyScore: number
}

/** Logement étudiant CROUS normalisé depuis l'open data national */
export interface CrousHousing {
  id: string
  title: string
  residenceName: string
  city: string
  address: string
  postalCode: string
  lat: number | null
  lon: number | null
  rentMin: number | null
  rentMax: number | null
  /** Description courte de la résidence */
  shortDesc: string | null
  /** URL d'une photo de la résidence */
  imageUrl: string | null
  /** Services disponibles (ex: "Accès internet en wifi, Laverie...") */
  services: string | null
  /** Ex: "Résidence universitaire", "Studio", "Chambre" */
  housingType: string
  accessibility: boolean
  source: "CROUS"
  /** Site du CROUS régional de la résidence, si la source en donne un */
  crousUrl: string | null
}

/** Métadonnées retournées par les routes /api/external/* */
export interface ExternalDataMeta {
  jobsCount?: number
  housingCount?: number
  source: string
  cached: boolean
  error?: string
}

/** Réponse de GET /api/external/jobs */
export interface ExternalJobsResponse {
  city: string
  jobs: StudentJob[]
  meta: ExternalDataMeta
}

/** Réponse de GET /api/external/housing */
export interface ExternalHousingResponse {
  city: string
  housing: CrousHousing[]
  meta: ExternalDataMeta
}
