getent group kueche >/dev/null || groupadd kueche
getent group lieferung >/dev/null || groupadd lieferung
id tobi >/dev/null 2>&1 || useradd -m -s /bin/bash -c 'Tobi Huber' -G lieferung tobi
echo 'Tour Montag' > /home/tobi/touren.txt; chown tobi:tobi /home/tobi/touren.txt
