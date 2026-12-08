if id tobi >/dev/null 2>&1; then
  echo "Das Konto tobi gibt es noch.|Обліковий запис tobi ще існує.|tobi hesabı hâlâ var."; exit 1
fi
if [ -d /home/tobi ]; then
  echo "tobi ist gelöscht, aber /home/tobi liegt noch da (Tipp: -r).|tobi видалено, але /home/tobi ще є (порада: -r).|tobi silindi ama /home/tobi hâlâ duruyor (ipucu: -r)."; exit 1
fi
if ! id elif >/dev/null 2>&1; then
  echo "tobi ist weg. Jetzt fehlt noch der Benutzer elif.|tobi видалено. Тепер бракує користувача elif.|tobi gitti. Şimdi elif kullanıcısı eksik."; exit 1
fi
e=$(getent passwd elif)
[ -d "$(echo "$e" | cut -d: -f6)" ] || { echo "elif hat keinen Home-Ordner (Tipp: -m).|elif не має домашньої папки (порада: -m).|elif'in ev klasörü yok (ipucu: -m)."; exit 1; }
[ "$(echo "$e" | cut -d: -f7)" = /bin/bash ] || { echo "elif hat nicht die Shell /bin/bash (Tipp: -s oder usermod -s).|elif не має оболонки /bin/bash (порада: -s або usermod -s).|elif'in kabuğu /bin/bash değil (ipucu: -s veya usermod -s)."; exit 1; }
echo "$e" | cut -d: -f5 | grep -qi "elif kaya" || { echo "Der Kommentar Elif Kaya fehlt (Tipp: -c oder usermod -c).|Бракує коментаря Elif Kaya (порада: -c або usermod -c).|Elif Kaya yorumu eksik (ipucu: -c veya usermod -c)."; exit 1; }
g=$(id -nG elif | tr ' ' '\n')
echo "$g" | grep -qx kueche && echo "$g" | grep -qx lieferung || { echo "elif ist noch nicht in beiden Gruppen kueche und lieferung.|elif ще не в обох групах kueche і lieferung.|elif henüz kueche ve lieferung gruplarının ikisinde de değil."; exit 1; }
pw=$(getent shadow elif | cut -d: -f2)
case "$pw" in ''|'!'*|'*'*) echo "Elif hat noch kein Passwort (sudo passwd elif).|Еліф ще не має пароля (sudo passwd elif).|Elif'in henüz şifresi yok (sudo passwd elif)."; exit 1;; esac
echo "Personalwechsel erledigt! Elif kann morgen loslegen.|Зміну персоналу виконано! Еліф може завтра починати.|Personel değişikliği tamam! Elif yarın başlayabilir."
