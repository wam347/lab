w=$(dig +short shop.marios.pizza | head -n1)
a=$(echo "$LAB_ANSWER" | tr -d ' ')
[ -n "$w" ] && [ "$a" = "$w" ] && { echo "Richtig! Der DNS-Server hat den Namen in eine Adresse übersetzt.|Правильно! DNS-сервер переклав ім’я в адресу.|Doğru! DNS sunucusu adı bir adrese çevirdi."; exit 0; }
echo "Schau in die ANSWER SECTION – die Adresse steht am Zeilenende.|Подивись в ANSWER SECTION – адреса в кінці рядка.|ANSWER SECTION’a bak – adres satırın sonunda."; exit 1
