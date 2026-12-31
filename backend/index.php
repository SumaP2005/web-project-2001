<?php
require_once __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/utils/exceptions.php';
require_once __DIR__ . '/utils/Validator.php';
require_once __DIR__ . '/rest/services/UserService.php';
require_once __DIR__ . '/rest/services/CategoryService.php';
require_once __DIR__ . '/rest/services/ItemService.php';
require_once __DIR__ . '/rest/services/ItemImageService.php';
require_once __DIR__ . '/rest/services/OrderService.php';
require_once __DIR__ . '/rest/services/ReviewService.php';
require_once __DIR__ . '/rest/services/ExchangeRateService.php';
require_once __DIR__ . '/rest/services/AuthService.php';
require_once __DIR__ . '/rest/services/DashboardService.php';
require_once __DIR__ . '/utils/Roles.php';
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';

function route_read_json()
{
    $body = file_get_contents('php://input');
    $data = json_decode($body);
    if (json_last_error() !== JSON_ERROR_NONE || !is_object($data)) {
        throw new ValidationException('Request body must be a valid JSON object.');
    }

    $entity = get_object_vars($data);
    if (!$entity) {
        throw new ValidationException('Request body must not be empty.');
    }
    foreach ($entity as $field => $value) {
        if (is_array($value) || is_object($value)) {
            throw new ValidationException("Field '$field' has an invalid type.");
        }
    }
    return $entity;
}

function route_entity_id($id)
{
    Validator::integer($id, 'id', 1);
    return (int) $id;
}

Flight::register('user_service', 'UserService');
Flight::register('category_service', 'CategoryService');
Flight::register('item_service', 'ItemService');
Flight::register('item_image_service', 'ItemImageService');
Flight::register('order_service', 'OrderService');
Flight::register('review_service', 'ReviewService');
Flight::register('exchange_rate_service', 'ExchangeRateService');
Flight::register('auth_service', 'AuthService');
Flight::register('dashboard_service', 'DashboardService');

/* ---------- global middleware ---------- */

// 1. request logging -> logs/info.log
$request_logger = new RequestLogMiddleware();
Flight::before('start', function () use ($request_logger) {
    $request_logger->before();
});

// 2. error handling -> JSON answer + logs/error.log
$error_handler = new ErrorMiddleware();
Flight::map('error', [$error_handler, 'handle']);
Flight::map('notFound', [$error_handler, 'not_found']);
Flight::map('methodNotFound', [$error_handler, 'method_not_allowed']);

/* ---------- public routes ---------- */
require_once __DIR__ . '/rest/routes/AuthRoutes.php';

/* ---------- protected routes: AuthMiddleware runs before every one ---------- */
Flight::group('', function () {
    require_once __DIR__ . '/rest/routes/UserRoutes.php';
    require_once __DIR__ . '/rest/routes/CategoryRoutes.php';
    require_once __DIR__ . '/rest/routes/ItemRoutes.php';
    require_once __DIR__ . '/rest/routes/ItemImageRoutes.php';
    require_once __DIR__ . '/rest/routes/OrderRoutes.php';
    require_once __DIR__ . '/rest/routes/ReviewRoutes.php';
    require_once __DIR__ . '/rest/routes/ExchangeRateRoutes.php';
    require_once __DIR__ . '/rest/routes/DashboardRoutes.php';
}, [new AuthMiddleware()]);
//stripe-open api
Flight::start();