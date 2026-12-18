<?php

use OpenApi\Attributes as OA;

class AuthPaths
{
    #[OA\Post(
        path: '/auth/register', 
        tags: ['Auth'], 
        summary: 'Register', security: [],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/UserInput')),
        responses: [new OA\Response(response: 201, description: 'user + token'),
            new OA\Response(response: 400, description: 'Validation error')])]
    public function register() {}

    #[OA\Post(
        path: '/auth/login', 
        tags: ['Auth'], 
        summary: 'Log in', security: [],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(required: ['email', 'password'],
            properties: [new OA\Property(property: 'email', type: 'string', example: 'amar.admin@thrift.ba'),
                new OA\Property(property: 'password', type: 'string', example: 'Password123')])),
        responses: [new OA\Response(response: 200, description: 'user + token'),
            new OA\Response(response: 401, description: 'Wrong email or password')])]
    public function login() {}

    #[OA\Get(
        path: '/auth/me', 
        tags: ['Auth'], 
        summary: 'My profile',
        responses: [new OA\Response(response: 200, description: 'User'), new OA\Response(response: 401, description: 'No valid token')])]
    public function me() {}

    #[OA\Put(
        path: '/auth/me', 
        tags: ['Auth'], 
        summary: 'Update my profile',
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/UserInput')),
        responses: [new OA\Response(response: 200, description: 'User'), new OA\Response(response: 401, description: 'No valid token')])]
    public function updateMe() {}

    #[OA\Get(
        path: '/dashboard', 
        tags: ['Dashboard'], 
        summary: 'My dashboard numbers',
        responses: [new OA\Response(response: 200, description: 'role + cards'), new OA\Response(response: 401, description: 'No valid token')])]
    public function dashboard() {}
}