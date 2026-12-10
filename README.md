# Cineverse Cloud

Proyecto integrador de persistencia NoSQL para una plataforma de streaming. El repositorio contiene cinco módulos: XML/XQuery, MongoDB, Neo4j, arquitectura distribuida e integración end-to-end.

## Integrantes
Nicole Paris Barradas Antonio
Miguel Angel Patraca Lagunes

## Estructura

Estructura: `modulo1_xml/` (XML/XQuery), `modulo2_mongodb/` (CRUD, agregaciones e índices), `modulo3_neo4j/` (grafo y consultas), `modulo4_arquitectura/` (sharding y CAP), `modulo5_integracion/` (pipeline) y `evidencias/`.

## Requisitos

| Módulo | Herramientas |
| --- | --- |
| 1. XML | BaseX 11 o compatible con XPath/XQuery 3.1 |
| 2. MongoDB | MongoDB Community y `mongosh` |
| 3. Neo4j | Neo4j Desktop/Server con la base `cineversegraph` |
| 4. Arquitectura | Lector Markdown con soporte Mermaid (opcional) |
| 5. Integración | Python 3.10+, MongoDB en `localhost:27017` y Neo4j en `127.0.0.1:7687` |

## Preparación

1. Inicia MongoDB y Neo4j. En Neo4j crea o selecciona la base de datos `cineversegraph` y configura el usuario `neo4j`.
2. Desde la raíz del repositorio prepara las dependencias de Python:

   Ejecuta: `cd modulo5_integracion`, `python -m venv .venv`, `\.venv\Scripts\Activate.ps1` y `pip install -r requirements.txt`.

## Ejecución de los módulos

### Módulo 1: XML

Abre `modulo1_xml/syndication_feed.xml` en BaseX y ejecuta `consultas_xpath.xq` y `transformacion_flwor.xq`.

### Módulo 2: MongoDB

Ejecuta en orden con `mongosh`: `mongosh modulo2_mongodb/01_seed_data.js`, `mongosh modulo2_mongodb/02_crud_aggregations.js` y `mongosh modulo2_mongodb/03_indexes_explain.js`.

El script de carga inicial elimina y vuelve a crear las colecciones `users`, `media_catalog` y `playback_sessions` de `cineverse_db`.

### Módulo 3: Neo4j

En Neo4j Browser/Desktop, selecciona la base `cineversegraph`. Ejecuta primero `01_schema_and_seed.cypher` y después las consultas de `02_queries_profile.cypher`. Los bloques con `PROFILE` muestran el plan de ejecución.

### Módulo 4: Arquitectura

Consulta `modulo4_arquitectura/analisis_distribuido.md` para el análisis de shard key, alta disponibilidad y CAP.

### Módulo 5: Integración end-to-end

Desde `modulo5_integracion`, define la contraseña local con `$env:NEO4J_PASSWORD = "tu-contraseña-local"` y ejecuta `python integrator.py`.

Opcionalmente puedes configurar `MONGO_URI`, `NEO4J_URI` y `NEO4J_USER`. El script obtiene la película `MV-102` del XML, actualiza sus campos gestionados por el feed en `cineverse_db.media_catalog` y conserva otros campos existentes, como `cast`. Luego sincroniza película, director y calificación en Neo4j y consulta recomendaciones para `USR-01`. `USR-01` debe seguir a `USR-03` para que la nueva calificación de este último pueda aparecer como recomendación.

La duración de 162 minutos se define en el integrador porque el feed XML no contiene ese dato.

## Decisiones de modelado

- Los metadatos de películas se guardan en `media_catalog`; sus campos de baja cardinalidad, como géneros y especificaciones, quedan embebidos.
- Los eventos de reproducción viven en `playback_sessions`, una colección separada que referencia usuario y película mediante sus identificadores.
- El análisis del módulo 4 propone una shard key compuesta para distribuir telemetría y un Replica Set de tres nodos para disponibilidad. Es un análisis de arquitectura; no implica que el clúster esté desplegado en este repositorio.

## Evidencias

La carpeta `evidencias/` contiene los explain de MongoDB y capturas/resultados de Neo4j y del pipeline. Comprueba que los nombres de los archivos enlazados en tu entrega correspondan con los artefactos incluidos.
