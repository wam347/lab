f=/home/azubi/steckbrief.txt
[ -f $f ] || { echo "Es gibt noch keine ~/steckbrief.txt.|Ще немає ~/steckbrief.txt.|Henüz ~/steckbrief.txt yok."; exit 1; }
val() { grep -i "^$1 *=" $f | head -n1 | cut -d= -f2- | tr -d ' \r' ; }
ip=$(ip -4 -o addr show eth0 | awk '{print $4}')
[ "$(val IP)" = "$ip" ] || { echo "IP stimmt nicht – gesucht ist die Adresse von eth0 mit /Präfix.|IP неправильна – потрібна адреса eth0 з /префіксом.|IP yanlış – eth0 adresi /önek ile isteniyor."; exit 1; }
[ "$(val GATEWAY)" = "$(ip r | awk '/^default/{print $3}')" ] || { echo "IP passt. GATEWAY stimmt noch nicht.|IP правильна. GATEWAY ще неправильний.|IP doğru. GATEWAY henüz yanlış."; exit 1; }
[ "$(val DNS)" = "$(awk '/^nameserver/{print $2; exit}' /etc/resolv.conf)" ] || { echo "IP und GATEWAY passen. DNS stimmt noch nicht.|IP і GATEWAY правильні. DNS ще неправильний.|IP ve GATEWAY doğru. DNS henüz yanlış."; exit 1; }
[ "$(val KASSE)" = "$(dig +short kasse.marios.pizza | head -n1)" ] || { echo "Bis DNS alles richtig. KASSE stimmt noch nicht.|До DNS усе правильно. KASSE ще неправильна.|DNS’e kadar her şey doğru. KASSE henüz yanlış."; exit 1; }
mx=$(dig +short marios.pizza MX | awk '{print $2}' | head -n1)
[ "$(val MAIL)" = "$(dig +short "$mx" | head -n1)" ] || { echo "KASSE passt. MAIL stimmt noch nicht – gesucht ist die IP-Adresse des Mailservers.|KASSE правильна. MAIL ще неправильна – потрібна IP-адреса поштового сервера.|KASSE doğru. MAIL henüz yanlış – posta sunucusunun IP adresi isteniyor."; exit 1; }
want=$(ss -tlnH | awk '{print $4}' | sed 's/.*://' | sort -un | paste -sd,)
got=$(val PORTS | tr ',;' '\n\n' | grep . | sort -un | paste -sd,)
[ "$got" = "$want" ] || { echo "Fast! PORTS stimmt noch nicht. Schau mit ss -tln nach – jeden Port nur einmal.|Майже! PORTS ще неправильні. Подивись через ss -tln – кожен порт один раз.|Neredeyse! PORTS henüz yanlış. ss -tln ile bak – her port bir kez."; exit 1; }
echo "Challenge geschafft! Der Techniker hat alles, was er braucht.|Челендж виконано! Технік має все необхідне.|Görev tamam! Teknisyenin ihtiyacı olan her şey hazır."
