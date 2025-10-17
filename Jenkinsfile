// Jenkinsfile (para aplicación Java Spring Boot)
pipeline {
  agent any

  environment {
    // Variables de Jenkins (vienen del .env)
    GITHUB_REPO_URL = "${GITHUB_REPO_URL_JAVA}"
    GITHUB_BRANCH = "${GITHUB_BRANCH}"
    APP_ENVIRONMENT = "${APP_ENVIRONMENT}"
    APP_PORT = "${APP_PORT}"
    JAVA_VERSION = "${JAVA_VERSION}"
    AWS_DEFAULT_REGION = "${AWS_DEFAULT_REGION}"
    COMPOSE_FILE = "${APP_COMPOSE_FILE}"
  }

  stages {

    stage('🔍 Verificar Entorno Java') {
        steps {
            script {
            sh '''
            echo "=== DIAGNÓSTICO DE JAVA ==="
            java -version
            javac -version
            mvn -version
            echo "JAVA_HOME: $JAVA_HOME"
            echo "==========================="
            '''
            }
        }
    }

    stage('🔍 Preparación') {
      steps {
        echo "🚀 Iniciando despliegue Java Spring Boot: ${GITHUB_REPO_URL}"
        echo "🌿 Rama: ${GITHUB_BRANCH}"
        echo "🏷️ Entorno: ${APP_ENVIRONMENT}"
        echo "☕ Versión Java: ${JAVA_VERSION}"
        echo "📡 Puerto: ${APP_PORT}"
        cleanWs()
      }
    }

    stage('📥 Clonar Repositorio') {
      steps {
        script {
          echo "📦 Clonando repositorio..."
          git branch: GITHUB_BRANCH,
              credentialsId: 'github-token',
              url: GITHUB_REPO_URL
          sh 'git log -1 --oneline'
        }
      }
    }

    stage('🔧 Pre-Deploy') {
      steps {
        script {
          echo "🛠️ Preparando despliegue..."


          sh '''
                  # Crea una carpeta global fuera del workspace
                  mkdir -p /shared-logs
                  chmod 777 /shared-logs
                  echo "✅ Carpeta global /shared-logs  creada"

                  # También crea logsProyecto para compatibilidad (opcional)
                  mkdir -p ./logsProyecto
                  chmod 777 ./logsProyecto
          '''



          sh '''
            echo "📋 Verificando la estructura del proyecto..."
            ls -la

            if [ -f "pom.xml" ] || [ -f "build.gradle" ]; then
              echo "✅ Archivo de construcción encontrado"
            else
              echo "❌ Ni pom.xml ni build.gradle encontrados"
              exit 1
            fi

            if [ -f "Dockerfile" ]; then
              echo "✅ Dockerfile encontrado"
            else
              echo "❌ Dockerfile no encontrado"
              exit 1
            fi

            if [ -f "docker-compose.yml" ]; then
              echo "✅ docker-compose.yml encontrado"
            else
              echo "❌ docker-compose.yml no encontrado"
              exit 1
            fi

            if [ -f "Jenkinsfile" ]; then
              echo "✅ Jenkinsfile encontrado"
            else
              echo "❌ Jenkinsfile no encontrado"
              exit 1
            fi

            # Verificar puerto
            echo "🔍 Verificando puerto ${APP_PORT}..."
            if netstat -tuln | grep -q ":${APP_PORT}"; then
              echo "⚠️ Puerto ${APP_PORT} ya en uso"
            else
              echo "✅ Puerto ${APP_PORT} disponible"
            fi
          '''

          sh '''
            echo "🛑 Deteniendo servicios existentes..."
            docker compose down || echo "No services running"
          '''
        }
      }
    }

    stage('🏗️ Construir Aplicación Java') {
      steps {
        script {
          echo "📦 Construyendo JAR con Maven/Gradle..."
          sh '''
            # Detectar si es Maven o Gradle
            if [ -f "pom.xml" ]; then
              echo "🔨 Usando Maven..."
              # Verificar versión de Java y Maven
              echo "Versión de Java:"
              java -version
              echo "Versión de Maven:"
              mvn -version
              # ¡¡¡DAR PERMISOS DE EJECUCIÓN AL MAVEN WRAPPER!!!
              chmod +x ./mvnw
              mvn clean package -DskipTests --batch-mode
              # Verificar que el JAR se generó
              ls -la target/*.jar
            elif [ -f "build.gradle" ]; then
              echo "🔨 Usando Gradle..."
              # ¡¡¡DAR PERMISOS DE EJECUCIÓN AL GRADLE WRAPPER12243!!!
              chmod +x ./gradlew
              ./gradlew build -x test
              # Verificar que el JAR se generó
              ls -la build/libs/*.jar
            else
              echo "❌ No se encontró ni pom.xml ni build.gradle"
              exit 1
            fi
          '''
        }
      }
    }

    stage('🚀 Desplegar App Java ') {
      steps {
        script {
          echo "🐳 Construyendo y desplegando imagen Docker...."
          sh '''
            # Construir imagen pasando la versión de Java
            docker compose build --build-arg JAVA_VERSION=${JAVA_VERSION}

            # Levantar el servicio
            docker compose up -d java-app

            echo "📦 Aplicación Java Spring Boot desplegada en puerto ${APP_PORT}"
          '''
        }
      }
    }


    stage('🏥 Health Check') {
      steps {
        script {
          echo "🔍 Verificando estado de la App Java vía Actuator..."
          sh '''
            echo "⏳ Esperando que el endpoint /actuator/health responda OK..."

            MAX_RETRIES=18
            attempt=1
            healthy=false

            CONTAINER_ID=$(docker compose ps -q java-app)
            if [ -z "$CONTAINER_ID" ]; then
              echo "❌ No se encontró el contenedor para el servicio 'java-app'"
              docker compose ps
              exit 1
            fi
            echo "🐳 ID del contenedor: $CONTAINER_ID"

            while [ $attempt -le $MAX_RETRIES ]; do
              docker_status=$(docker inspect -f '{{.State.Health.Status}}' $CONTAINER_ID 2>/dev/null || echo "unknown")
              echo "🐳 Estado Docker: $docker_status"

              if [ "$docker_status" = "healthy" ]; then
                echo "✅ App Java está saludable según Docker"
                healthy=true
                break
              fi

              if [ "$docker_status" = "unhealthy" ]; then
                  echo "❌ App Java está en estado UNHEALTHY según Docker"
                  echo "=== Diagnóstico ==="
                  docker exec java-app curl -v http://localhost:8080/actuator/health || echo "Curl falló"
                  echo "=== Logs de la app ==="
                  docker compose logs --tail=50 java-app
                  exit 1
              fi

              echo "⌛ Intento $attempt/$MAX_RETRIES - Esperando..."
              sleep 10
              attempt=$((attempt + 1))
            done

            if [ "$healthy" != "true" ]; then
              echo "❌ Timeout: La app no alcanzó estado HEALTHY"
              echo "=== Diagnóstico final ==="
              curl -v http://localhost:${APP_PORT}/actuator/health || echo "Curl falló"
              docker compose logs --tail=100 java-app
              exit 1
            fi

            echo "🎉 ¡Health Check completado con éxito!"
          '''
        }
      }
    }



    stage('📋 Ver Logs en Servidor') {
      steps {
        script {
          echo "📝 Copiando logs desde el contenedor al workspace..."
          sh '''
            # Copia los logs desde el contenedor
            docker cp java-app:/app/logs/. /shared-logs/pluggyLogs/build/ 2>/dev/null || echo "ℹ️  No hay logs aún"

            if [ -d "/shared-logs" ]; then
              echo "📂 Contenido de /shared-logs: ..."
              ls -la /shared-logs/
              if [ "$(ls -A /shared-logs)" ]; then
                echo "📄 Últimas líneas del primer archivo de log:"
              else
                echo "ℹ️  La carpeta de logs está vacía (todavía)."
              fi
            else
              echo "❌ La carpeta '/shared-logs' no existe."
            fi
          '''
        }
      }
    }


    stage('📤 Post-Deploy') {
      when {
        expression {
          return env.AWS_ACCESS_KEY_ID != null && env.AWS_ACCESS_KEY_ID != ''
        }
      }
      steps {
        script {
          echo "☁️ Ejecutando tareas post-despliegue..."
          withCredentials([aws(credentialsId: 'aws-credentials')]) {
            sh '''
              echo "📂 Recopilando logs y métricas..."
              mkdir -p ./app-logs

              # Capturar logs de Docker
              docker compose logs java-app > ./app-logs/app.log

              # Guardar información del contenedor
              docker inspect java-app > ./app-logs/container-info.json

              echo "📤 Subiendo logs a S3..."
              aws s3 cp ./app-logs/ s3://${AWS_S3_BUCKET}/java-app-logs/ --recursive || echo "S3 upload failed"
            '''
          }
        }
      }
    }
  }

  post {
    always {
      script {
        cleanWs()
      }
    }

    success {
      script {
        echo """
        ✅ JAVA SPRING BOOT DEPLOYMENT EXITOSO ✅

        ======================= RESUMEN =======================
        🎯 Aplicación:      ${GITHUB_REPO_URL}
        🌿 Rama:            ${GITHUB_BRANCH}
        🏷️ Entorno:         ${APP_ENVIRONMENT}
        ☕ Java:             ${JAVA_VERSION}
        📡 Puerto:          ${APP_PORT}
        ⏱️ Tiempo:          ${currentBuild.durationString}
        ======================================================
        """
      }
    }

    failure {
      script {
        echo """
        ❌ FALLA EN DEPLOYMENT JAVA SPRING BOOT ❌

        ====================== DIAGNÓSTICO ===================
        Build:     #${BUILD_NUMBER}
        Error:     ${currentBuild.result}
        ======================================================
        """
        sh 'docker compose logs --tail=100 java-app || true'
        sh 'docker compose ps -a || true'
      }
    }
  }
}