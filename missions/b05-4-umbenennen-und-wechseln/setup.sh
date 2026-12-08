getent group theke >/dev/null || groupadd theke
getent group fahrdienst >/dev/null || groupadd fahrdienst
id aushilfe >/dev/null 2>&1 || useradd -m -s /bin/bash -c 'Aushilfe' aushilfe
echo 'Schichtplan: Fr + Sa abends' > /home/aushilfe/schichtplan.txt; chown aushilfe: /home/aushilfe/schichtplan.txt
id lisa >/dev/null 2>&1 || useradd -m -s /bin/bash -c 'Lisa Berger' -G theke,fahrdienst lisa
