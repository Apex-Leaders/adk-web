# !bin/bin/bash
ENV_STRING=$(grep -vE '^#|^$' .env | paste -sd ',')
APP_NAME='chat-app'
GOOGLE_CLOUD_LOCATION='us-central1'
GOOGLE_CLOUD_PROJECT='internal-portal-422019'

gcloud run deploy $APP_NAME \
--source . \
--service-account agent-development-kit \
--region $GOOGLE_CLOUD_LOCATION \
--project $GOOGLE_CLOUD_PROJECT 