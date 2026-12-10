import os
import xml.etree.ElementTree as ET
from pathlib import Path

from neo4j import GraphDatabase
from pymongo import MongoClient


MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
NEO4J_URI = os.getenv("NEO4J_URI", "neo4j://127.0.0.1:7687")
NEO4J_USER = os.getenv("NEO4J_USER", "neo4j")
BASE_DIR = Path(__file__).resolve().parent
XML_PATH = BASE_DIR.parent / "modulo1_xml" / "syndication_feed.xml"


def leer_pelicula_xml(xml_file, movie_id):
    """Lee los metadatos de una película desde el feed XML."""
    root = ET.parse(xml_file).getroot()
    movie_elem = root.find(f"./movie[@id='{movie_id}']")
    if movie_elem is None:
        raise ValueError(f"No se encontró la película {movie_id} en el XML.")

    def texto(path):
        elem = movie_elem.find(path)
        if elem is None or elem.text is None:
            raise ValueError(f"Falta el campo XML requerido: {path}")
        return elem.text.strip()

    pelicula = {
        "_id": movie_elem.attrib["id"],
        "title": texto("title"),
        "release_year": int(texto("release_year")),
        "genres": [g.text.strip() for g in movie_elem.findall("genres/genre") if g.text],
        "critic_rating": float(texto("critic_rating")),
        "specs": {
            "resolution": texto("technical_specs/resolution"),
            "audio": [
                track.attrib["lang"]
                for track in movie_elem.findall("technical_specs/audio_tracks/track")
                if "lang" in track.attrib
            ],
            "duration_min": 162,
        },
    }
    return pelicula, texto("director")


def insertar_en_mongodb(pelicula):
    """Sincroniza solo los campos gestionados por el feed XML."""
    with MongoClient(MONGO_URI) as client:
        collection = client["cineverse_db"]["media_catalog"]
        collection.update_one(
            {"_id": pelicula["_id"]},
            {"$set": {key: value for key, value in pelicula.items() if key != "_id"}},
            upsert=True,
        )


def sincronizar_y_recomendar_neo4j(pelicula, director, password):
    """Sincroniza la película en Neo4j y consulta recomendaciones para USR-01."""
    driver = GraphDatabase.driver(NEO4J_URI, auth=(NEO4J_USER, password))
    try:
        def flujo_grafo(tx):
            tx.run(
                """
                MERGE (m:Movie {id: $id})
                SET m.title = $title
                MERGE (d:Person {name: $director})
                MERGE (d)-[:DIRECTED]->(m)
                WITH m
                MATCH (friend:User {id: 'USR-03'})
                MERGE (friend)-[rating:RATED]->(m)
                SET rating.score = 4.9
                """,
                id=pelicula["_id"],
                title=pelicula["title"],
                director=director,
            ).consume()

            result = tx.run(
                """
                MATCH (me:User {id: 'USR-01'})-[:FOLLOWS]->(friend:User)-[r:RATED]->(rec:Movie)
                WHERE r.score >= 4 AND NOT (me)-[:WATCHED]->(rec)
                RETURN rec.id AS movie_id, rec.title AS title,
                       friend.name AS friend_name, r.score AS score
                ORDER BY r.score DESC
                """
            )
            return [record.data() for record in result]

        with driver.session(database="cineversegraph") as session:
            return session.execute_write(flujo_grafo)
    finally:
        driver.close()


def main():
    neo4j_password = os.getenv("NEO4J_PASSWORD")
    if not neo4j_password:
        raise RuntimeError(
            "Define la variable de entorno NEO4J_PASSWORD con la contraseña local de Neo4j."
        )

    print("Iniciando flujo end-to-end CineverseCloud\n")
    pelicula, director = leer_pelicula_xml(XML_PATH, "MV-102")
    print(
        f"[1/4 XML] Película leída: '{pelicula['title']}' "
        f"({pelicula['release_year']}) - Dir. {director}"
    )

    insertar_en_mongodb(pelicula)
    print(
        f"[2/4 MongoDB] Documento '{pelicula['_id']}' sincronizado "
        "en cineverse_db.media_catalog"
    )

    recomendaciones = sincronizar_y_recomendar_neo4j(
        pelicula, director, neo4j_password
    )
    print(
        f"[3/4 Neo4j] Nodo (:Movie {{id: '{pelicula['_id']}'}}) "
        "y relaciones sincronizados en cineversegraph"
    )

    print("\n[4/4 Recomendaciones sociales para USR-01 (Ana López)]:")
    if not recomendaciones:
        print("  No hay recomendaciones disponibles con las relaciones actuales.")
    for rec in recomendaciones:
        print(
            f"  -> {rec['title']} ({rec['movie_id']}) | "
            f"Recomendada por {rec['friend_name']} (Calificación: {rec['score']})"
        )


if __name__ == "__main__":
    main()
