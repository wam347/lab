a=$(echo "$LAB_ANSWER" | tr -d ' ' | sed 's:/*$::')
[ "$a" = /var/log ] && { echo "Richtig! /var steht für variable Daten.|Правильно! /var означає змінні дані.|Doğru! /var değişken veriler demek."; exit 0; }
echo "Denk an Block 8 – dort hast du Logs gesichert.|Згадай блок 8 – там ти зберігав журнали.|8. bloğu düşün – orada kayıtları yedekledin."; exit 1
