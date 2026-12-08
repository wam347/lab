if curl -s -m 3 http://127.0.0.1/ | grep -q "Marios Pizza"; then
  echo "Die Bestellseite läuft wieder! Mario spendiert eine Pizza.|Сайт замовлень знову працює! Маріо пригощає піцою.|Sipariş sitesi yeniden çalışıyor! Mario bir pizza ısmarlıyor."; exit 0
fi
if ! nginx -t >/dev/null 2>&1; then
  echo "Die nginx-Konfiguration hat noch einen Fehler.|У налаштуваннях nginx ще є помилка.|nginx ayarlarında hâlâ bir hata var."; exit 1
fi
if ! pgrep -x nginx >/dev/null; then
  echo "Konfiguration ist ok – aber nginx läuft noch nicht.|Налаштування в порядку, але nginx ще не запущений.|Ayarlar tamam – ama nginx henüz çalışmıyor."; exit 1
fi
echo "nginx läuft, liefert aber nicht Marios Seite aus.|nginx працює, але не показує сторінку Маріо.|nginx çalışıyor ama Mario'nun sayfasını göstermiyor."; exit 1
