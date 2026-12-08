# Wird beim Öffnen des Terminals geladen
if [[ $- == *i* ]]; then
  cat /etc/lab-motd
  echo -e "   Tippe \e[32mhilfe\e[0m für die wichtigsten Befehle."
  case "$LAB_LANG" in
    uk) echo -e "   \e[33mВведи hilfe, щоб побачити основні команди.\e[0m" ;;
    tr) echo -e "   \e[33mEn önemli komutlar için hilfe yaz.\e[0m" ;;
  esac
  echo
fi
export PS1='\[\e[1;32m\]\u@\h\[\e[0m\]:\[\e[1;34m\]\w\[\e[0m\]\$ '
alias ll='ls -la --color=auto'
alias ls='ls --color=auto'
