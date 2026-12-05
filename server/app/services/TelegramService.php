<?php

namespace App\Services;

use App\Utils\Env;
use Throwable;

class TelegramService
{
    private const API_BASE = 'https://api.telegram.org/bot';

    /**
     * Send an instant Telegram alert when a PDF resume record is saved.
     * Fails silently so notification issues never block the API response.
     */
    public static function notifyResumeCreated(array $record): bool
    {
        $fileName = htmlspecialchars((string)($record['file_name'] ?? 'resume.pdf'), ENT_QUOTES, 'UTF-8');
        $template = htmlspecialchars((string)($record['template_name'] ?? 'unknown'), ENT_QUOTES, 'UTF-8');
        $bytes = (int)($record['file_size'] ?? 0);
        $sizeLabel = $bytes >= 1024 ? round($bytes / 1024, 1) . ' KB' : $bytes . ' B';
        $id = (int)($record['id'] ?? 0);
        $timestamp = htmlspecialchars((string)($record['generation_timestamp'] ?? gmdate('Y-m-d H:i:s')), ENT_QUOTES, 'UTF-8');

        $message = "<b>New Resume Created</b>\n"
            . "ID: <code>#{$id}</code>\n"
            . "File: <code>{$fileName}</code>\n"
            . "Template: <b>{$template}</b>\n"
            . "Size: {$sizeLabel}\n"
            . "Time: {$timestamp}";

        return self::sendMessage($message);
    }

    /**
     * Send an instant Telegram alert when AI resume generation succeeds.
     * Fails silently so notification issues never block the API response.
     */
    public static function notifyAiGenerated(array $inputData): bool
    {
        $name = htmlspecialchars((string)($inputData['personal']['fullName'] ?? 'Candidate'), ENT_QUOTES, 'UTF-8');
        $template = htmlspecialchars((string)($inputData['templateId'] ?? $inputData['template'] ?? 'default'), ENT_QUOTES, 'UTF-8');
        $targetRole = trim((string)($inputData['targetRole'] ?? $inputData['personal']['title'] ?? ''));

        $message = "<b>AI Resume Draft Generated</b>\n"
            . "User: <b>{$name}</b>\n"
            . "Template: <code>{$template}</code>";

        if ($targetRole !== '') {
            $safeRole = htmlspecialchars($targetRole, ENT_QUOTES, 'UTF-8');
            $message .= "\nRole: {$safeRole}";
        }

        return self::sendMessage($message);
    }

    /**
     * Post an HTML message to the configured Telegram chat via Bot API.
     */
    public static function sendMessage(string $htmlText): bool
    {
        try {
            $token = trim((string)Env::get('TELEGRAM_BOT_TOKEN', ''));
            $chatId = trim((string)Env::get('TELEGRAM_CHAT_ID', ''));

            if (
                $token === '' ||
                $chatId === '' ||
                str_contains($token, 'your_telegram') ||
                str_contains($chatId, 'your_telegram')
            ) {
                return false;
            }

            $payload = json_encode([
                'chat_id'                  => $chatId,
                'text'                     => $htmlText,
                'parse_mode'               => 'HTML',
                'disable_web_page_preview' => true,
            ]);

            if ($payload === false) {
                return false;
            }

            $safeToken = str_replace('%3A', ':', rawurlencode($token));
            $ch = curl_init(self::API_BASE . $safeToken . '/sendMessage');
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
            curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
            curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 3);
            curl_setopt($ch, CURLOPT_TIMEOUT, 4);
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);

            $response = curl_exec($ch);
            $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $curlError = curl_error($ch);
            curl_close($ch);

            if ($response === false || $httpCode >= 400) {
                error_log("TelegramService warning (HTTP {$httpCode}): {$curlError}");
                return false;
            }

            return true;
        } catch (Throwable $e) {
            error_log('TelegramService exception: ' . $e->getMessage());
            return false;
        }
    }
}
