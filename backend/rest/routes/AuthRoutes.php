<?php
/** register and login are PUBLIC; /auth/me needs a token. */

Flight::route('POST /auth/register', function () {
    Flight::json(Flight::auth_service()->register(route_read_json()), 201);
});

Flight::route('POST /auth/login', function () {
    Flight::json(Flight::auth_service()->login(route_read_json()));
});

Flight::route('GET /auth/me', function () {
    Flight::json(Flight::auth_service()->get_profile(Flight::get('user')['id']));
})->addMiddleware(new AuthMiddleware());

Flight::route('PUT /auth/me', function () {
    Flight::json(Flight::auth_service()->update_profile(Flight::get('user')['id'], route_read_json()));
})->addMiddleware(new AuthMiddleware());