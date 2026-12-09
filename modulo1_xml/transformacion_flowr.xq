xquery version "3.1";
<peliculas_mongodb>
{
  for $m in doc("syndication_feed.xml")/catalog_feed/movie
  where xs:decimal($m/critic_rating) > 7.5
  order by xs:integer($m/release_year) descending
  return
    <pelicula>
      <movie_id>{string($m/@id)}</movie_id>
      <titulo>{string($m/title)}</titulo>
      <anio>{xs:integer($m/release_year)}</anio>
      <rating>{xs:decimal($m/critic_rating)}</rating>
      <director>{string($m/director)}</director>
      <generos>{
        for $g in $m/genres/genre
        return <genero>{string($g)}</genero>
      }</generos>
    </pelicula>
}
</peliculas_mongodb>