for g in buero lager azubis; do getent group $g >/dev/null || { echo "Die Gruppe $g fehlt.|Групи $g немає.|$g grubu yok."; exit 1; }; done
for p in anna:buero ben:lager tom:azubis; do u=${p%%:*}; g=${p#*:}
  id $u >/dev/null 2>&1 || { echo "Der Benutzer $u fehlt.|Користувача $u немає.|$u kullanıcısı yok."; exit 1; }
  id -nG $u | tr ' ' '\n' | grep -qx $g || { echo "$u ist nicht in der Gruppe $g.|$u не в групі $g.|$u, $g grubunda değil."; exit 1; }
  [ -d "$(getent passwd $u | cut -d: -f6)" ] || { echo "$u hat keinen Home-Ordner (-m).|$u не має домашньої папки (-m).|$u kullanıcısının ev klasörü yok (-m)."; exit 1; }
done
echo "Gruppen und Benutzer stehen. Jetzt die Ordner!|Групи й користувачі готові. Тепер папки!|Gruplar ve kullanıcılar hazır. Şimdi klasörler!"; exit 0
