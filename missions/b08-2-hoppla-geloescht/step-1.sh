w=/home/azubi/wiederhergestellt
[ -d $w ] || { echo "Der Ordner ~/wiederhergestellt fehlt noch.|Папки ~/wiederhergestellt ще немає.|~/wiederhergestellt klasörü hâlâ eksik."; exit 1; }
grep -q Geheimso $w/kueche/geheimsosse.txt 2>/dev/null || { echo "In ~/wiederhergestellt/kueche/ liegt noch keine geheimsosse.txt. Hast du -C benutzt?|У ~/wiederhergestellt/kueche/ ще немає geheimsosse.txt. Ти використав -C?|~/wiederhergestellt/kueche/ içinde henüz geheimsosse.txt yok. -C kullandın mı?"; exit 1; }
echo "Die Sicherung ist ausgepackt – ohne die aktuellen Dateien zu überschreiben.|Копію розпаковано – без перезапису поточних файлів.|Yedek açıldı – mevcut dosyaların üzerine yazmadan."; exit 0
