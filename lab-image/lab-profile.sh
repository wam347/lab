# Wird beim Öffnen des Terminals geladen
if [ -n "$PS1" ] || [[ $- == *i* ]]; then
  cat /etc/lab-motd
fi
export PS1='\[\e[1;32m\]\u@\h\[\e[0m\]:\[\e[1;34m\]\w\[\e[0m\]\$ '
alias ll='ls -la --color=auto'
alias ls='ls --color=auto'
