<?php
require_once __DIR__ . '/exceptions.php';

/**
 * Small reusable validation helpers for services.
 * Every method throws a ValidationException (HTTP 400) with a readable message.
 */
class Validator
{
    /** Every field in $fields must exist and must not be empty. */
    public static function required($data, $fields)
    {
        foreach ($fields as $field) {
            if (!isset($data[$field]) || trim((string) $data[$field]) === '') {
                throw new ValidationException("Field '$field' is required.");
            }
        }
    }

    public static function length($value, $field, $min, $max)
    {
        $length = mb_strlen(trim((string) $value));
        if ($length < $min || $length > $max) {
            throw new ValidationException("Field '$field' must be between $min and $max characters long.");
        }
    }

    public static function email($value, $field = 'email')
    {
        if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
            throw new ValidationException("Field '$field' must be a valid email address.");
        }
    }

    public static function integer($value, $field, $min = null, $max = null)
    {
        if (filter_var($value, FILTER_VALIDATE_INT) === false) {
            throw new ValidationException("Field '$field' must be a whole number.");
        }
        if ($min !== null && $value < $min) {
            throw new ValidationException("Field '$field' must be at least $min.");
        }
        if ($max !== null && $value > $max) {
            throw new ValidationException("Field '$field' must be at most $max.");
        }
    }

    public static function one_of($value, $field, $allowed)
    {
        if (!in_array($value, $allowed, true)) {
            throw new ValidationException("Field '$field' must be one of: " . implode(', ', $allowed) . ".");
        }
    }

    public static function date($value, $field)
    {
        $date = DateTime::createFromFormat('Y-m-d', (string) $value);
        if (!$date || $date->format('Y-m-d') !== $value) {
            throw new ValidationException("Field '$field' must be a date in the format YYYY-MM-DD.");
        }
    }

    /** Date and time as MySQL stores it: YYYY-MM-DD HH:MM:SS. */
    public static function datetime($value, $field)
    {
        $date = DateTime::createFromFormat('Y-m-d H:i:s', (string) $value);
        if (!$date || $date->format('Y-m-d H:i:s') !== $value) {
            throw new ValidationException("Field '$field' must be a date and time in the format YYYY-MM-DD HH:MM.");
        }
    }

    /** The date and time (YYYY-MM-DD HH:MM:SS) must be later than now. */
    public static function in_future($value, $field)
    {
        if ((string) $value <= date('Y-m-d H:i:s')) {
            throw new ValidationException("Field '$field' must be in the future.");
        }
    }

    /** The text must not contain HTML tags (no < or > characters). */
    public static function no_html($value, $field)
    {
        if (preg_match('/[<>]/', (string) $value)) {
            throw new ValidationException("Field '$field' must not contain HTML.");
        }
    }

    /** Between 8 and 72 characters, at least one letter and one digit. */
    public static function password($value, $field = 'password')
    {
        if (mb_strlen((string) $value) < 8 || strlen((string) $value) > 72 ||
            !preg_match('/[A-Za-z]/', $value) || !preg_match('/\d/', $value)) {
            throw new ValidationException("Field '$field' must have 8 to 72 characters, including a letter and a number.");
        }
    }

    public static function number($value, $field, $min, $max)
    {
        if (!is_numeric($value) || (float) $value < $min || (float) $value > $max) {
            throw new ValidationException("Field '$field' must be a number between $min and $max.");
        }
    }

    public static function url($value, $field)
    {
        $value = trim((string) $value);
        if (preg_match('/[<>"\s]/', $value) ||
            (str_contains($value, ':') && !preg_match('#^https?://#i', $value))) {
            throw new ValidationException("Field '$field' must be an http or https address.");
        }
    }
}