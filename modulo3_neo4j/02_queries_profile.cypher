PROFILE
MATCH (me:User {id: 'USR-01'})-[:FOLLOWS]->(friend:User)-[r:RATED]->(rec:Movie)
WHERE r.score >= 4 AND NOT (me)-[:WATCHED]->(rec)
RETURN rec.id AS movie_id,
       rec.title AS title,
       friend.name AS recommended_by,
       r.score AS rating
ORDER BY r.score DESC;

PROFILE
MATCH p = shortestPath((u1:User {id: 'USR-01'})-[:FOLLOWS*..5]-(u2:User {id: 'USR-06'}))
RETURN p;