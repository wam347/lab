a=$(echo "$LAB_ANSWER" | tr -d ' ')
w=$(uname -r)
if [ ${#a} -ge 4 ] && [ "${w#"$a"}" != "$w" ]; then echo "Genau – der Kernel ist das Herz von Linux.|Саме так – ядро це серце Linux.|Aynen – çekirdek Linux’un kalbidir."; exit 0; fi
echo "Tippe uname -r und übernimm den Anfang der Ausgabe, z. B. 6.1.0|Введи uname -r і перепиши початок виводу, напр. 6.1.0|uname -r yaz ve çıktının başını al, örn. 6.1.0"; exit 1
