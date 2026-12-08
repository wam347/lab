a=$(echo "$LAB_ANSWER" | tr -d ' ' | sed 's:/*$::')
if [ "$a" = "/home/azubi" ]; then
  echo "Richtig! /home/azubi ist dein Home-Ordner.|Правильно! /home/azubi – твоя домашня папка.|Doğru! /home/azubi senin ev klasörün."; exit 0
fi
if [ "$a" = "~" ]; then
  echo "Fast! ~ ist die Abkürzung. Wie lautet der ganze Pfad? Tippe pwd.|Майже! ~ – це скорочення. Який повний шлях? Введи pwd.|Neredeyse! ~ kısaltmadır. Tam yol nedir? pwd yaz."; exit 1
fi
echo "Noch nicht. Tippe pwd im Terminal und schreib genau ab, was erscheint.|Ще ні. Введи pwd у терміналі й перепиши точно те, що з’явиться.|Henüz değil. Terminale pwd yaz ve çıkanı aynen yaz."; exit 1
