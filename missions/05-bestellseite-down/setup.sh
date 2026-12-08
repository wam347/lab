set -e
mkdir -p /var/www/marios-pizza
cat > /var/www/marios-pizza/index.html <<'HTML'
<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>Marios Pizza – Online bestellen</title></head>
<body><h1>Marios Pizza</h1><p>Jetzt online bestellen – heiß geliefert in 30 Minuten!</p></body></html>
HTML
rm -f /etc/nginx/sites-enabled/default
cat > /etc/nginx/sites-enabled/marios-pizza <<'CONF'
server {
    liste 80;
    server_name localhost;
    root /var/www/marios-pizza;
    index index.html;
}
CONF
nginx -s stop >/dev/null 2>&1 || true
