<?php

declare(strict_types=1);

namespace App\Security;

use Symfony\Component\Security\Core\User\UserInterface;

final class JwtUser implements UserInterface
{
    /**
     * @param list<string> $roles
     */
    public function __construct(
        private readonly string $email,
        private readonly array $roles = ['ROLE_USER'],
        private readonly ?string $villeNom = null,
    ) {
    }

    public function getEmail(): string
    {
        return $this->email;
    }

    public function getVilleNom(): ?string
    {
        return $this->villeNom;
    }

    public function getRoles(): array
    {
        return $this->roles;
    }

    public function eraseCredentials(): void
    {
    }

    public function getUserIdentifier(): string
    {
        return $this->email;
    }
}
