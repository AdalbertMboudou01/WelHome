<?php

declare(strict_types=1);

namespace App\Tests\Service;

use App\Service\JwtSigningKeyResolver;
use App\Service\JwtValidator;
use App\Tests\TestJwtFactory;
use PHPUnit\Framework\TestCase;

final class JwtValidatorTest extends TestCase
{
    public function testRoundTripWithFactoryToken(): void
    {
        $_ENV['JWT_SECRET'] = 'WelHomeDevSecretKeyMustBeAtLeast256BitsLongForJwtHS256DoNotUseInProd';

        $token = TestJwtFactory::createBearerToken('user@example.org');

        $resolver = new JwtSigningKeyResolver($_ENV['JWT_SECRET']);
        $validator = new JwtValidator($resolver);

        $claims = $validator->validate($token);
        self::assertSame('user@example.org', $claims->sub);
        self::assertSame('user@example.org', $claims->email);
    }
}
