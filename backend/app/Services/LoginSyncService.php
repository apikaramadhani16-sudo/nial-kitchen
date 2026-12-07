<?php

namespace App\Services;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;

class LoginSyncService
{
    /**
     * Path to data_synced.json in the database folder.
     */
    public static function getFilePath(): string
    {
        return database_path('data_synced.json');
    }

    /**
     * Record a user login and synchronize to data_synced.json without sensitive password data.
     */
    public static function recordLogin(User $user, ?Request $request = null): void
    {
        $filePath = self::getFilePath();
        $data = self::readJsonData();

        $now = Carbon::now('Asia/Jakarta')->toIso8601String();

        // Ensure users list exists
        if (!isset($data['users']) || !is_array($data['users'])) {
            $data['users'] = [];
        }

        // Ensure login history exists
        if (!isset($data['login_history']) || !is_array($data['login_history'])) {
            $data['login_history'] = [];
        }

        // Find existing user index or add new
        $userFound = false;
        foreach ($data['users'] as &$existingUser) {
            if ($existingUser['id'] === $user->id) {
                $existingUser['name'] = $user->name;
                $existingUser['email'] = $user->email;
                $existingUser['phone'] = $user->phone;
                $existingUser['role'] = $user->role;
                $existingUser['last_login_at'] = $now;
                $existingUser['login_count'] = ($existingUser['login_count'] ?? 0) + 1;
                $userFound = true;
                break;
            }
        }
        unset($existingUser);

        if (!$userFound) {
            $data['users'][] = [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $user->role,
                'registered_at' => $user->created_at ? $user->created_at->toIso8601String() : $now,
                'last_login_at' => $now,
                'login_count' => 1,
            ];
        }

        // Record this login event in history (without password)
        $loginEntry = [
            'user_id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'login_time' => $now,
            'ip_address' => $request ? $request->ip() : '127.0.0.1',
            'user_agent' => $request ? $request->userAgent() : 'Browser/Web',
            'status' => 'success',
        ];

        // Prepend so the newest login appears at the top
        array_unshift($data['login_history'], $loginEntry);

        // Keep last 200 entries to prevent infinite growth
        if (count($data['login_history']) > 200) {
            $data['login_history'] = array_slice($data['login_history'], 0, 200);
        }

        // Update metadata
        $data['metadata'] = [
            'file_name' => 'data_synced.json',
            'purpose' => 'Daftar pengguna terdaftar dan log aktivitas login (keamanan terjamin: tanpa password/token)',
            'last_synced_at' => $now,
            'total_users' => count($data['users']),
            'total_logins_recorded' => count($data['login_history']),
        ];

        self::writeJsonData($data);
    }

    /**
     * Initial synchronization of all current users from database to data_synced.json.
     */
    public static function syncAllExistingUsers(): void
    {
        $data = self::readJsonData();
        $now = Carbon::now('Asia/Jakarta')->toIso8601String();

        $users = User::all();
        $usersList = [];

        foreach ($users as $user) {
            $usersList[] = [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $user->role,
                'registered_at' => $user->created_at ? $user->created_at->toIso8601String() : null,
                'last_login_at' => $user->updated_at ? $user->updated_at->toIso8601String() : $now,
                'login_count' => 1,
            ];
        }

        $data['metadata'] = [
            'file_name' => 'data_synced.json',
            'purpose' => 'Daftar pengguna terdaftar dan log aktivitas login (keamanan terjamin: tanpa password/token)',
            'last_synced_at' => $now,
            'total_users' => count($usersList),
            'total_logins_recorded' => count($data['login_history'] ?? []),
        ];

        $data['users'] = $usersList;

        if (!isset($data['login_history'])) {
            $data['login_history'] = [];
        }

        self::writeJsonData($data);
    }

    /**
     * Safely read JSON from disk.
     */
    private static function readJsonData(): array
    {
        $filePath = self::getFilePath();
        if (file_exists($filePath)) {
            $json = file_get_contents($filePath);
            $decoded = json_decode($json, true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }

        return [
            'metadata' => [],
            'users' => [],
            'login_history' => [],
        ];
    }

    /**
     * Safely write JSON to disk with pretty printing.
     */
    private static function writeJsonData(array $data): void
    {
        $filePath = self::getFilePath();
        $dir = dirname($filePath);
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        file_put_contents(
            $filePath,
            json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)
        );
    }
}
