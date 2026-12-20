import { OfficialLink } from "../logement/official-link"

/**
 * Règles vérifiées le 20/12/2026 sur les pages liées ci-dessous.
 * Toute modification doit repartir de ces pages officielles.
 */
export function WorkHoursNotice() {
  return (
    <div className="space-y-2 text-sm text-muted-foreground">
      <p>La règle dépend de votre nationalité :</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <span className="font-medium text-foreground">Non européen (sauf Algérien) :</span> avec un titre de
          séjour étudiant, 964 heures par an au maximum, sans autorisation de travail à demander.
        </li>
        <li>
          <span className="font-medium text-foreground">Algérien :</span> votre employeur doit
          d&apos;abord obtenir une autorisation de travail. Vous pouvez ensuite travailler
          jusqu&apos;à 50 % de la durée annuelle pratiquée dans la profession.
        </li>
        <li>
          <span className="font-medium text-foreground">Européen (UE, EEE) ou Suisse :</span> pas
          d&apos;autorisation de travail. Au-delà de 964 heures par an, vous passez du statut
          d&apos;étudiant à celui de travailleur.
        </li>
      </ul>
      <p>
        Sources officielles :{" "}
        <OfficialLink href="https://www.service-public.gouv.fr/particuliers/vosdroits/F2713">
          étudiant non européen ou algérien
        </OfficialLink>
        ,{" "}
        <OfficialLink href="https://www.service-public.gouv.fr/particuliers/vosdroits/F13519">
          étudiant européen
        </OfficialLink>
        . En cas de doute, demandez à votre préfecture avant de signer.
      </p>
    </div>
  )
}
