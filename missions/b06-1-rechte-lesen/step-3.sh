a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
if [ "$a" = root ]; then echo "Stimmt – deshalb darfst du sie nicht lesen.|Вірно – тому ти не можеш її читати.|Doğru – bu yüzden onu okuyamazsın."; exit 0; fi
echo "Der Besitzer steht in der dritten Spalte von ls -l.|Власник – у третьому стовпці ls -l.|Sahip, ls -l çıktısının üçüncü sütununda."; exit 1
