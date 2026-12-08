f=/home/azubi/code.txt
if [ ! -f "$f" ]; then
  echo "Die Datei /home/azubi/code.txt gibt es noch nicht.|Файлу /home/azubi/code.txt ще немає.|/home/azubi/code.txt dosyası henüz yok."; exit 1
fi
if grep -q "PIZZA-0000" "$f"; then
  echo "Das ist der alte, ungültige Code. Such weiter!|Це старий, недійсний код. Шукай далі!|Bu eski, geçersiz kod. Aramaya devam et!"; exit 1
fi
if ! grep -qF "$LAB_SECRET" "$f"; then
  echo "In code.txt steht noch nicht der richtige Code.|У code.txt ще немає правильного коду.|code.txt içinde henüz doğru kod yok."; exit 1
fi
echo "Tresor offen! Die Soße ist gerettet.|Сейф відкрито! Соус врятовано.|Kasa açıldı! Sos kurtarıldı."
