id chef >/dev/null 2>&1 || { echo "Den Benutzer chef gibt es noch nicht.|Користувача chef ще немає.|chef kullanıcısı henüz yok."; exit 1; }
rm -f /firma/*/.labtest
t() { runuser -u chef -- bash -c "$1" >/dev/null 2>&1; }
for d in buero lager azubis; do t "ls /firma/$d" || { echo "Test: chef kann /firma/$d nicht lesen.|Тест: chef не може читати /firma/$d.|Test: chef /firma/$d okuyamıyor."; exit 1; }; done
t 'touch /firma/buero/.labtest' || { echo "Test: chef kann im Büro nicht schreiben.|Тест: chef не може писати в офісі.|Test: chef ofiste yazamıyor."; exit 1; }
for d in lager azubis; do t "touch /firma/$d/.labtest" && { rm -f /firma/*/.labtest; echo "Test: chef kann in /firma/$d schreiben – er soll dort nur lesen.|Тест: chef може писати в /firma/$d – а має лише читати.|Test: chef /firma/$d içinde yazabiliyor – sadece okumalı."; exit 1; }; done
rm -f /firma/*/.labtest
[ -d /firma/lager ] && runuser -u ben -- ls /firma/buero >/dev/null 2>&1 && { echo "Durch die Änderung für chef kommt ben jetzt ins Büro – das darf nicht sein.|Через зміну для chef ben тепер потрапляє в офіс – так не можна.|chef için yapılan değişiklik yüzünden ben artık ofise girebiliyor – bu olmamalı."; exit 1; }
echo "Challenge geschafft! Der Chef sieht alles, schreibt aber nur im Büro.|Челендж виконано! Шеф бачить усе, але пише лише в офісі.|Görev tamam! Şef her şeyi görüyor ama sadece ofiste yazıyor."; exit 0
