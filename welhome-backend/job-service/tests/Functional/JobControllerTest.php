<?php

declare(strict_types=1);

namespace App\Tests\Functional;

use App\Entity\JobOffer;
use App\Repository\JobOfferRepository;
use App\Tests\TestJwtFactory;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class JobControllerTest extends WebTestCase
{
    public function testListRequiresAuthentication(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/jobs');

        self::assertResponseStatusCodeSame(401);
    }

    public function testListWithMockedRepository(): void
    {
        $client = static::createClient();

        $offer = (new JobOffer())
            ->setTitle('Poste test')
            ->setDescription('Description')
            ->setCity('Nantes')
            ->setEmployerName('Employeur test')
            ->setWeeklyHours(10)
            ->setActive(true);

        $ref = new \ReflectionProperty(JobOffer::class, 'id');
        $ref->setAccessible(true);
        $ref->setValue($offer, 42);

        $repo = $this->createStub(JobOfferRepository::class);
        $repo->method('findActiveByCityOrdered')->with('Nantes')->willReturn([$offer]);

        static::getContainer()->set(JobOfferRepository::class, $repo);

        $token = TestJwtFactory::createBearerToken('etudiant@welhome.test', 'Nantes');
        $client->request('GET', '/api/jobs', server: [
            'HTTP_AUTHORIZATION' => 'Bearer '.$token,
        ]);

        self::assertResponseIsSuccessful();
        $json = json_decode($client->getResponse()->getContent(), true, 512, JSON_THROW_ON_ERROR);
        self::assertCount(1, $json);
        self::assertSame(42, $json[0]['id']);
        self::assertSame('Poste test', $json[0]['title']);
    }

    public function testListEmptyWhenJwtHasNoVilleClaim(): void
    {
        $client = static::createClient();

        $repo = $this->createMock(JobOfferRepository::class);
        $repo->expects(self::never())->method('findActiveByCityOrdered');

        static::getContainer()->set(JobOfferRepository::class, $repo);

        $token = TestJwtFactory::createBearerToken('etudiant@welhome.test');
        $client->request('GET', '/api/jobs', server: [
            'HTTP_AUTHORIZATION' => 'Bearer '.$token,
        ]);

        self::assertResponseIsSuccessful();
        $json = json_decode($client->getResponse()->getContent(), true, 512, JSON_THROW_ON_ERROR);
        self::assertSame([], $json);
    }
}
