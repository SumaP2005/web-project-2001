FROM php:8.4-apache

RUN apt-get update && apt-get install -y --no-install-recommends unzip ca-certificates \
  && docker-php-ext-install pdo_mysql \
  && a2enmod rewrite \
  && sed -i 's/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf \
  && mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
  && echo "date.timezone=Europe/Sarajevo" > "$PHP_INI_DIR/conf.d/app.ini" \
  && echo "expose_php=Off" >> "$PHP_INI_DIR/conf.d/app.ini"

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY frontend/ frontend/
COPY backend/ backend/
COPY docker/index.html index.html

RUN cd backend && composer install --no-dev --no-interaction --optimize-autoloader \
  && cp config/config.example.php config/config.php \
  && mkdir -p logs && chown -R www-data:www-data logs

CMD sed -i "s/^Listen .*/Listen ${PORT:-80}/" /etc/apache2/ports.conf \
  && sed -i "s/<VirtualHost \*:.*>/<VirtualHost *:${PORT:-80}>/" /etc/apache2/sites-available/000-default.conf \
  && exec apache2-foreground
