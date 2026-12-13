<?php
require_once __DIR__ . '/../utils/Logger.php';
require_once __DIR__ . '/../utils/exceptions.php';

/** ERROR HANDLING: every exception becomes a JSON answer; problems go to error.log. */
class ErrorMiddleware
{
    public function handle(Throwable $e)
    {
        if ($e instanceof HttpException) {
            $status = $e->get_status();
            $message = $e->getMessage();
            if ($status !== 400) {                     // 401, 403, 404, 503
                $this->log($status, $message);
            }
        } else {
            $status = 500;
            $message = 'Internal server error.';      // no details for the client
            $this->log($status, sprintf('%s: %s (%s:%d)',
                get_class($e), $e->getMessage(), basename($e->getFile()), $e->getLine()));
        }

        $this->send($status, $message);
    }

    public function not_found()
    {
        $this->log(404, 'Endpoint not found.');
        $this->send(404, 'Endpoint not found.');
    }

    public function method_not_allowed($route)
    {
        $this->log(405, 'Method not allowed.');
        Flight::response()->header('Allow', implode(', ', $route->methods));
        $this->send(405, 'Method not allowed.');
    }

    private function log($status, $message)
    {
        $request = Flight::request();
        $user = Flight::has('user') ? Flight::get('user') : null;
        Logger::error(sprintf('%s %s %d user=%s role=%s %s',
            $request->method,
            parse_url($request->url, PHP_URL_PATH),
            $status,
            $user['id'] ?? '-',
            $user['role'] ?? '-',
            $message));
    }

    private function send($status, $message)
    {
        Flight::jsonHalt(['error' => true, 'message' => $message], $status);
    }
}