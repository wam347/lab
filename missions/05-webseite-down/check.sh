if curl -s -m 3 http://127.0.0.1/ | grep -q "Sonnenschein"; then
  echo "Die Webseite läuft wieder! Die Bäckerei ist begeistert.|Вебсайт знову працює! Пекарня в захваті.|Web sitesi yeniden çalışıyor! Fırın çok mutlu."; exit 0
fi
if ! nginx -t >/dev/null 2>&1; then
  echo "Die nginx-Konfiguration hat noch einen Fehler.|У налаштуваннях nginx ще є помилка.|nginx ayarlarında hâlâ bir hata var."; exit 1
fi
if ! pgrep -x nginx >/dev/null; then
  echo "Konfiguration ist ok – aber nginx läuft noch nicht.|Налаштування в порядку, але nginx ще не запущений.|Ayarlar tamam – ama nginx henüz çalışmıyor."; exit 1
fi
echo "nginx läuft, liefert aber nicht die Bäckerei-Seite aus.|nginx працює, але не показує сторінку пекарні.|nginx çalışıyor ama fırının sayfasını göstermiyor."; exit 1
