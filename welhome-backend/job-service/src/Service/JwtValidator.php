<?php

declare(strict_types=1);

namespace App\Service;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use stdClass;
use UnexpectedValueException;

final class JwtValidator
{
    public function __construct(
        private readonly JwtSigningKeyResolver $signingKeyResolver,
    ) {
    }

    /**
     * @throws UnexpectedValueException
     */
    public function validate(string $jwt): stdClass
    {
        $parts = explode('.', $jwt);
        if (\count($parts) !== 3) {
            throw new UnexpectedValueException('JWT mal formé');
        }

        $headerRaw = JWT::urlsafeB64Decode($parts[0]);
        $header = json_decode($headerRaw, false, 512, JSON_THROW_ON_ERROR);
        $alg = $header->alg ?? throw new UnexpectedValueException('En-tête JWT sans algorithme');

        if (!isset(JWT::$supported_algs[$alg])) {
            throw new UnexpectedValueException('Algorithme non supporté: '.$alg);
        }

        $material = $this->signingKeyResolver->getKeyMaterial();
        $key = new Key($material, $alg);

        return JWT::decode($jwt, $key);
    }
}
