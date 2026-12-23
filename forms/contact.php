<?php
/**
 * Enquiry form handler.
 * Responds with JSON so the front end can show an inline confirmation.
 * If PHP is not available on the host, the front end falls back to a
 * pre-filled email instead.
 */

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$field = function (string $key): string {
    $value = isset($_POST[$key]) ? trim((string) $_POST[$key]) : '';
    // Strip line breaks from single-line fields to prevent header injection.
    return str_replace(["\r", "\n"], ' ', $value);
};

$name         = $field('name');
$email        = $field('email');
$organisation = $field('organisation');
$phone        = $field('phone');
$eventType    = $field('event_type');
$dates        = $field('dates');
$delegates    = $field('delegates');
$services     = $field('services_list');
$message      = isset($_POST['message']) ? trim((string) $_POST['message']) : '';

$errors = [];
if ($name === '')                                   { $errors[] = 'Name is empty'; }
if (!filter_var($email, FILTER_VALIDATE_EMAIL))     { $errors[] = 'Email is invalid'; }
if ($message === '')                                { $errors[] = 'Message is empty'; }

if ($errors) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'errors' => $errors]);
    exit;
}

$toEmail = 'ketan.keshav7@gmail.com';
$subject = 'Event enquiry – ' . ($eventType !== '' ? $eventType : 'Website');

$body = implode(PHP_EOL, [
    "Name: {$name}",
    "Email: {$email}",
    'Organisation: ' . ($organisation ?: '-'),
    'Phone: ' . ($phone ?: '-'),
    'Event type: ' . ($eventType ?: '-'),
    'Tentative dates: ' . ($dates ?: '-'),
    'Expected delegates: ' . ($delegates ?: '-'),
    'Services: ' . ($services ?: '-'),
    '',
    $message,
]);

$headers = [
    'Reply-To'     => $email,
    'Content-Type' => 'text/plain; charset=utf-8',
];

if (mail($toEmail, $subject, $body, $headers)) {
    echo json_encode(['ok' => true]);
} else {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Mail could not be sent']);
}
