for d in buero lager azubis; do
  [ -d /firma/$d ] || { echo "Der Ordner /firma/$d fehlt.|Папки /firma/$d немає.|/firma/$d klasörü yok."; exit 1; }
  [ "$(stat -c %U:%G /firma/$d)" = "root:$d" ] || { echo "/firma/$d gehört $(stat -c %U:%G /firma/$d) – verlangt ist root:$d.|/firma/$d належить $(stat -c %U:%G /firma/$d) – потрібно root:$d.|/firma/$d sahibi $(stat -c %U:%G /firma/$d) – istenen root:$d."; exit 1; }
done
rm -f /firma/*/.labtest
t() { runuser -u "$1" -- bash -c "$2" >/dev/null 2>&1; }
t anna 'touch /firma/buero/.labtest' || { echo "Test: anna kann im Büro keine Datei anlegen.|Тест: anna не може створити файл в офісі.|Test: anna ofiste dosya oluşturamıyor."; exit 1; }
t ben 'touch /firma/lager/.labtest' || { echo "Test: ben kann im Lager keine Datei anlegen.|Тест: ben не може створити файл на складі.|Test: ben depoda dosya oluşturamıyor."; exit 1; }
t tom 'ls /firma/azubis' || { echo "Test: tom kann den Azubi-Ordner nicht lesen.|Тест: tom не може читати папку учнів.|Test: tom stajyer klasörünü okuyamıyor."; exit 1; }
t tom 'touch /firma/azubis/.labtest' && { rm -f /firma/azubis/.labtest; echo "Test: tom kann im Azubi-Ordner schreiben – er soll nur lesen.|Тест: tom може писати в папці учнів – а має лише читати.|Test: tom stajyer klasöründe yazabiliyor – sadece okumalı."; exit 1; }
for p in anna:lager anna:azubis ben:buero ben:azubis tom:buero tom:lager; do u=${p%%:*}; d=${p#*:}
  t $u "ls /firma/$d" && { rm -f /firma/*/.labtest; echo "Test: $u kann in /firma/$d hineinschauen – fremde Ordner müssen zu sein.|Тест: $u може зазирнути в /firma/$d – чужі папки мають бути закриті.|Test: $u /firma/$d içine bakabiliyor – yabancı klasörler kapalı olmalı."; exit 1; }
done
rm -f /firma/*/.labtest
echo "Alle Tests bestanden: Jeder kommt in seinen Ordner – und nur dort hinein.|Усі тести пройдено: кожен потрапляє у свою папку – і тільки туди.|Tüm testler geçti: Herkes kendi klasörüne giriyor – ve sadece oraya."; exit 0
