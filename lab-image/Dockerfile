# Image für die Team-Server (ein Container pro Team)
FROM debian:bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive LANG=C.UTF-8 LC_ALL=C.UTF-8

# Das schlanke Debian-Image lässt Handbuchseiten weg – für Block 3 (Hilfe finden) brauchen wir sie:
# Ausschluss in dpkg aufheben, man installieren und Grundpakete neu installieren, damit ihre man-Seiten da sind.
RUN sed -i '/path-exclude.*\/usr\/share\/man/d' /etc/dpkg/dpkg.cfg.d/* \
 && apt-get update \
 && apt-get install -y --no-install-recommends \
      nginx curl sudo nano less procps iproute2 iputils-ping bind9-dnsutils dnsmasq-base acl htop file tree bash-completion ca-certificates man-db manpages \
 && apt-get install -y --no-install-recommends --reinstall coreutils findutils grep sed tar gzip passwd \
 && (mandb -q || true) \
 && rm -rf /var/lib/apt/lists/* \
 && rm -f /etc/nginx/sites-enabled/default

# Schülerkonto "azubi" mit sudo-Rechten (nur innerhalb des eigenen Containers)
RUN useradd -m -s /bin/bash azubi \
 && echo 'azubi ALL=(ALL) NOPASSWD:ALL' > /etc/sudoers.d/azubi \
 && chmod 440 /etc/sudoers.d/azubi \
 && touch /home/azubi/.sudo_as_admin_successful

COPY hilfe /usr/local/bin/hilfe
COPY lab-profile.sh /etc/profile.d/lab.sh
COPY motd /etc/lab-motd
RUN chmod 755 /usr/local/bin/hilfe

CMD ["sleep", "infinity"]
