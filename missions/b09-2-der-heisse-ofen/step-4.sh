pgrep -u azubi -f 'ofen.sh' >/dev/null && { echo "Der Ofen läuft noch. kill PID – die PID findest du mit ps aux.|Піч ще працює. kill PID – PID знайдеш через ps aux.|Fırın hâlâ çalışıyor. kill PID – PID için ps aux."; exit 1; }
echo "Ofen aus! Der Server atmet wieder durch.|Піч вимкнено! Сервер знову дихає вільно.|Fırın kapandı! Sunucu yeniden rahatladı."; exit 0
