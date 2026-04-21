<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\JobOffer;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<JobOffer>
 */
class JobOfferRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, JobOffer::class);
    }

    /**
     * @return list<JobOffer>
     */
    public function findActiveOrdered(): array
    {
        return $this->createQueryBuilder('j')
            ->where('j.active = :active')
            ->setParameter('active', true)
            ->orderBy('j.createdAt', 'DESC')
            ->getQuery()
            ->getResult();
    }

    public function findActiveBySlug(string $slug): ?JobOffer
    {
        return $this->createQueryBuilder('j')
            ->where('j.slug = :slug')
            ->andWhere('j.active = :active')
            ->setParameter('slug', $slug)
            ->setParameter('active', true)
            ->getQuery()
            ->getOneOrNullResult();
    }

    /**
     * @return list<JobOffer>
     */
    public function findActiveByCityOrdered(string $city): array
    {
        $normalized = mb_strtolower(trim($city));

        return $this->createQueryBuilder('j')
            ->where('j.active = :active')
            ->andWhere('LOWER(TRIM(j.city)) = :city')
            ->setParameter('active', true)
            ->setParameter('city', $normalized)
            ->orderBy('j.createdAt', 'DESC')
            ->getQuery()
            ->getResult();
    }
}
