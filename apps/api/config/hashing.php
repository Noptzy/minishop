<?php

return [
    'driver' => 'argon2id',
    'bcrypt' => [
        'rounds' => (int) env('BCRYPT_ROUNDS', 12),
        'verify' => true,
        'limit' => null,
    ],
    'argon' => [
        'memory' => 19456,
        'time' => 2,
        'threads' => 1,
        'verify' => true,
    ],
    'rehash_on_login' => true,
];
