#!/bin/sh
# Deploy su Cloud Run. Uso: ./deploy.sh <progetto-gcp> <servizio> <regione>
# Senza argomenti mostra progetti e servizi, senza deployare nulla.
set -e
cd "$(dirname "$0")"
if [ $# -ne 3 ]; then
  echo "Uso: ./deploy.sh <progetto-gcp> <servizio> <regione>"
  echo; echo "Progetti disponibili:"; gcloud projects list --format="table(projectId,name)"
  exit 1
fi
PROJECT=$1; SVC=$2; REGION=$3
echo "Deploy di '$SVC' ($REGION) nel progetto '$PROJECT'"
gcloud run deploy "$SVC" --source . --region "$REGION" --project "$PROJECT"
