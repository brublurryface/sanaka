#!/usr/bin/env bash
# O executor Linux já fornece o Node fixado em .node-version. Copie apenas
# o executável e suas bibliotecas, sem enviar o checkout ao daemon Docker.
set -euo pipefail
root=$(mktemp -d)
trap 'rm -rf "$root"' EXIT
chmod 755 "$root"
install -D -m 755 "$1" "$root/usr/local/bin/node"
libraries=$(LC_ALL=C ldd "$1" | awk '$2 == "=>" && $3 ~ /^\// { print $3 } $1 ~ /^\// { print $1 }')
test -n "$libraries"
while IFS= read -r library; do
  install -D -m 755 "$library" "$root$library"
done <<< "$libraries"
tar --owner=0 --group=0 -C "$root" -cf - . | docker import -
