a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
if [ "$a" = cp ]; then echo "Richtig! apropos findet Befehle, deren Namen du nicht kennst.|Правильно! apropos знаходить команди, назв яких ти не знаєш.|Doğru! apropos adını bilmediğin komutları bulur."; exit 0; fi
echo "Schau in der Liste von apropos copy nach: copy files and directories.|Подивись у списку apropos copy: copy files and directories.|apropos copy listesine bak: copy files and directories."; exit 1
