<?php

declare(strict_types=1);

namespace App\Tests;

use App\Service\JwtSigningKeyResolver;
use App\Service\JwtValidator;
use Firebase\JWT\JWT;

/**
 * Produit un JWT accepté par {@see JwtValidator} (même logique de clé que le auth-service).
 */
final class TestJwtFactory
{
    public static function createBearerToken(string $email, ?string $villeNom = null): string
    {
        $secret = $_ENV['JWT_SECRET'] ?? $_SERVER['JWT_SECRET'] ?? getenv('JWT_SECRET');
        if (!\is_string($secret) || '' === $secret) {
            throw new \RuntimeException('JWT_SECRET manquant pour les tests');
        }

        $resolver = new JwtSigningKeyResolver($secret);
        $material = $resolver->getKeyMaterial();
        $validator = new JwtValidator($resolver);

        $payload = [
            'sub' => $email,
            'email' => $email,
            'iat' => \time(),
            'exp' => \time() + 3600,
        ];
        if (null !== $villeNom && '' !== $villeNom) {
            $payload['villeNom'] = $villeNom;
        }

        foreach (['HS512', 'HS384', 'HS256'] as $alg) {
            try {
                $token = JWT::encode($payload, $material, $alg);
                $validator->validate($token);

                return $token;
            } catch (\Throwable) {
                continue;
            }
        }

        throw new \RuntimeException('Impossible de générer un JWT compatible avec JwtValidator');
    }
}
