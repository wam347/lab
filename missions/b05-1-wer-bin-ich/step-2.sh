want=$(getent passwd azubi | cut -d: -f7)
a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
if [ "$a" = "$want" ]; then echo "Genau – /bin/bash ist die Shell, in der du gerade tippst.|Саме так – /bin/bash це оболонка, в якій ти зараз пишеш.|Aynen – /bin/bash şu anda yazdığın kabuk."; exit 0; fi
echo "Nimm das letzte Feld nach dem letzten Doppelpunkt.|Візьми останнє поле після останньої двокрапки.|Son iki noktadan sonraki son alanı al."; exit 1
