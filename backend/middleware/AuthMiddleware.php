<?php
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../utils/exceptions.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Firebase\JWT\ExpiredException;

/** AUTHENTICATION: "who are you?" - runs before every protected route. */
class AuthMiddleware
{
    public function before($params)
    {
        $header = Flight::request()->getHeader('Authorization')
            ?: ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');

        if (!preg_match('/^Bearer\s+(\S+)$/i', $header, $matches)) {
            throw new UnauthorizedException('Missing authentication token.');
        }

        try {
            // checks the signature AND the expiry time
            $decoded = JWT::decode($matches[1], new Key(Config::JWT_SECRET(), 'HS256'));
        } catch (ExpiredException $e) {
            throw new UnauthorizedException('Your session has expired. Please log in again.');
        } catch (Exception $e) {
            throw new UnauthorizedException('Invalid authentication token.');
        }

        // available everywhere as Flight::get('user')
        Flight::set('user', (array) $decoded->user);
    }
}