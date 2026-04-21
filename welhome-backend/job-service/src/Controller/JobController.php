<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\JobOffer;
use App\Repository\JobOfferRepository;
use App\Security\JwtUser;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

final class JobController extends AbstractController
{
    public function __construct(
        private readonly JobOfferRepository $jobOfferRepository,
    ) {
    }

    #[Route('/api/jobs', name: 'api_jobs_list', methods: ['GET'])]
    #[IsGranted('ROLE_USER')]
    public function list(): JsonResponse
    {
        $villeNom = $this->jwtVilleNom();
        // Sans commune dans le JWT : ne pas renvoyer toutes les villes (comportement trompeur).
        // Se reconnecter après inscription pour obtenir un jeton avec claim villeNom.
        if (null === $villeNom || '' === $villeNom) {
            return new JsonResponse([]);
        }

        $offers = $this->jobOfferRepository->findActiveByCityOrdered($villeNom);
        $data = array_map(fn (JobOffer $j) => $this->serializeOffer($j), $offers);

        return new JsonResponse($data);
    }

    #[Route('/api/jobs/by-slug/{slug}', name: 'api_jobs_by_slug', methods: ['GET'])]
    #[IsGranted('ROLE_USER')]
    public function bySlug(string $slug): JsonResponse
    {
        $offer = $this->jobOfferRepository->findActiveBySlug($slug);
        if (!$offer instanceof JobOffer || !$this->isOfferVisibleForUser($offer)) {
            return new JsonResponse(
                ['title' => 'Non trouvé', 'status' => 404, 'detail' => 'Offre introuvable'],
                Response::HTTP_NOT_FOUND,
                ['Content-Type' => 'application/problem+json']
            );
        }

        return new JsonResponse($this->serializeOffer($offer));
    }

    #[Route('/api/jobs/{id}', name: 'api_jobs_get', methods: ['GET'], requirements: ['id' => '\d+'])]
    #[IsGranted('ROLE_USER')]
    public function one(int $id): JsonResponse
    {
        $offer = $this->jobOfferRepository->find($id);
        if (!$offer instanceof JobOffer || !$offer->isActive() || !$this->isOfferVisibleForUser($offer)) {
            return new JsonResponse(
                ['title' => 'Non trouvé', 'status' => 404, 'detail' => 'Offre introuvable'],
                Response::HTTP_NOT_FOUND,
                ['Content-Type' => 'application/problem+json']
            );
        }

        return new JsonResponse($this->serializeOffer($offer));
    }

    private function jwtVilleNom(): ?string
    {
        $user = $this->getUser();
        if ($user instanceof JwtUser) {
            return $user->getVilleNom();
        }

        return null;
    }

    private function isOfferVisibleForUser(JobOffer $offer): bool
    {
        $villeNom = $this->jwtVilleNom();
        if (null === $villeNom || '' === $villeNom) {
            return false;
        }

        return mb_strtolower(trim($offer->getCity())) === mb_strtolower(trim($villeNom));
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeOffer(JobOffer $j): array
    {
        return [
            'id' => $j->getId(),
            'title' => $j->getTitle(),
            'description' => $j->getDescription(),
            'city' => $j->getCity(),
            'slug' => $j->getSlug(),
            'applicationUrl' => $j->getApplicationUrl(),
            'employerName' => $j->getEmployerName(),
            'weeklyHours' => $j->getWeeklyHours(),
            'createdAt' => $j->getCreatedAt()->format(\DateTimeInterface::ATOM),
        ];
    }
}
