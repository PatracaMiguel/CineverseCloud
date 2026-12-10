# Cineverse Cloud
**Proyecto Integrador — CineverseCloud**  
**Integrantes de equipo:** Nicole Paris Barradas Antonio y Miguel Angel Patraca Lagunes

Persistencia políglota NoSQL para una plataforma de streaming multimedia y grafo social. Un sistema monolítico relacional se reemplaza por una arquitectura distribuida que resuelve cuatro problemas utilizando el motor adecuado:
metadatos de películas en XML heterogéneo (BaseX / XPath / XQuery).
modelo híbrido de documentos embebidos y referenciados en MongoDB.
grafo de propiedades y rutas mínimas en Neo4j.
Sharding, Replica Sets y análisis del Teorema CAP.

## Estructura del Repositorio

```text
CineverseCloud/
├── modulo1_xml/                       # Módulo 1 — XML semiestructurado, XPath, XQuery FLWOR
│   ├── syndication_feed.xml           #   Feed de sindicación B2B (5 estrenos 2026)
│   ├── consultas_xpath.xq             #   Consultas XPath con predicados y ejes
│   └── transformacion_flwor.xq        #   Transformación FLWOR -> reporte HTML
├── modulo2_mongodb/                   # Módulo 2 — MongoDB (cineverse_db), MQL, Aggregation, índices
│   ├── 01_seed_data.js                #   Poblado inicial: users, media_catalog, playback_logs
│   ├── 02_crud_aggregations.js        #   Operaciones atómicas ($inc, $push) y pipelines ($lookup, $group)
│   └── 03_indexes_explain.js          #   Índice compuesto + explain('executionStats')
├── modulo3_neo4j/                     # Módulo 3 — Neo4j (cineversegraph), Cypher, PROFILE
│   ├── 01_schema_and_seed.cypher      #   Constraints de unicidad y carga de nodos/relaciones
│   └── 02_queries_profile.cypher      #   Recomendación social, shortestPath y PROFILE
├── modulo4_arquitectura/              # Módulo 4 — Shard Key, Replica Set y Matriz CAP
│   └── analisis_distribuido.md        #   Análisis técnico de distribución y tolerancia a fallos
├── modulo5_integracion/               # Módulo 5 — Pipeline end-to-end XML -> MongoDB -> Neo4j
│   ├── integrator.py                  #   Script integrador en Python
│   └── requirements.txt               #   Drivers oficiales (pymongo, neo4j)
├── evidencias/                        # Salidas explain('executionStats'), PROFILE y capturas
│   ├── mongo_explain_collscan.txt     #   Plan de ejecución antes del índice (COLLSCAN)
│   ├── mongo_explain_ixscan.txt       #   Plan de ejecución tras índice compuesto (IXSCAN)
│   ├── neo4j_conteo.png               #   Conteo total de nodos y relaciones en cineversegraph
│   ├── neo4j_recomendacion_social.png #   Tabla de recomendaciones sociales para USR-01
│   ├── neo4j_camino_minimo.png        #   Ruta más corta (shortestPath) y grados de separación
│   ├── neo4j_profile.png              #   Plan visual de ejecución (PROFILE) en Neo4j Desktop
│   ├── neo4j_profile.txt              #   Tabla ASCII completa del plan PROFILE (DB Hits e índices)
│   └── modulo5_ejecucion.png          #   Ejecución end-to-end del pipeline en Python
└── README.md


## Requisitos

Para reproducir los 5 módulos en un entorno local se necesitan de

| Módulo | Motor / Lenguaje | Herramienta / Cliente | Versión Recomendada | Configuración / Puerto |
| :--- | :--- | :--- | :--- | :--- |
| **1 — XML / XQuery** | XML 1.0 / XPath 3.1 / XQuery 3.1 | BaseX GUI o extensión XQuery en VS Code | BaseX 11.x | Ejecución local sobre `syndication_feed.xml` |
| **2 — Documental** | MongoDB | MongoDB Community Server + Compass / `mongosh` | MongoDB 7.0+ | `mongodb://localhost:27017` (BD: `cineverse_db`) |
| **3 — Grafos** | Neo4j (Cypher 25) | Neo4j Desktop 2.x | Neo4j 2026.10.2 | `neo4j://127.0.0.1:7687` (BD: `cineversegraph`) |
| **4 — Arquitectura** | Documentación técnica / Diagramas | Editor Markdown con soporte Mermaid | N/A | Análisis teórico (sin clúster físico requerido) |
| **5 — Integración** | Python | Drivers oficiales `pymongo` y `neo4j` | Python 3.12+ | Variables de entorno / conexión local dual |



## Instalación

1. **Clonar el repositorio y entrar al directorio raíz:**
   ```powershell
   git clone https://github.com/PatracaMiguel/CineverseCloud
   cd CineverseCloud
   ```

2. **Configurar los motores de base de datos (Módulos 1 al 3):**
   * **BaseX:** Instalar BaseX desde [basex.org](https://basex.org)
   * **MongoDB:** Verificar que el servicio MongoDB Server esté activo en el puerto 27017.
   * **Neo4j Desktop:** Crear una instancia local CineverseDB, crear la base de datos cineversegraph, establecer la contraseña del usuario neo4j e iniciar la instancia para que esté en RUNNING.

3. **Configurar el entorno de Python para el pipeline integrador (Módulo 5):**
   powershell
   cd modulo5_integracion
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
   *(El archivo `requirements.txt` instala las versiones compatibles de `pymongo` y `neo4j`).*


## Guía de Ejecución por Módulo

### Módulo 1 — Procesamiento Semi-Estructurado (modulo1_xml/)
1. Abrir BaseX GUI y cargar el documento fuente modulo1_xml/syndication_feed.xml
2. Abrir y ejecutar modulo1_xml/consultas_xpath.xq para evaluar predicados complejos, filtros por resolución/idioma y ejes de navegación XPath.
3. Abrir y ejecutar el modulo1_xml/transformacion_flwor.xq para procesar los nodos con cláusulas for, let, where, order by y return, generando una vista HTML estructurada lista para consumo o exportación.

### Módulo 2 — Modelado Documental y Optimización (modulo2_mongodb/)
1. **Poblado inicial:** Ejecutar modulo2_mongodb/01_seed_data.js desde mongosh o MongoDB Compass sobre cineverse_db para crear e insertar documentos en users, media_catalog y playback_logs.
2. **Operaciones CRUD y Agregaciones:** Ejecutar modulo2_mongodb/02_crud_aggregations.js para probar actualizaciones atómicas y pipelines analíticos .
3. **Auditoría de Índices:** Ejecutar `modulo2_mongodb/03_indexes_explain.js` para medir el costo de consulta antes del índice (`COLLSCAN`), crear el índice compuesto `{ user_id: 1, device: 1 }` y verificar la mejora de rendimiento (`IXSCAN`).

### Módulo 3 — Base de Datos Orientada a Grafos (`modulo3_neo4j/`)
1. En **Neo4j Desktop**, abrir la pestaña **Query** y verificar en la barra superior que esté seleccionada la base Database: cineversegraph
2. **Esquema y Carga:** Copiar y ejecutar modulo3_neo4j/01_schema_and_seed.cypher para crear las restricciones de unicidad (CONSTRAINT en User.id, Movie.id, Person.name y Genre.name) y cargar los nodos y relaciones mediante MERGE idempotente.
3. **Consultas y Perfilado:** Ejecutar por separado cada bloque de modulo3_neo4j/02_queries_profile.cypher:
   * Recomendación social a 2 saltos (FOLLOWS -> RATED) filtrando películas no vistas por el usuario.
   * Cálculo de grados de separación mediante shortestPath((u)-[:FOLLOWS|RATED|WATCHED*]-(m)).
   * Análisis del plan de ejecución anteponiendo PROFILE para auditar DB Hits y el uso del índice único.

### Módulo 4 — Escalabilidad y Arquitectura Distribuida (modulo4_arquitectura/)
Revisar el documento técnico modulo4_arquitectura/analisis_distribuido.md, donde se fundamenta la estrategia de particionamiento horizontal, alta disponibilidad y compromisos de consistencia sin requerir despliegue de múltiples servidores físicos.

### Módulo 5 — Orquestación End-to-End (modulo5_integracion/)
Con MongoDB (27017) y Neo4j (7687) en ejecución, asignar la contraseña de Neo4j mediante variable de entorno y correr el script integrador:
```powershell
cd modulo5_integracion
$env:NEO4J_PASSWORD="NEO4J123"
python integrator.py
```
**Flujo ejecutado automáticamente:**
1. **`[1/4 XML]`**: Parsea syndication_feed.xml con xml.etree.ElementTree y extrae los metadatos de *The Odyssey* (MV-102).
2. **`[2/4 MongoDB]`**: Realiza un update_one(..., upsert=True) en cineverse_db.media_catalog sincronizando el documento BSON.
3. **`[3/4 Neo4j]`**: Ejecuta una transacción de escritura (execute_write) en cineversegraph creando/actualizando el nodo (:Movie {id: 'MV-102'}), su director y la calificación social.
4. **`[4/4 Recomendaciones]`**: Consulta el grafo en tiempo real y despliega en consola las recomendaciones personalizadas para USR-01 (Ana López).


## Justificación de Diseño

### 1. Modelado Híbrido en MongoDB (Embebido vs. Referenciado)
* **Datos Embebidos (media_catalog y users.recent_searches):** El reparto (cast), idiomas y pistas técnicas de audio/video se embeben dentro de cada documento de película porque tienen cardinalidad baja/acotada y se recuperan siempre en una sola lectura junto con la ficha del título. Asimismo, el historial reciente de búsquedas se embebe en users acotado mediante $slice: -5 para garantizar lecturas instantáneas en la interfaz.
* **Datos Referenciados (playback_logs):** Los eventos de telemetría (minutos reproducidos, dispositivo, resolución, fecha) crecen indefinidamente por cada sesión de usuario. Almacenarlos en una colección independiente referenciando user_id y movie_id evita el antipatrón de *unbounded arrays* (arreglos sin límite), elimina la fragmentación por reescritura constante del documento de usuario y previene alcanzar el límite máximo de 16 MB por documento BSON.

### 2. Estrategia de Sharding y Alta Disponibilidad (Módulo 4)
* **Shard Key Compuesta { country: 1, user_id: "hashed" }:** Se descartó una clave monótona basada en timestamp o user_id secuencial porque concentra todas las escrituras nuevas en un único shard (*write hotspot*). La clave compuesta elegida permite:
  1. **Localidad geográfica (country: 1):** Enrutar consultas regionales hacia los shards correspondientes a cada país/zona.
  2. **Distribución uniforme (`user_id: "hashed"`):** Dispersar equitativamente los eventos de reproducción de los usuarios dentro de cada región entre todos los nodos disponibles.
* **Replica Set de 3 Nodos:** Topología compuesta por **1 Nodo Primario** (que recibe escrituras y replica el *oplog*) y **2 Nodos Secundarios** (que mantienen copias asíncronas y participan en la elección automática de un nuevo primario mediante consenso en menos de 12 segundos ante una caída).
* **Decisiones del Teorema CAP:**
  * **Catálogo y Telemetría (AP / BASE):** Ante una partición de red, el sistema prioriza mantener la disponibilidad del streaming y el registro de reproducciones con consistencia eventual.
   **Facturación y Suscripciones (CP / ACID):** Las transacciones de cobro y renovación de planes exigen consistencia estricta (writeConcern: "majority") para impedir cargos duplicados o accesos no autorizados.

---

## Evidencia de Ejecución (evidencias/)

Todos los artefactos que respaldan las pruebas de rendimiento y validación funcional se encuentran almacenados en la carpeta
evidencias/:

| Archivo | Módulo | Descripción de la Evidencia |
| :--- | :--- | :--- |
| mongo_explain_collscan.txt` | Módulo 2 | Salida JSON de .explain("executionStats") antes de indexar playback_logs, evidenciando "stage": "COLLSCAN"` y el escaneo completo de documentos. |
| mongo_explain_ixscan.txt | Módulo 2 | Salida JSON de .explain ("executionStats") tras crear { user_id: 1, device: 1 }, evidenciando "stage": "IXSCAN" y reducción directa de totalDocsExamined |
| neo4j_conteo.png` | Módulo 3 | Captura en Neo4j Desktop confirmando la carga íntegra de nodos (count(n)) y relaciones (count(r)) en cineversegraph. |
| neo4j_recomendacion_social.png` | Módulo 3 | Vista tabular con las películas recomendadas para USR-01 a partir de amigos seguidos (FOLLOWS -> RATED). |
| neo4j_camino_minimo.png` | Módulo 3 | Visualización de ruta y grados de separación calculados con shortestPath entre USR-01 y MV-103. |
| neo4j_profile.png | Módulo 3 | Captura del plan de ejecución visual (PROFILE) en Neo4j Desktop. |
| neo4j_profile.txt | Módulo 3 | Tabla ASCII completa exportada desde PROFILE, detallando el anclaje por índice único (NodeUniqueIndexSeek en user_id_unique), DB Hits por operador y ausencia de escaneos globales (AllNodesScan). |
| modulo5_ejecucion.png | Módulo 5 | Captura de consola con la ejecución exitosa del pipeline XML -> MongoDB -> Neo4j y el listado final de recomendaciones en Python. |