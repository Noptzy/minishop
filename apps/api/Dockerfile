FROM dunglas/frankenphp:1.14-php8.4 AS base
RUN install-php-extensions pdo_pgsql zip
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /app

FROM base AS vendor
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction

FROM base AS runtime
ARG APP_USER=minishop
RUN useradd --system --create-home ${APP_USER} \
    && setcap -r /usr/local/bin/frankenphp \
    && mkdir -p /var/lib/minishop \
    && chown -R ${APP_USER}:${APP_USER} /config/caddy /data/caddy /var/lib/minishop
COPY --from=vendor /app/vendor ./vendor
COPY . .
COPY --chmod=0755 docker/entrypoint.sh /usr/local/bin/minishop-entrypoint
RUN composer dump-autoload --no-dev --optimize --classmap-authoritative --no-interaction \
    && mkdir -p storage/framework/cache/data storage/framework/views storage/logs bootstrap/cache public/images/uploads \
    && chown -R ${APP_USER}:${APP_USER} storage bootstrap/cache public/images/uploads \
    && printf 'upload_max_filesize=6M\npost_max_size=7M\n' > "$PHP_INI_DIR/conf.d/zz-uploads.ini"
ENV SERVER_NAME=:8000
USER ${APP_USER}
ENTRYPOINT ["minishop-entrypoint"]
CMD ["--config", "/etc/frankenphp/Caddyfile", "--adapter", "caddyfile"]
HEALTHCHECK --interval=10s --timeout=3s --start-period=60s --retries=5 CMD curl -fsS http://127.0.0.1:8000/ready || exit 1
