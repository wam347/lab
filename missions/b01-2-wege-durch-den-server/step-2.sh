want=$(ls /home/azubi/rezepte | wc -l)
a=$(echo "$LAB_ANSWER" | tr -cd '0-9')
if [ "$a" = "$want" ]; then
  echo "Genau! ../.. hat dich zwei Ebenen nach oben gebracht.|Саме так! ../.. підняв тебе на два рівні вгору.|Aynen! ../.. seni iki seviye yukarı çıkardı."; exit 0
fi
echo "Nicht ganz. Zähle, was ls im Ordner rezepte anzeigt.|Не зовсім. Порахуй, що показує ls у папці rezepte.|Tam değil. rezepte klasöründe ls'in gösterdiklerini say."; exit 1
