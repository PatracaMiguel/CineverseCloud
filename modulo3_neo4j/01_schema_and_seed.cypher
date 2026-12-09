CREATE CONSTRAINT user_id_unique IF NOT EXISTS FOR (u:User) REQUIRE u.id IS UNIQUE;
CREATE CONSTRAINT movie_id_unique IF NOT EXISTS FOR (m:Movie) REQUIRE m.id IS UNIQUE;
CREATE CONSTRAINT person_name_unique IF NOT EXISTS FOR (p:Person) REQUIRE p.name IS UNIQUE;
CREATE CONSTRAINT genre_name_unique IF NOT EXISTS FOR (g:Genre) REQUIRE g.name IS UNIQUE;

MERGE (u1:User {id: 'USR-01', name: 'Ana López'})
MERGE (u2:User {id: 'USR-02', name: 'Carlos Ruiz'})
MERGE (u3:User {id: 'USR-03', name: 'Sofía Méndez'})
MERGE (u4:User {id: 'USR-04', name: 'Diego Torres'})
MERGE (u5:User {id: 'USR-05', name: 'Valeria Gil'})
MERGE (u6:User {id: 'USR-06', name: 'Mateo Silva'})

MERGE (m1:Movie {id: 'MV-101', title: 'Project Hail Mary'})
MERGE (m2:Movie {id: 'MV-102', title: 'The Odyssey'})
MERGE (m3:Movie {id: 'MV-103', title: 'Dune: Part Three'})
MERGE (m4:Movie {id: 'MV-104', title: 'Spider-Man: Brand New Day'})
MERGE (m5:Movie {id: 'MV-105', title: 'Backrooms'})
MERGE (m6:Movie {id: 'MV-106', title: '28 Years Later: The Bone Temple'})

MERGE (d1:Person {name: 'Phil Lord'})
MERGE (d2:Person {name: 'Christopher Nolan'})
MERGE (d3:Person {name: 'Denis Villeneuve'})
MERGE (d4:Person {name: 'Destin Daniel Cretton'})
MERGE (d5:Person {name: 'Kane Parsons'})
MERGE (d6:Person {name: 'Nia DaCosta'})

MERGE (g1:Genre {name: 'Sci-Fi'})
MERGE (g2:Genre {name: 'Fantasy'})
MERGE (g3:Genre {name: 'Action'})
MERGE (g4:Genre {name: 'Horror'})

MERGE (d1)-[:DIRECTED]->(m1)
MERGE (d2)-[:DIRECTED]->(m2)
MERGE (d3)-[:DIRECTED]->(m3)
MERGE (d4)-[:DIRECTED]->(m4)
MERGE (d5)-[:DIRECTED]->(m5)
MERGE (d6)-[:DIRECTED]->(m6)

MERGE (m1)-[:IN_GENRE]->(g1)
MERGE (m2)-[:IN_GENRE]->(g2)
MERGE (m2)-[:IN_GENRE]->(g3)
MERGE (m3)-[:IN_GENRE]->(g1)
MERGE (m4)-[:IN_GENRE]->(g1)
MERGE (m4)-[:IN_GENRE]->(g3)
MERGE (m5)-[:IN_GENRE]->(g4)
MERGE (m6)-[:IN_GENRE]->(g4)

MERGE (u1)-[:FOLLOWS]->(u2)
MERGE (u1)-[:FOLLOWS]->(u3)
MERGE (u2)-[:FOLLOWS]->(u4)
MERGE (u3)-[:FOLLOWS]->(u5)
MERGE (u4)-[:FOLLOWS]->(u6)

// 7. Interacciones de Visualización y Calificación
MERGE (u1)-[:WATCHED]->(m1)
MERGE (u1)-[:RATED {score: 5.0}]->(m1)

MERGE (u2)-[:WATCHED]->(m1)
MERGE (u2)-[:WATCHED]->(m3)
MERGE (u2)-[:RATED {score: 4.8}]->(m3)

MERGE (u3)-[:WATCHED]->(m2)
MERGE (u3)-[:RATED {score: 4.5}]->(m2)
MERGE (u3)-[:WATCHED]->(m5)
MERGE (u3)-[:RATED {score: 3.2}]->(m5)

MERGE (u4)-[:WATCHED]->(m4)
MERGE (u4)-[:RATED {score: 4.2}]->(m4)

MERGE (u5)-[:WATCHED]->(m6)
MERGE (u5)-[:RATED {score: 4.6}]->(m6);