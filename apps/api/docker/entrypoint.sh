#!/bin/sh
set -eu

app_key_file=/var/lib/minishop/app.key

if [ -z "${APP_KEY:-}" ]; then
    if [ ! -s "$app_key_file" ]; then
        php -r 'echo "base64:" . base64_encode(random_bytes(32));' > "$app_key_file"
    fi
    APP_KEY="$(cat "$app_key_file")"
    export APP_KEY
fi

php artisan migrate --force
php artisan db:seed --force
php artisan config:cache
php artisan route:cache
php artisan event:cache

exec docker-php-entrypoint "$@"
