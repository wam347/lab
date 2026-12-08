f=/home/azubi/neuer_mitarbeiter.sh
[ -f $f ] || { echo "Es gibt noch keine Datei neuer_mitarbeiter.sh in deinem Home-Ordner.|У твоїй домашній папці ще немає файлу neuer_mitarbeiter.sh.|Ev klasöründe henüz neuer_mitarbeiter.sh dosyası yok."; exit 1; }
[ -x $f ] || { echo "Das Skript ist noch nicht ausführbar.|Скрипт ще не виконуваний.|Betik henüz çalıştırılabilir değil."; exit 1; }
n=$(( RANDOM % 900 + 100 )); u=pruef$n; g=team$n; u2=neu$n; g2=extra$n
aufr() { userdel -r $u >/dev/null 2>&1; userdel -r $u2 >/dev/null 2>&1; groupdel $g >/dev/null 2>&1; groupdel $g2 >/dev/null 2>&1; rm -rf /$u /$u2; }
fail() { aufr; echo "$1"; exit 1; }
aufr
cd /home/azubi
timeout 10 ./neuer_mitarbeiter.sh $u $g </dev/null >/dev/null 2>&1
rc=$?
[ $rc = 0 ] || fail "Test ./neuer_mitarbeiter.sh $u $g endete mit Fehler ($rc).|Тест ./neuer_mitarbeiter.sh $u $g завершився з помилкою ($rc).|./neuer_mitarbeiter.sh $u $g testi hatayla bitti ($rc)."
getent group $g >/dev/null || fail "Die Gruppe $g wurde nicht angelegt. Nutzt du \$2?|Групу $g не створено. Ти використовуєш \$2?|$g grubu oluşturulmadı. \$2 kullanıyor musun?"
id $u >/dev/null 2>&1 || fail "Der Benutzer $u wurde nicht angelegt. Nutzt du \$1?|Користувача $u не створено. Ти використовуєш \$1?|$u kullanıcısı oluşturulmadı. \$1 kullanıyor musun?"
e=$(getent passwd $u)
[ "$(echo "$e" | cut -d: -f7)" = /bin/bash ] || fail "Der neue Benutzer hat nicht die Shell /bin/bash.|Новий користувач не має оболонки /bin/bash.|Yeni kullanıcının kabuğu /bin/bash değil."
[ -d "$(echo "$e" | cut -d: -f6)" ] || fail "Der neue Benutzer hat keinen Home-Ordner.|Новий користувач не має домашньої папки.|Yeni kullanıcının ev klasörü yok."
[ "$(id -gn $u)" = $g ] || fail "Die Hauptgruppe des neuen Benutzers ist nicht die neue Gruppe (-g).|Основна група нового користувача – не нова група (-g).|Yeni kullanıcının ana grubu yeni grup değil (-g)."
h=$(getent shadow $u | cut -d: -f2)
case "$h" in ''|'!'*|'*'*) fail "Der neue Benutzer hat kein Passwort.|Новий користувач не має пароля.|Yeni kullanıcının şifresi yok.";; esac
perl -e 'exit(crypt($ARGV[0],$ARGV[1]) eq $ARGV[1] ? 0 : 1)' 'Pizza2026!' "$h" 2>/dev/null || fail "Das Startpasswort ist nicht Pizza2026!|Початковий пароль – не Pizza2026!|Başlangıç şifresi Pizza2026! değil."
[ -d /$u ] || fail "Der Ordner /$u fehlt.|Папки /$u немає.|/$u klasörü yok."
[ "$(stat -c %U:%G /$u)" = "$u:$g" ] || fail "/$u gehört $(stat -c %U:%G /$u) statt $u:$g.|/$u належить $(stat -c %U:%G /$u) замість $u:$g.|/$u sahibi $u:$g yerine $(stat -c %U:%G /$u)."
[ "$(stat -c %a /$u)" = 1770 ] || fail "/$u hat die Rechte $(stat -c %a /$u) statt 1770.|/$u має права $(stat -c %a /$u) замість 1770.|/$u izinleri 1770 yerine $(stat -c %a /$u)."
out=$(timeout 10 ./neuer_mitarbeiter.sh $u2 $g </dev/null 2>&1); rc=$?
[ $rc != 0 ] || fail "Die Gruppe $g gab es schon – das Skript hätte mit exit 1 abbrechen müssen.|Група $g вже існувала – скрипт мав завершитися з exit 1.|$g grubu zaten vardı – betik exit 1 ile durmalıydı."
[ -n "$out" ] || fail "Bei doppelter Gruppe fehlt eine Fehlermeldung.|При дубльованій групі немає повідомлення про помилку.|Tekrarlanan grupta hata mesajı yok."
id $u2 >/dev/null 2>&1 && fail "Bei doppelter Gruppe wurde trotzdem ein Benutzer angelegt.|При дубльованій групі все одно створено користувача.|Tekrarlanan grupta yine de kullanıcı oluşturuldu."
out=$(timeout 10 ./neuer_mitarbeiter.sh $u $g2 </dev/null 2>&1); rc=$?
[ $rc != 0 ] || fail "Den Benutzer $u gab es schon – das Skript hätte mit exit 1 abbrechen müssen.|Користувач $u вже існував – скрипт мав завершитися з exit 1.|$u kullanıcısı zaten vardı – betik exit 1 ile durmalıydı."
[ -n "$out" ] || fail "Bei doppeltem Benutzer fehlt eine Fehlermeldung.|При дубльованому користувачі немає повідомлення про помилку.|Tekrarlanan kullanıcıda hata mesajı yok."
extra=""
getent group $g2 >/dev/null && extra=" Tipp: Prüfe beide Namen, bevor du etwas anlegst."
aufr
echo "Challenge geschafft! Dein Skript legt Mitarbeiter an und erkennt doppelte Namen.$extra|Челендж виконано! Твій скрипт створює працівників і розпізнає дублікати.|Görev tamam! Betiğin çalışan oluşturuyor ve tekrarlanan isimleri tanıyor."
