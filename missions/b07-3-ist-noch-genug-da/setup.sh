mkdir -p /home/azubi/lager
for z in mehl tomaten mozzarella hefe oregano; do echo '1 Karton' > /home/azubi/lager/$z; done
chown -R azubi:azubi /home/azubi/lager
