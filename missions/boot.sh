# Läuft als root nach JEDEM Start eines Schüler-Containers (auch nach dem Aufwachen aus dem Leerlauf).
# Baut das simulierte Netz von Marios Pizza auf – nach außen bleibt der Container ohne Netz.

# Netzwerkkarte eth0: eigene IP und Standard-Gateway
# (Dummy-Gerät; fehlt das Kernelmodul, tut es eine leere Bridge – die gibt es auf jedem Docker-Host)
if ! ip link show eth0 >/dev/null 2>&1; then
  { ip link add eth0 type dummy 2>/dev/null || ip link add eth0 type bridge 2>/dev/null; } \
    && ip link set eth0 up \
    && ip addr add 192.168.10.20/24 dev eth0 \
    && ip route add default via 192.168.10.1 dev eth0
fi

# eigener kleiner DNS-Server für die Zone marios.pizza
printf 'nameserver 127.0.0.53\nsearch marios.pizza\n' > /etc/resolv.conf
if ! pgrep -x dnsmasq >/dev/null; then
  dnsmasq --conf-file=/dev/null --no-resolv --no-hosts --bind-interfaces --listen-address=127.0.0.53 \
    --local=/marios.pizza/ \
    --address=/shop.marios.pizza/192.168.10.80 \
    --address=/kasse.marios.pizza/192.168.10.30 \
    --address=/mail.marios.pizza/192.168.10.25 \
    --address=/drucker.marios.pizza/192.168.10.40 \
    --mx-host=marios.pizza,mail.marios.pizza,10 \
    --txt-record=marios.pizza,"Beste Pizza der Stadt" >/dev/null 2>&1
fi

# Webserver wie ein Dienst: startet von selbst, wenn seine Konfiguration in Ordnung ist
if ! pgrep -x nginx >/dev/null && nginx -t >/dev/null 2>&1; then nginx; fi
true
