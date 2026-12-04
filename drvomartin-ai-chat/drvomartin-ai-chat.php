<?php
/**
 * Plugin Name: drvomARTin AI Chat
 * Description: Floating AI shopping assistant for drvomARTin.
 * Version: 1.3.0
 * Requires PHP: 8.0
 * Text Domain: drvomartin-ai-chat
 */

defined('ABSPATH') || exit;

define('DRVOMARTIN_AI_CHAT_VERSION', '1.3.0');

add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style(
        'drvomartin-ai-chat',
        plugin_dir_url(__FILE__) . 'assets/chat.css',
        [],
        DRVOMARTIN_AI_CHAT_VERSION
    );

    wp_enqueue_script(
        'drvomartin-ai-chat',
        plugin_dir_url(__FILE__) . 'assets/chat.js',
        [],
        DRVOMARTIN_AI_CHAT_VERSION,
        true
    );

    wp_add_inline_script(
        'drvomartin-ai-chat',
        'window.drvomartinChatConfig = ' . wp_json_encode([
            'endpoint' => rest_url('drvomartin-ai/v1/chat'),
            'logoUrl' => plugin_dir_url(__FILE__) . 'assets/drvomartin-chat-logo.png',
        ]) . ';',
        'before'
    );
});

add_action('rest_api_init', function () {
    register_rest_route('drvomartin-ai/v1', '/chat', [
        'methods' => 'POST',
        'callback' => 'drvomartin_ai_handle_chat',
        'permission_callback' => '__return_true',
    ]);
});

/**
 * Atomically reserve one request in a fixed time window.
 *
 * Uses wp_options as a shared counter. The unique option name
 * prevents simultaneous requests from creating duplicate counters.
 */
function drvomartin_ai_rate_limit(
    string $scope,
    int $limit,
    int $window
): bool {
    global $wpdb;

    $bucket = (int) floor(time() / $window);
    $key = 'dm_ai_' . md5($scope . ':' . $bucket);

    // Acquire a short database-backed lock.
    $lock_key = $key . '_lock';
    $locked = false;

    for ($attempt = 0; $attempt < 5; $attempt++) {
        if (add_option($lock_key, (string) time(), '', false)) {
            $locked = true;
            break;
        }

        usleep(100000);
    }

    if (!$locked) {
        // Fail closed if the counter cannot be safely updated.
        return false;
    }

    try {
        $count = (int) get_transient($key);

        if ($count >= $limit) {
            return false;
        }

        set_transient($key, $count + 1, $window + 5);

        return true;
    } finally {
        delete_option($lock_key);
    }
}

function drvomartin_ai_handle_chat(WP_REST_Request $request)
{
    if (
        !defined('DRVOMARTIN_AI_API_KEY') ||
        !is_string(DRVOMARTIN_AI_API_KEY) ||
        strlen(DRVOMARTIN_AI_API_KEY) < 32
    ) {
        return new WP_Error(
            'chat_unavailable',
            'Asistent trenutno nije dostupan.',
            ['status' => 503]
        );
    }

    // Limit request body size.
    $raw_body = $request->get_body();

    if (strlen($raw_body) > 4096) {
        return new WP_Error(
            'request_too_large',
            'Poruka je predugačka.',
            ['status' => 413]
        );
    }

    $question = $request->get_param('question');

    if (!is_string($question)) {
        return new WP_Error(
            'invalid_question',
            'Unesite pitanje.',
            ['status' => 400]
        );
    }

    $question = trim($question);

    if (
        $question === '' ||
        mb_strlen($question) > 1000
    ) {
        return new WP_Error(
            'invalid_question',
            'Pitanje mora imati između 1 i 1000 karaktera.',
            ['status' => 400]
        );
    }

    // Do not trust user-supplied forwarded IP headers.
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

    // Maximum 10 requests per IP per minute.
    if (!drvomartin_ai_rate_limit('ip:' . $ip, 10, 60)) {
        return new WP_Error(
            'rate_limited',
            'Previše zahteva. Pokušajte ponovo za minut.',
            ['status' => 429]
        );
    }

    // Global safeguard: maximum 100 requests per hour.
    if (!drvomartin_ai_rate_limit('global', 100, 3600)) {
        return new WP_Error(
            'chat_busy',
            'Asistent je trenutno zauzet. Pokušajte kasnije.',
            ['status' => 429]
        );
    }

    $response = wp_remote_post(
        'https://ai.drvomartin.com/api/chat',
        [
            'timeout' => 30,
            'redirection' => 0,
            'headers' => [
                'Content-Type' => 'application/json',
                'X-API-Key' => DRVOMARTIN_AI_API_KEY,
                // Anonymous visitor ID for per-visitor rate limiting.
                // The raw IP never leaves WordPress.
                'X-Client-Id' => hash_hmac('sha256', $ip, wp_salt('auth')),
            ],
            'body' => wp_json_encode([
                'question' => $question,
            ]),
        ]
    );

    if (is_wp_error($response)) {
        return new WP_Error(
            'upstream_unavailable',
            'Asistent trenutno nije dostupan.',
            ['status' => 502]
        );
    }

    $status = wp_remote_retrieve_response_code($response);
    $data = json_decode(
        wp_remote_retrieve_body($response),
        true
    );

    if (
        $status !== 200 ||
        !is_array($data) ||
        ($data['success'] ?? false) !== true ||
        !isset($data['reply']) ||
        !is_string($data['reply']) ||
        $data['reply'] === ''
    ) {
        return new WP_Error(
            'upstream_error',
            'Došlo je do greške. Pokušajte ponovo.',
            ['status' => 502]
        );
    }

    return rest_ensure_response([
        'success' => true,
        'reply' => $data['reply'],
    ]);
}




