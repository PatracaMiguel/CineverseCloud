import os
import xml.etree.ElementTree as ET
from pymongo import MongoClient
from neo4j import GraphDatabase

MONGO_URI = "mongodb://localhost:27017/"
NEO4J_URI = "neo4j://127.0.0.1:7687"
NEO4J_USER = "neo4j"
NEO4J_PASSWORD ="contrasena123"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
XML_PATH = os.path.join(BASE_DIR, "..", "modulo1_xml", "syndication_feed.xml")


def leer_pelicula_xml(xml_file, movie_id):
    """Paso 1: Lee y transforma una película desde syndication_feed.xml"""
    tree = ET.parse(xml_file)
    root = tree.getroot()
    movie_elem = root.find(f"./movie[@id='{movie_id}']")

    if movie_elem is None:
        raise ValueError(f"No se encontró la película {movie_id} en el XML.")

    pelicula = {
        "_id": movie_elem.attrib["id"],
        "title": movie_elem.find("title").text,
        "release_year": int(movie_elem.find("release_year").text),
        "genres": [g.text for g in movie_elem.findall("genres/genre")],
        "critic_rating": float(movie_elem.find("critic_rating").text),
        "specs": {
            "resolution": movie_elem.find("technical_specs/resolution").text,
            "audio": [
                t.attrib["lang"]
                for t in movie_elem.findall("technical_specs/audio_tracks/track")
            ],
            "duration_min": 162,
        },
    }
    director = movie_elem.find("director").text
    return pelicula, director


def insertar_en_mongodb(pelicula):
    """Paso 2: Inserta o actualiza la película en MongoDB (cineverse_db)"""
    client = MongoClient(MONGO_URI)
    db = client["cineverse_db"]
    db.media_catalog.replace_one({"_id": pelicula["_id"]}, pelicula, upsert=True)
    client.close()


def sincronizar_y_recomendar_neo4j(pelicula, director):
    """Paso 3 y 4: Crea nodo/relación en Neo4j y consulta recomendaciones sociales"""
    driver = GraphDatabase.driver(NEO4J_URI, auth=(NEO4J_USER, NEO4J_PASSWORD))

    def flujo_grafo(tx):
        tx.run(
            """
            MERGE (m:Movie {id: $id})
            SET m.title = $title
            MERGE (d:Person {name: $director})
            MERGE (d)-[:DIRECTED]->(m)
            WITH m
            MATCH (friend:User {id: 'USR-03'})
            MERGE (friend)-[:RATED {score: 4.9}]->(m)
            """,
            id=pelicula["_id"],
            title=pelicula["title"],
            director=director,
        )

        resultado = tx.run(
            """
            MATCH (me:User {id: 'USR-01'})-[:FOLLOWS]->(friend:User)-[r:RATED]->(rec:Movie)
            WHERE r.score >= 4 AND NOT (me)-[:WATCHED]->(rec)
            RETURN rec.id AS movie_id,
                   rec.title AS title,
                   friend.name AS friend_name,
                   r.score AS score
            ORDER BY r.score DESC
            """
        )
        return [record.data() for record in resultado]

    with driver.session(database="cineversegraph") as session:
        recomendaciones = session.execute_write(flujo_grafo)

    driver.close()
    return recomendaciones


def main():
    print("Iniciando flujo end-to-end cineversecloud \n")

    pelicula, director = leer_pelicula_xml(XML_PATH, "MV-102")
    print(f"[1/4 XML] Película leída: '{pelicula['title']}' ({pelicula['release_year']}) - Dir. {director}")

    insertar_en_mongodb(pelicula)
    print(f"[2/4 MongoDB] Documento '{pelicula['_id']}' insertado/actualizado en cineverse_db.media_catalog")

    recomendaciones = sincronizar_y_recomendar_neo4j(pelicula, director)
    print(f"[3/4 Neo4j] Nodo (:Movie {{id: '{pelicula['_id']}'}}) y relaciones sincronizados en cineverse_graph")

    print("\n[4/4 Recomendaciones Sociales para USR-01 (Ana López)]:")
    for rec in recomendaciones:
        print(
            f"  -> {rec['title']} ({rec['movie_id']}) | "
            f"Recomendada por {rec['friend_name']} (Calificación: {rec['score']})"
        )


if __name__ == "__main__":
    main()