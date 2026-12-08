a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
case "$a" in r--|r|lesen|read) echo "Richtig: Die Gruppe darf nur lesen.|Правильно: група може лише читати.|Doğru: Grup sadece okuyabilir."; exit 0;; esac
echo "Die Gruppe steht in den Zeichen 5 bis 7 von -rw-r--r--.|Група – це символи 5–7 у -rw-r--r--.|Grup, -rw-r--r-- içindeki 5–7. karakterlerdir."; exit 1
