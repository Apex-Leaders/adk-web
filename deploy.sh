#!/usr/bin/env bash
APP_NAME='chat-app'
GOOGLE_CLOUD_LOCATION='us-central1'
GOOGLE_CLOUD_PROJECT='internal-portal-422019'
REACT_APP_API_SERVER_DOMAIN="https://chat.wiredcoding.xyz"

gcloud run deploy $APP_NAME \
--source . \
--service-account agent-development-kit \
--set-env-vars REACT_APP_API_SERVER_DOMAIN=$REACT_APP_API_SERVER_DOMAIN \
--region $GOOGLE_CLOUD_LOCATION \
--project $GOOGLE_CLOUD_PROJECT 