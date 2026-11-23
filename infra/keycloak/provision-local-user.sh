#!/bin/sh
set -eu

if [ -z "${LOCAL_AUTH_CIF:-}" ] || [ -z "${LOCAL_AUTH_PASSWORD:-}" ]; then
  echo "LOCAL_AUTH_CIF y LOCAL_AUTH_PASSWORD son obligatorios para el usuario local." >&2
  exit 1
fi

kcadm="/opt/keycloak/bin/kcadm.sh"
"$kcadm" config credentials \
  --server http://keycloak:8080 \
  --realm master \
  --user "$KEYCLOAK_ADMIN_USERNAME" \
  --password "$KEYCLOAK_ADMIN_PASSWORD"

"$kcadm" update authentication/required-actions/VERIFY_PROFILE \
  -r biblioteca-uam \
  -s enabled=false \
  -s defaultAction=false

user_id=$("$kcadm" get users -r biblioteca-uam -q "username=$LOCAL_AUTH_CIF" --fields id --format csv --noquotes | head -n 1)

if [ -z "$user_id" ]; then
  "$kcadm" create users -r biblioteca-uam \
    -s "username=$LOCAL_AUTH_CIF" \
    -s enabled=true \
    -s firstName=Estudiante \
    -s lastName=UAM >/dev/null
fi

"$kcadm" set-password -r biblioteca-uam \
  --username "$LOCAL_AUTH_CIF" \
  --new-password "$LOCAL_AUTH_PASSWORD"

echo "Usuario local de Biblioteca UAM configurado."
