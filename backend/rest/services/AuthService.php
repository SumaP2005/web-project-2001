<?php
require_once __DIR__ . '/UserService.php';
require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../utils/Logger.php';

use Firebase\JWT\JWT;

class AuthService
{
    private $user_service;
    private $user_dao;

    public function __construct($user_service = null, $user_dao = null)
    {
        $this->user_service = $user_service ?: new UserService();
        $this->user_dao = $user_dao ?: new UserDao();
    }

    public function register($data)
    {
        if (isset($data['password_confirm']) && $data['password_confirm'] !== ($data['password'] ?? null)) {
            throw new ValidationException('Passwords do not match.');
        }
        unset($data['password_confirm']);
        // never trust a role sent by the client: everybody who registers is a "user"
        $data['role'] = Roles::USER;
        $user = $this->user_service->add($data);     // validates + hashes the password
        Logger::info("REGISTER user={$user['user_id']}");
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    public function login($data)
    {
        Validator::required($data, ['email', 'password']);
        Validator::email($data['email']);
        $user = $this->user_dao->get_by_email(trim($data['email']));

        // same message for both cases: do not reveal which emails exist
        if (!$user || !password_verify($data['password'], $user['password'])) {
            Logger::error("LOGIN FAILED email={$data['email']}");
            throw new UnauthorizedException('Invalid email or password.');
        }

        unset($user['password']);
        Logger::info("LOGIN user={$user['user_id']} role={$user['role']}");
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    public function get_profile($user_id)
    {
        return $this->user_service->get_by_id($user_id);
    }

    /** Users may change their name, email and password - never their role. */
    public function update_profile($user_id, $data)
    {
        $changes = array_intersect_key($data,
            array_flip(['first_name', 'last_name', 'email', 'password']));
        if (empty($changes['password'])) {
            unset($changes['password']);             // empty = keep the old one
        }
        return $this->user_service->update($changes, $user_id);
    }

    /** The payload is readable by anyone - no secrets in it. The signature protects it. */
    private function create_token($user)
    {
        $payload = [
            'user' => [
                'id' => (int) $user['user_id'],
                'email' => $user['email'],
                'first_name' => $user['first_name'],
                'last_name' => $user['last_name'],
                'role' => $user['role']
            ],
            'iat' => time(),
            'exp' => time() + (int) Config::JWT_EXPIRATION()
        ];
        return JWT::encode($payload, Config::JWT_SECRET(), 'HS256');
    }
}