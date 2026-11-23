n
<?php
/**
 * Plugin Name: drvomARTin AI Chat
 * Description: Floating AI shopping assistant for drvomARTin.
 * Version: 1.0.0
 * Requires PHP: 7.4
 * Text Domain: drvomartin-ai-chat
 */

defined('ABSPATH') || exit;

define('DRVOMARTIN_AI_CHAT_VERSION', '1.0.0');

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
            'endpoint' => esc_url_raw(
                rest_url('drvomartin-ai/v1/chat')
            ),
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

function drvomartin_ai_handle_chat(WP_REST_Request $request)
{
    // Check that the API key is configured.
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
        strlen($question) > 4000 ||
        mb_strlen($question) > 1000
    ) {
        return new WP_Error(
            'invalid_question',
            'Pitanje mora imati između 1 i 1000 karaktera.',
            ['status' => 400]
        );
    }

    // Basic rate limiting per client IP.
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $rate_key = 'drvomartin_chat_' . md5($ip);

    $requests = (int) get_transient($rate_key);

    if ($requests >= 10) {
        return new WP_Error(
            'rate_limited',
            'Previše zahteva. Pokušajte ponovo za minut.',
            ['status' => 429]
        );
    }

    set_transient($rate_key, $requests + 1, MINUTE_IN_SECONDS);

    // Forward the question to the private Node.js API.
    $response = wp_remote_post(
        'https://ai.drvomartin.com/api/chat',
        [
            'timeout' => 30,
            'headers' => [
                'Content-Type' => 'application/json',
                'X-API-Key' => DRVOMARTIN_AI_API_KEY,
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
        empty($data['success']) ||
        !isset($data['reply']) ||
        !is_string($data['reply'])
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
