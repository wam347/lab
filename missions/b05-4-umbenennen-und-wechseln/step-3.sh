a=$(echo "$LAB_ANSWER" | tr -d ' ' | sed 's:/*$::')
[ "$a" = /home/lisa ] && { echo "Genau – mit su - startest du wie Lisa neu, in ihrem Home-Ordner. Vergiss exit nicht!|Саме так – через su - ти починаєш як Ліза, у її домашній папці. Не забудь exit!|Aynen – su - ile Lisa olarak, onun ev klasöründe başlarsın. exit’i unutma!"; exit 0; }
echo "Nach sudo su - lisa zeigt pwd Lisas Home-Ordner.|Після sudo su - lisa команда pwd показує домашню папку Лізи.|sudo su - lisa sonrası pwd Lisa’nın ev klasörünü gösterir."; exit 1
