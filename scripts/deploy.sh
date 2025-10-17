#!/bin/bash

# Variables
APP_NAME="delivery"  # Nombre de tu aplicación
ARTIFACT_NAME="delivery.jar"  # Nombre del artefacto de construcción
DEPLOY_DIR="/opt/$APP_NAME"  # Directorio de implementación en la instancia

sudo ls -la

# Detener el contenedor Docker existente
sudo docker stop $APP_NAME || true
sudo docker rm $APP_NAME || true

# Copiar el artefacto de construcción a la ubicación de implementación
#sudo cp $CODEBUILD_SRC_DIR/target/$ARTIFACT_NAME $DEPLOY_DIR

# Iniciar un nuevo contenedor Docker con la aplicación
sudo docker run --name $APP_NAME -d -p 8080:8080 -v $DEPLOY_DIR/target/$ARTIFACT_NAME:/$ARTIFACT_NAME openjdk:11-jre-slim java -jar /$ARTIFACT_NAME