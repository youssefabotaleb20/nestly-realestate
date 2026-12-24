<?php
/**
 * Optional local API over the same homes the site shows. The live site is static and never calls it.
 *
 *   php -S localhost:8000 -t api/
 *   GET /properties.php              all homes
 *   GET /properties.php?deal=rent    sale or rent
 *   GET /properties.php?luxury=1     luxury homes only
 */

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    header('Allow: GET');
    echo json_encode(['error' => 'Only GET is supported']);
    exit;
}

$homes = json_decode(file_get_contents(__DIR__ . '/../src/data/homes.json'), true);
$deal = $_GET['deal'] ?? null;
$luxury = !empty($_GET['luxury']);

$result = array_values(array_filter(
    $homes,
    fn ($home) => (!$deal || $home['deal'] === $deal) && (!$luxury || $home['luxury'])
));

echo json_encode(['data' => $result, 'total' => count($result)]);
