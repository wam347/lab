a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
if [ "$a" = sorte ]; then echo "Richtig! Spalte 3 enthält die Pizzasorte.|Правильно! Стовпець 3 містить сорт піци.|Doğru! 3. sütunda pizza çeşidi var."; exit 0; fi
echo "Zähle in der ersten Zeile die Wörter zwischen den Semikolons.|Порахуй у першому рядку слова між крапками з комою.|İlk satırda noktalı virgüller arasındaki kelimeleri say."; exit 1
