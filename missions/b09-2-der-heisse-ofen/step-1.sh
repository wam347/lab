pgrep -u azubi -f 'ofen.sh' >/dev/null && { echo "Der Ofen läuft – und du kannst trotzdem weitertippen.|Піч працює – а ти все одно можеш далі вводити команди.|Fırın çalışıyor – yine de yazmaya devam edebilirsin."; exit 0; }
echo "Ich finde keinen laufenden ofen.sh. Hast du das & am Ende?|Не знаходжу запущеного ofen.sh. Чи є & у кінці?|Çalışan ofen.sh bulamıyorum. Sonda & var mı?"; exit 1
