import { OfficialLink } from "./official-link"

/**
 * Règles vérifiées le 20/12/2026 sur les pages liées ci-dessous.
 * Toute modification doit repartir de ces pages officielles.
 */
export function AplNotice() {
  return (
    <div className="space-y-2 text-sm text-muted-foreground">
      <p>
        Depuis le 1er juillet 2026, un étudiant qui n&apos;est ni européen (UE, EEE) ni suisse
        n&apos;a droit aux aides au logement que s&apos;il touche une bourse sur critères sociaux.
        Des exceptions sont possibles, par exemple si vous travaillez, si vous êtes en
        apprentissage ou si vous êtes réfugié.
      </p>
      <p>
        Si vous y avez droit, l&apos;aide commence le mois qui suit votre demande : prévoyez de
        payer le premier loyer en entier. Vérifiez votre droit avant de signer le bail.
      </p>
      <p>
        Sources officielles :{" "}
        <OfficialLink href="https://www.service-public.gouv.fr/particuliers/actualites/A18981">
          qui a encore droit à l&apos;APL
        </OfficialLink>
        ,{" "}
        <OfficialLink href="https://www.service-public.gouv.fr/particuliers/vosdroits/F12006">
          conditions et versement
        </OfficialLink>
        ,{" "}
        <OfficialLink href="https://www.caf.fr/allocataires/actualites/actualites-nationales/apl-ce-qui-change-pour-certains-etudiants-partir-du-1er-juillet-2026">
          explications de la Caf
        </OfficialLink>
        .
      </p>
    </div>
  )
}
