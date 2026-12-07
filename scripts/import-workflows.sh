#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "Iniciando n8n y esperando a que la base de datos esté lista…"
if ! docker compose up -d --wait --wait-timeout 120 n8n; then
  echo "n8n no quedó listo. Revisá los logs con: docker compose logs n8n" >&2
  exit 1
fi

examples=(echo sync-contacts)
for example in "${examples[@]}"; do
  echo "Importando y publicando ${example}…"
  docker compose exec -T n8n n8n import:workflow --input="/workflows/$example.json"
  docker compose exec -T n8n n8n publish:workflow --id="studio-$example"
done

for example in "${examples[@]}"; do
  url="http://127.0.0.1:5678/webhook/$example"
  echo "Verificando ${url}…"
  status=""
  for ((attempt = 1; attempt <= 20; attempt++)); do
    status=$(curl --silent --max-time 3 --output /dev/null --write-out '%{http_code}' \
      --header 'Content-Type: application/json' --data '{}' "$url") || status=000
    case "$status" in
      2??) break ;;
      000|404|503) sleep 2 ;;
      *) break ;;
    esac
  done
  if [[ "$status" != 2?? ]]; then
    echo "El webhook $example no quedó disponible (HTTP $status). Revisá docker compose logs n8n." >&2
    exit 1
  fi
done

echo
echo "Listo. Workflows disponibles:"
echo "  POST http://localhost:5678/webhook/echo"
echo "  POST http://localhost:5678/webhook/sync-contacts"
