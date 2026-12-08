check_dept() {
  d=$1; lead=$2; mem=$3
  getent group $d >/dev/null || { echo "Die Gruppe $d fehlt.|Бракує групи $d.|$d grubu eksik."; exit 1; }
  for u in $lead $mem; do
    id $u >/dev/null 2>&1 || { echo "Der Benutzer $u fehlt.|Бракує користувача $u.|$u kullanıcısı eksik."; exit 1; }
    [ "$(id -gn $u)" = "$d" ] || { echo "Die Hauptgruppe von $u muss $d sein (Tipp: -g).|Основна група $u має бути $d (порада: -g).|$u kullanıcısının ana grubu $d olmalı (ipucu: -g)."; exit 1; }
    [ "$(getent passwd $u | cut -d: -f7)" = /bin/bash ] || { echo "$u braucht die Shell /bin/bash.|$u потрібна оболонка /bin/bash.|$u için /bin/bash kabuğu gerekli."; exit 1; }
    [ -d "$(getent passwd $u | cut -d: -f6)" ] || { echo "$u hat keinen Home-Ordner (Tipp: -m).|$u не має домашньої папки (порада: -m).|$u'nun ev klasörü yok (ipucu: -m)."; exit 1; }
  done
  p=/pizza/$d
  [ -d $p ] || { echo "Der Ordner $p fehlt.|Бракує папки $p.|$p klasörü eksik."; exit 1; }
  [ "$(stat -c %U:%G $p)" = "$lead:$d" ] || { echo "$p muss $lead:$d gehören (jetzt $(stat -c %U:%G $p)).|$p має належати $lead:$d (зараз $(stat -c %U:%G $p)).|$p, $lead:$d kullanıcısına ait olmalı (şu an $(stat -c %U:%G $p))."; exit 1; }
  m=$(stat -c %a $p)
  [ "$m" = 1770 ] || { echo "Rechte von $p: jetzt $m, gesucht: alles für Besitzer und Gruppe, nichts für Andere, plus Sticky Bit.|Права $p: зараз $m, потрібно: все для власника й групи, нічого для інших, плюс sticky bit.|$p izinleri: şu an $m, istenen: sahip ve grup için her şey, diğerleri için hiçbir şey, artı sticky bit."; exit 1; }
  f=$p/info.txt
  [ -f $f ] || { echo "In $p fehlt info.txt.|У $p бракує info.txt.|$p içinde info.txt eksik."; exit 1; }
  grep -q "Vertraulich: nur f.*r die Abteilung" $f || { echo "Der Text in $f stimmt noch nicht.|Текст у $f ще неправильний.|$f içindeki metin henüz doğru değil."; exit 1; }
  [ "$(stat -c %U:%G $f)" = "$lead:$d" ] || { echo "$f muss $lead:$d gehören.|$f має належати $lead:$d.|$f, $lead:$d kullanıcısına ait olmalı."; exit 1; }
  [ "$(stat -c %a $f)" = 640 ] || { echo "Rechte von $f: jetzt $(stat -c %a $f). Gruppe nur lesen, Andere nichts.|Права $f: зараз $(stat -c %a $f). Група лише читає, інші нічого.|$f izinleri: şu an $(stat -c %a $f). Grup sadece okur, diğerleri hiçbir şey."; exit 1; }
}
check_dept einkauf lena paul
check_dept marketing aylin olek
echo "Challenge geschafft! Beide Abteilungen sind eingerichtet und geschützt.|Челендж виконано! Обидва відділи налаштовані й захищені.|Görev tamam! İki departman da kuruldu ve korunuyor."
