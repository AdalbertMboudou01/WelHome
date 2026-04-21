<?php

declare(strict_types=1);

/**
 * Lit uniquement JWT_SECRET depuis le premier fichier .env qui définit une valeur non vide,
 * en remontant depuis le répertoire du job-service (racine WelHome en général).
 */
$dir = dirname(__DIR__);
for ($i = 0; $i < 10; $i++) {
    $candidate = $dir . DIRECTORY_SEPARATOR . '.env';
    if (is_readable($candidate)) {
        $lines = @file($candidate, FILE_IGNORE_NEW_LINES);
        if ($lines !== false) {
            foreach ($lines as $line) {
                $line = trim($line);
                if ($line === '' || str_starts_with($line, '#')) {
                    continue;
                }
                if (!str_starts_with($line, 'JWT_SECRET=')) {
                    continue;
                }
                $raw = trim(substr($line, \strlen('JWT_SECRET=')), " \t\"'");
                if ($raw === '') {
                    continue;
                }
                putenv('JWT_SECRET='.$raw);
                $_ENV['JWT_SECRET'] = $raw;
                $_SERVER['JWT_SECRET'] = $raw;
                break 2;
            }
        }
    }
    $parent = dirname($dir);
    if ($parent === $dir) {
        break;
    }
    $dir = $parent;
}
