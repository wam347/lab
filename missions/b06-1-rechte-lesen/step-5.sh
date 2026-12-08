m=$(stat -c %a /home/azubi/buero/kasse.sh)
if [ "$m" = 750 ]; then echo "Perfekt: rwxr-x--- – Andere haben jetzt keinen Zugriff mehr.|Чудово: rwxr-x--- – інші тепер не мають доступу.|Mükemmel: rwxr-x--- – diğerlerinin artık erişimi yok."; exit 0; fi
echo "Jetzt: $m. Ziel: 750 – nur den Anderen r und x wegnehmen.|Зараз: $m. Мета: 750 – забрати в інших лише r і x.|Şu an: $m. Hedef: 750 – sadece diğerlerinden r ve x kaldır."; exit 1
