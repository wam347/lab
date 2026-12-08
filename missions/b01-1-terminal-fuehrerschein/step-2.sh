a=$(echo "$LAB_ANSWER" | tr -d ' /' | tr 'A-Z' 'a-z')
if [ "$a" = "rezepte" ]; then
  echo "Genau! Im Ordner rezepte liegen Marios Rezepte.|Саме так! У папці rezepte лежать рецепти Маріо.|Aynen! rezepte klasöründe Mario'nun tarifleri var."; exit 0
fi
echo "Nicht ganz. Tippe ls und lies die Namen genau.|Не зовсім. Введи ls і уважно прочитай назви.|Tam değil. ls yaz ve adları dikkatle oku."; exit 1
