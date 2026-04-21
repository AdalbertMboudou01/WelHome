<?php

declare(strict_types=1);

namespace App\Service;

/**
 * Aligné sur la logique du auth-service Java (Base64 puis UTF-8 si échec).
 */
final class JwtSigningKeyResolver
{
    public function __construct(
        private readonly string $jwtSecret,
    ) {
    }

    public function getKeyMaterial(): string
    {
        $decoded = base64_decode($this->jwtSecret, true);
        if ($decoded !== false && \strlen($decoded) >= 32) {
            return $decoded;
        }

        return $this->jwtSecret;
    }
}
