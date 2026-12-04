<?php
header('Content-Type: application/json; charset=utf-8');
// Same-origin only: the site calls /api/contact from its own domain, so no CORS headers are needed.

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['ok' => false, 'message' => 'Method not allowed']);
  exit;
}

$body = json_decode(file_get_contents('php://input'), true) ?: $_POST;
$name = trim((string)($body['name'] ?? ''));
$email = trim((string)($body['email'] ?? ''));
$company = trim((string)($body['company'] ?? ''));
$phone = trim((string)($body['phone'] ?? ''));
$projectType = trim((string)($body['project_type'] ?? ''));
$budget = trim((string)($body['budget'] ?? ''));
$timeline = trim((string)($body['timeline'] ?? ''));
$message = trim((string)($body['message'] ?? ''));
$website = trim((string)($body['website'] ?? ''));
// Prices are computed here from ids. Values sent by the browser are never trusted.
$PACKAGES = [
  'wp-5000' => ['WordPress', 'Starter Website', 5000],
  'wp-7000' => ['WordPress', 'Business Website', 7000],
  'wp-10000' => ['WordPress', 'Premium Website', 10000],
  'wc-5000' => ['WooCommerce', 'Starter Store', 5000],
  'wc-7000' => ['WooCommerce', 'Business Store', 7000],
  'wc-10000' => ['WooCommerce', 'Premium Store', 10000],
];
$ADDONS = [
  'media' => ['Media Buying', 0],
  'content' => ['Social & Content', 0],
  'creative' => ['Creative & Design', 0],
  'tracking' => ['Tracking & Analytics', 2500],
  'cro' => ['CRO & Checkout Fixes', 3500],
  'photo' => ['Product Photography', 0],
];
$packageId = (string)($body['package_id'] ?? '');
$package = isset($PACKAGES[$packageId]) ? ['platform' => $PACKAGES[$packageId][0], 'name' => $PACKAGES[$packageId][1]] : [];
$addons = [];
$estimatedTotal = isset($PACKAGES[$packageId]) ? (float)$PACKAGES[$packageId][2] : 0;
foreach (array_slice(is_array($body['addon_ids'] ?? null) ? $body['addon_ids'] : [], 0, 10) as $addonId) {
  if (is_string($addonId) && isset($ADDONS[$addonId])) {
    $addons[] = ['name' => $ADDONS[$addonId][0], 'price' => $ADDONS[$addonId][1]];
    $estimatedTotal += $ADDONS[$addonId][1];
  }
}
$source = preg_replace('/[^a-z0-9\-_\/]/i', '', (string)($body['source'] ?? '')); // e.g. page path of the form
$source = mb_substr($source, 0, 60);
$diagnostic = is_array($body['diagnostic'] ?? null) ? $body['diagnostic'] : [];

if ($website !== '') {
  http_response_code(422);
  echo json_encode(['ok' => false, 'message' => 'Invalid submission.']);
  exit;
}
if (mb_strlen($name) > 100 || mb_strlen($email) > 160 || mb_strlen($company) > 160 || mb_strlen($phone) > 40 || mb_strlen($projectType) > 100 || mb_strlen($budget) > 100 || mb_strlen($timeline) > 100 || mb_strlen($message) > 3000 || $name === '' || ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) || !preg_match('/^[0-9٠-٩+\s().-]{7,40}$/u', $phone)) {
  http_response_code(422);
  echo json_encode(['ok' => false, 'message' => 'Please provide your name and a valid phone number.']);
  exit;
}

// Best-effort rate limit (per IP: 5 requests / 10 min). Serverless instances do not share /tmp,
// so also add a Vercel WAF rate-limit rule for a hard guarantee.
$ip = (string)($_SERVER['HTTP_X_REAL_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? 'unknown');
$rateFile = sys_get_temp_dir() . '/cm_rl_' . hash('sha256', $ip);
$now = time();
$hits = [];
if (is_file($rateFile)) {
  $hits = array_filter(array_map('intval', (array)explode(',', (string)@file_get_contents($rateFile))), static fn($t) => $t > $now - 600);
}
if (count($hits) >= 5) {
  http_response_code(429);
  header('Retry-After: 600');
  echo json_encode(['ok' => false, 'message' => 'Too many requests. Please try again later.']);
  exit;
}
$hits[] = $now;
@file_put_contents($rateFile, implode(',', $hits), LOCK_EX);

$botToken = (string)(getenv('TELEGRAM_BOT_TOKEN') ?: '');
$chatId = (string)(getenv('TELEGRAM_CHAT_ID') ?: '');
if ($botToken === '' || $chatId === '') {
  error_log('Telegram contact integration is not configured.');
  http_response_code(503);
  echo json_encode(['ok' => false, 'message' => 'The contact channel is temporarily unavailable.']);
  exit;
}

$escape = static fn(string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$packageLabel = trim((string)($package['platform'] ?? '') . ' — ' . (string)($package['name'] ?? ''));
$addonLabels = array_values(array_filter(array_map(static function ($addon) use ($escape) {
  if (!is_array($addon)) return null;
  $addonName = trim((string)($addon['name'] ?? ''));
  if ($addonName === '') return null;
  $price = is_numeric($addon['price'] ?? null) && (float)$addon['price'] > 0 ? ' (+ ' . number_format((float)$addon['price'], 0) . ' EGP)' : ' (حسب النطاق)';
  return $escape($addonName . $price);
}, $addons)));
$selectionLines = [];
if ($packageLabel !== ' — ') $selectionLines[] = '<b>الباقة:</b> ' . $escape($packageLabel);
if ($addonLabels) $selectionLines[] = '<b>الإضافات:</b> ' . implode('، ', $addonLabels);
if ($estimatedTotal > 0) $selectionLines[] = '<b>الإجمالي المبدئي:</b> ' . number_format($estimatedTotal, 0) . ' جنيه';
if (!empty($diagnostic['recommendation'])) $selectionLines[] = '<b>نتيجة التشخيص:</b> ' . $escape((string)$diagnostic['recommendation']);
if (!empty($diagnostic['insight'])) $selectionLines[] = '<b>Insight:</b> ' . $escape((string)$diagnostic['insight']);
$text = implode("\n", [
  '<b>رسالة جديدة من موقع CartMakers</b>',
  '',
  '<b>الاسم:</b> ' . $escape($name),
  '<b>البريد:</b> ' . $escape($email !== '' ? $email : 'سيتم أخذه في المكالمة'),
  '<b>الشركة:</b> ' . $escape($company !== '' ? $company : 'غير مذكور'),
  '<b>واتساب:</b> ' . $escape($phone !== '' ? $phone : 'غير مذكور'),
  '<b>نوع الطلب:</b> ' . $escape($projectType !== '' ? $projectType : 'غير محدد'),
  '<b>الميزانية:</b> ' . $escape($budget !== '' ? $budget : 'غير محددة'),
  '<b>التوقيت:</b> ' . $escape($timeline !== '' ? $timeline : 'غير محدد'),
  ...$selectionLines,
  $message !== '' ? '<b>الرسالة:</b> ' . $escape(mb_substr($message, 0, 1000)) : '<b>التفاصيل:</b> سيتم استكمالها في المكالمة',
  ...($source !== '' ? ['<b>من صفحة:</b> ' . $escape($source)] : []),
]);

$telegramUrl = 'https://api.telegram.org/bot' . rawurlencode($botToken) . '/sendMessage';
$requestBody = http_build_query([
  'chat_id' => $chatId,
  'text' => $text,
  'parse_mode' => 'HTML',
  'disable_web_page_preview' => 'true',
]);
$requestContext = stream_context_create(['http' => [
  'method' => 'POST',
  'header' => "Content-Type: application/x-www-form-urlencoded\r\nContent-Length: " . strlen($requestBody),
  'content' => $requestBody,
  'timeout' => 10,
  'ignore_errors' => true,
]]);
$response = @file_get_contents($telegramUrl, false, $requestContext);
$status = 0;
foreach (($http_response_header ?? []) as $header) {
  if (preg_match('/^HTTP\/\S+\s+(\d+)/', $header, $matches)) {
    $status = (int)$matches[1];
    break;
  }
}

$telegram = is_string($response) ? json_decode($response, true) : null;
if ($status < 200 || $status >= 300 || !is_array($telegram) || empty($telegram['ok'])) {
  error_log('Telegram delivery failed: HTTP ' . $status);
  http_response_code(502);
  echo json_encode(['ok' => false, 'message' => 'Could not deliver the brief. Please try again.']);
  exit;
}

http_response_code(200);
echo json_encode([
  'ok' => true,
  'message' => 'Thanks — your brief was sent to the CartMakers team.',
]);
