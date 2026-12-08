g=$(id -nG lisa 2>/dev/null)
echo " $g " | grep -q ' theke ' || { echo "Hoppla – lisa ist nicht mehr in der Gruppe theke! Nimm sie wieder auf (usermod -aG).|Ой – lisa більше не в групі theke! Додай її знову (usermod -aG).|Eyvah – lisa artık theke grubunda değil! Onu tekrar ekle (usermod -aG)."; exit 1; }
echo " $g " | grep -q ' fahrdienst ' && { echo "lisa ist noch in der Gruppe fahrdienst.|lisa ще в групі fahrdienst.|lisa hâlâ fahrdienst grubunda."; exit 1; }
echo "Richtig! Lisa ist nur noch an der Theke.|Правильно! Ліза тепер лише за стійкою.|Doğru! Lisa artık sadece tezgâhta."; exit 0
