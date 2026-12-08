pgrep -u azubi -f drucker.sh >/dev/null && { echo "Der Drucker läuft. Jetzt versuch ihn zu beenden.|Принтер працює. Тепер спробуй його завершити.|Yazıcı çalışıyor. Şimdi kapatmayı dene."; exit 0; }
echo "Ich finde keinen laufenden drucker.sh.|Не знаходжу запущеного drucker.sh.|Çalışan drucker.sh bulamıyorum."; exit 1
