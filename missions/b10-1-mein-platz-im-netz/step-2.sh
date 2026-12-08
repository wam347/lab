a=$(echo "$LAB_ANSWER" | tr -d ' ')
[ "$a" = 255.255.255.0 ] && { echo "Genau: 24 Einsen = 255.255.255.0. Im Netz sind 254 Geräte möglich.|Саме так: 24 одиниці = 255.255.255.0. У мережі можливі 254 пристрої.|Aynen: 24 tane 1 = 255.255.255.0. Ağda 254 cihaz olabilir."; exit 0; }
echo "/24 heißt: 24 Bit für das Netz, also drei volle Blöcke zu je 8 Bit.|/24 означає: 24 біти на мережу, тобто три повні блоки по 8 біт.|/24: ağ için 24 bit, yani 8 bitlik üç tam blok."; exit 1
