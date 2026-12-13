<?php
/** Writes one line per event into backend/logs/info.log or error.log. */
class Logger
{
    public static function info($message)  { self::write('info.log', 'INFO', $message); }
    public static function error($message) { self::write('error.log', 'ERROR', $message); }

    private static function write($file, $level, $message)
    {
        // one event = one line (a value from the client must not forge extra lines)
        $message = str_replace(["\r", "\n"], ' ', $message);
        $line = sprintf("[%s] %s %s%s", date('Y-m-d H:i:s'), $level, $message, PHP_EOL);
        // "@": a logging problem must never break the request itself
        @file_put_contents(__DIR__ . '/../logs/' . $file, $line, FILE_APPEND | LOCK_EX);
    }
}