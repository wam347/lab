set -e
mkdir -p /var/www/baeckerei
cat > /var/www/baeckerei/index.html <<'HTML'
<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>Bäckerei Sonnenschein</title></head>
<body><h1>Bäckerei Sonnenschein</h1><p>Frische Brezen jeden Morgen ab 6 Uhr!</p></body></html>
HTML
rm -f /etc/nginx/sites-enabled/default
cat > /etc/nginx/sites-enabled/baeckerei <<'CONF'
server {
    liste 80;
    server_name localhost;
    root /var/www/baeckerei;
    index index.html;
}
CONF
nginx -s stop >/dev/null 2>&1 || true
