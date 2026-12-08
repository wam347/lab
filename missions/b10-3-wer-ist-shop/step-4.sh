a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
[ "$a" = nxdomain ] && { echo "Genau: NXDOMAIN = diesen Namen gibt es im DNS nicht. ofen steht nur in deiner /etc/hosts – die kennt nur dein eigener Rechner.|Саме так: NXDOMAIN = такого імені в DNS немає. ofen є лише у твоєму /etc/hosts – його знає тільки твій комп’ютер.|Aynen: NXDOMAIN = bu ad DNS’te yok. ofen sadece senin /etc/hosts dosyanda – onu sadece kendi bilgisayarın bilir."; exit 0; }
echo "Schau in die Zeile ->>HEADER<<- … status: …|Подивись у рядок ->>HEADER<<- … status: …|->>HEADER<<- … status: … satırına bak"; exit 1
