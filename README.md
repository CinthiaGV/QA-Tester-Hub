# QA Tester Hub

**Plataforma web para la gestión y el aseguramiento de la calidad del software (QA).**

QA Tester Hub es una aplicación web desarrollada para centralizar y facilitar las actividades del proceso de aseguramiento de la calidad del software (QA).

La plataforma permite administrar proyectos, registrar requisitos, diseñar casos de prueba, documentar ejecuciones y dar seguimiento a defectos. Además, incorpora inteligencia artificial mediante Amazon Bedrock para apoyar la generación de casos de prueba a partir de los requisitos.

El proyecto busca mejorar la productividad, organización y trazabilidad de las actividades de QA mediante una solución web integrada con servicios de Amazon Web Services (AWS).

---

## 1. Problema que soluciona

En los equipos de desarrollo de software, las actividades de aseguramiento de la calidad pueden gestionarse mediante herramientas dispersas, hojas de cálculo y procesos manuales.

Esto dificulta la organización de los proyectos, el seguimiento de los requisitos, la administración de los casos de prueba y el control de los defectos.

QA Tester Hub busca solucionar esta necesidad mediante una plataforma centralizada que permite organizar y dar seguimiento a las diferentes actividades del proceso de QA, incorporando además inteligencia artificial para apoyar la generación de casos de prueba y reducir el trabajo manual.

---

## 2. Funcionalidades principales

- **Dashboard:** visualización general de indicadores y estado de las actividades de QA.
- **Gestión de proyectos:** creación y administración de proyectos de pruebas.
- **Gestión de requisitos:** registro y seguimiento de los requisitos del proyecto.
- **Gestión de casos de prueba:** diseño, organización y administración de casos de prueba.
- **Ejecuciones:** registro de resultados y observaciones de las pruebas.
- **Gestión de defectos:** documentación y seguimiento de incidencias detectadas.
- **Generador de casos de prueba con IA:** generación de propuestas de casos de prueba a partir de requisitos mediante Amazon Bedrock.
- **Revisión de propuestas:** posibilidad de revisar y gestionar los casos de prueba generados por inteligencia artificial.
- **Interfaz bilingüe:** disponibilidad de la interfaz en español e inglés.
- **Sincronización en la nube:** almacenamiento y recuperación de la información mediante servicios de AWS.

---

## 3. Tecnologías utilizadas

### Frontend y desarrollo web

- React
- JavaScript
- Vite
- HTML5
- CSS3

### Entorno y herramientas de desarrollo

- Node.js
- npm
- Visual Studio Code
- Git
- GitHub
- AWS Management Console
- AWS CLI

---

## 4. Servicios de Amazon Web Services (AWS)

El proyecto utiliza diferentes servicios de AWS para alojar la aplicación, procesar solicitudes, integrar inteligencia artificial y almacenar información.

### Amazon S3

Utilizado para alojar los archivos estáticos generados durante la compilación del frontend de React.

### Amazon CloudFront

Utilizado para distribuir la aplicación web y permitir su acceso mediante una dirección pública.

### AWS Lambda

Se implementaron funciones Lambda para procesar las operaciones principales de la aplicación:

- **qa-tester-hub-bedrock:** procesa las solicitudes de generación de casos de prueba mediante Amazon Bedrock.
- **qa-tester-hub-data:** gestiona las operaciones de carga y almacenamiento de la información de la aplicación.

### Amazon API Gateway

Utilizado para exponer los endpoints que permiten la comunicación entre el frontend y las funciones Lambda.

Se implementaron las siguientes rutas:

- `POST /generate-test-cases`: conecta la aplicación con el servicio de generación de casos de prueba mediante inteligencia artificial.
- `POST /data`: permite cargar y guardar la información de la aplicación.

### Amazon DynamoDB

Base de datos NoSQL utilizada para almacenar la información de QA Tester Hub, incluyendo:

- Proyectos.
- Requisitos.
- Casos de prueba.
- Defectos.
- Ejecuciones.
- Información relacionada con la revisión de propuestas generadas mediante IA.

### Amazon Bedrock

Servicio de AWS utilizado para integrar inteligencia artificial en la generación de casos de prueba.

Se utilizó el modelo:

`openai.gpt-oss-120b-1:0`

Este modelo permite generar propuestas de casos de prueba a partir de los requisitos proporcionados por el usuario.

### Región de AWS

Los recursos del proyecto se desplegaron en:

`us-east-2 (US East - Ohio)`

---

## 5. Arquitectura general de la solución

QA Tester Hub utiliza una arquitectura web basada en servicios de AWS.

El funcionamiento general es el siguiente:

1. El usuario accede a la aplicación web mediante Amazon CloudFront.
2. Los archivos del frontend se alojan en Amazon S3.
3. El frontend se comunica con Amazon API Gateway para realizar operaciones de datos y solicitar la generación de casos de prueba.
4. AWS Lambda procesa las solicitudes recibidas.
5. Amazon DynamoDB almacena y recupera la información de la plataforma.
6. Amazon Bedrock procesa las solicitudes relacionadas con la generación de casos de prueba mediante inteligencia artificial.

Esta arquitectura permite separar la interfaz de usuario de los servicios de procesamiento y almacenamiento en la nube.

---

## 6. Demo en línea

La aplicación se encuentra desplegada y disponible para su evaluación:

**QA Tester Hub:**

https://d2kda3m0qm355g.cloudfront.net

---

## 7. Repositorio del proyecto

El código fuente de la aplicación se encuentra disponible en GitHub:

https://github.com/CinthiaGV/QA-Tester-Hub

---

## 8. Ejecución local

### Requisitos previos

Para ejecutar el proyecto localmente se necesita:

- Node.js.
- npm.
- Git.

### Instalación

**1. Clonar el repositorio:**

```bash
git clone https://github.com/CinthiaGV/QA-Tester-Hub.git
```

**2. Ingresar a la carpeta del proyecto:**

```bash
cd QA-Tester-Hub
```

**3. Instalar las dependencias:**

```bash
npm install
```

**4. Iniciar el servidor de desarrollo:**

```bash
npm run dev
```

**5. Abrir en el navegador la dirección local proporcionada por Vite**, normalmente:

```text
http://localhost:5173/
```

---

## 9. Despliegue

El frontend se compila mediante Vite y los archivos generados se publican en Amazon S3.

Amazon CloudFront se utiliza para distribuir la versión desplegada de la aplicación.

Los servicios de backend se ejecutan mediante AWS Lambda y se exponen a través de Amazon API Gateway.

La persistencia de datos se realiza mediante Amazon DynamoDB y la generación de casos de prueba con inteligencia artificial se integra mediante Amazon Bedrock.

---

## 10. Objetivo del proyecto

QA Tester Hub tiene como objetivo facilitar la planificación, organización y seguimiento de las actividades de aseguramiento de la calidad del software mediante una plataforma centralizada que integra herramientas de gestión e inteligencia artificial.

La solución busca contribuir a mejorar la productividad de los profesionales y equipos de QA, optimizando la gestión de las pruebas y proporcionando mayor trazabilidad durante el proceso de desarrollo de software.

---

## Información del proyecto

**Nombre:** QA Tester Hub

**Hackathon:** Hackathon AWS 2026

**Reto o vertical:** Productividad laboral

**Tipo de solución:** Aplicación web de gestión de calidad del software (QA).

**Repositorio:** GitHub

**Infraestructura:** Amazon Web Services (AWS)

**Demo:** https://d2kda3m0qm355g.cloudfront.net

---

*Proyecto desarrollado como propuesta tecnológica para el Hackathon AWS 2026.*