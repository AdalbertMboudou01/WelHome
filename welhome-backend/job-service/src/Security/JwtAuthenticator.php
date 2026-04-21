<?php

declare(strict_types=1);

namespace App\Security;

use App\Service\JwtValidator;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Exception\AuthenticationException;
use Symfony\Component\Security\Core\Exception\CustomUserMessageAuthenticationException;
use Symfony\Component\Security\Http\Authenticator\AbstractAuthenticator;
use Symfony\Component\Security\Http\Authenticator\Passport\Badge\UserBadge;
use Symfony\Component\Security\Http\Authenticator\Passport\Passport;
use Symfony\Component\Security\Http\Authenticator\Passport\SelfValidatingPassport;

final class JwtAuthenticator extends AbstractAuthenticator
{
    public function __construct(
        private readonly JwtValidator $jwtValidator,
    ) {
    }

    public function supports(Request $request): ?bool
    {
        $path = $request->getPathInfo();
        if (!str_starts_with($path, '/api')) {
            return false;
        }
        if ($path === '/api/health' || str_starts_with($path, '/api/health/')) {
            return false;
        }

        return true;
    }

    public function authenticate(Request $request): Passport
    {
        $authHeader = $request->headers->get('Authorization');
        if (!$authHeader || !str_starts_with($authHeader, 'Bearer ')) {
            throw new CustomUserMessageAuthenticationException('En-tête Authorization Bearer requis');
        }

        $raw = substr($authHeader, 7);
        if ('' === $raw) {
            throw new CustomUserMessageAuthenticationException('Jeton vide');
        }

        try {
            $claims = $this->jwtValidator->validate($raw);
        } catch (\Throwable $e) {
            throw new CustomUserMessageAuthenticationException('Jeton invalide ou expiré', 0, $e);
        }

        $email = $claims->email ?? $claims->sub ?? null;
        if (!\is_string($email) || '' === $email) {
            throw new CustomUserMessageAuthenticationException('Jeton sans identité');
        }

        $villeNom = self::extractVilleNom($claims);

        return new SelfValidatingPassport(
            new UserBadge($email, fn () => new JwtUser($email, ['ROLE_USER'], $villeNom))
        );
    }

    public function onAuthenticationSuccess(Request $request, TokenInterface $token, string $firewallName): ?Response
    {
        return null;
    }

    public function onAuthenticationFailure(Request $request, AuthenticationException $exception): ?Response
    {
        return new JsonResponse(
            [
                'title' => 'Non autorisé',
                'status' => Response::HTTP_UNAUTHORIZED,
                'detail' => $exception->getMessage(),
            ],
            Response::HTTP_UNAUTHORIZED,
            ['Content-Type' => 'application/problem+json']
        );
    }

    /**
     * Claim émis par auth-service (JJWT) : {@code villeNom}. Sans ce claim, le filtrage par commune est impossible.
     */
    private static function extractVilleNom(object $claims): ?string
    {
        foreach (['villeNom', 'ville_nom'] as $key) {
            if (!isset($claims->{$key})) {
                continue;
            }
            $v = $claims->{$key};
            if (\is_string($v) && '' !== trim($v)) {
                return trim($v);
            }
        }

        return null;
    }
}
