t=/home/azubi/sicherung/rezepte.tar.gz
[ -d /home/azubi/sicherung ] || { echo "Der Ordner ~/sicherung fehlt noch.|Папки ~/sicherung ще немає.|~/sicherung klasörü hâlâ eksik."; exit 1; }
[ -f $t ] || { echo "Im Ordner sicherung liegt noch keine rezepte.tar.gz.|У папці sicherung ще немає rezepte.tar.gz.|sicherung klasöründe henüz rezepte.tar.gz yok."; exit 1; }
file -b $t | grep -qi gzip || { echo "Das Archiv ist nicht komprimiert – fehlt das z?|Архів не стиснений – бракує z?|Arşiv sıkıştırılmamış – z eksik mi?"; exit 1; }
tar -tzf $t 2>/dev/null | grep -Eq '(^|/)rezepte/margherita.txt$' || { echo "Im Archiv fehlt rezepte/margherita.txt – hast du den Ordner rezepte gepackt?|В архіві бракує rezepte/margherita.txt – ти запакував папку rezepte?|Arşivde rezepte/margherita.txt eksik – rezepte klasörünü paketledin mi?"; exit 1; }
echo "Die Sicherung ist da! Die Rezepte sind geschützt.|Резервна копія є! Рецепти захищені.|Yedek hazır! Tarifler güvende."; exit 0
