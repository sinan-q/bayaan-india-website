<?php
// Enquiry handler for Hostinger shared hosting.
// Sends quote/contact form submissions to the Bayaan India inbox.
// TODO(before launch): set ENQUIRY_TO to the real inbox and make sure FROM uses a mailbox on the site's own domain
// (create it in hPanel > Emails), otherwise messages may land in spam.

declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

const ENQUIRY_TO = 'hello@bayaan.co.in';     // PLACEHOLDER inbox
const FROM       = 'hello@bayaan.co.in';     // sender: must be a mailbox that exists on the domain

// Submissions from stage.bayaan.co.in are tagged so they're not mistaken for real leads.
$host  = preg_replace('/[^a-z0-9.-]/', '', strtolower((string)($_SERVER['HTTP_HOST'] ?? 'bayaan.co.in')));
$stage = str_starts_with($host, 'stage.');

function fail(int $code, string $msg): never {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $msg]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail(405, 'Method not allowed');
if (!empty($_POST['website'])) { echo json_encode(['ok' => true]); exit; } // honeypot: pretend success

// Simple per-IP rate limit: 5 submissions per 10 minutes.
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$bucket = sys_get_temp_dir() . '/bayaan_rl_' . md5($ip);
$hits = array_filter(json_decode(@file_get_contents($bucket) ?: '[]', true) ?: [], fn($t) => $t > time() - 600);
if (count($hits) >= 5) fail(429, 'Too many requests, please try again later.');
$hits[] = time();
@file_put_contents($bucket, json_encode(array_values($hits)));

// The email is plain text, so nothing needs HTML escaping (strip_tags would cut "budget <50k" short).
// Only control characters are dropped, keeping newlines and tabs; Malayalam joiners (ZWJ/ZWNJ) are not controls and stay.
$text  = fn($v) => (string)preg_replace('/[^\P{Cc}\n\t]/u', '', is_string($v) ? $v : '');
$clean = fn(string $k, int $max = 200) => trim(mb_substr($text($_POST[$k] ?? ''), 0, $max));
$name    = $clean('name');
$phone   = $clean('phone', 40);
$email   = $clean('email');
$company = $clean('company');
$budget  = $clean('budget', 60);
$message = $clean('message', 4000);
$form    = $clean('form', 20) === 'contact' ? 'Contact' : 'Quote';
$services = array_map(fn($s) => trim(mb_substr($text($s), 0, 60)), (array)($_POST['services'] ?? []));

if ($name === '' || !preg_match('/^[0-9+()\- ]{8,}$/', $phone) || mb_strlen($message) < 10) fail(422, 'Please fill in the required fields.');
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) fail(422, 'Invalid email address.');
if (($_POST['consent'] ?? '') !== 'yes') fail(422, 'Consent is required.');

$lines = [
    "New {$form} enquiry from {$host}",
    '',
    "Name:     {$name}",
    "Phone:    {$phone}",
    "Email:    " . ($email ?: '-'),
    "Business: " . ($company ?: '-'),
];
if ($form === 'Quote') {
    $lines[] = 'Services: ' . ($services ? implode(', ', $services) : '-');
    $lines[] = 'Budget:   ' . ($budget ?: '-');
}
$lines[] = '';
$lines[] = $message;
$lines[] = '';
$lines[] = 'Consent given: yes · ' . date('c') . ' · IP ' . $ip;

$subject = "=?UTF-8?B?" . base64_encode(($stage ? '[STAGE] ' : '') . "{$form} enquiry: {$name}") . "?=";
$headers = [
    'From: Bayaan India Website <' . FROM . '>',
    'Content-Type: text/plain; charset=UTF-8',
];
if ($email !== '') $headers[] = 'Reply-To: ' . $email;

if (!mail(ENQUIRY_TO, $subject, implode("\n", $lines), implode("\r\n", $headers))) fail(500, 'Could not send');
echo json_encode(['ok' => true]);
