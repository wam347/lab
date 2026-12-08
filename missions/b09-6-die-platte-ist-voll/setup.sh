mkdir -p /var/log/pizza
yes "$(date +%F) 03:00:00 DEBUG Ofen-Temperatur 412 Grad – Sensor 7 meldet wieder dasselbe" | head -c 20M > /var/log/pizza/debug.log
chmod 640 /var/log/pizza/debug.log
