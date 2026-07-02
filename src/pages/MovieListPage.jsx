import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Card, Button } from 'react-bootstrap';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:9999';

export default function MovieListPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const statusParam = searchParams.get('status');

  const [movies, setMovies] = useState([]);
  const [allGenres, setAllGenres] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenres, setSelectedGenres] = useState([]);

  useEffect(() => {

    axios.get(`${API_URL}/movies`).then(res => {
      const allMovies = res.data;
      const genres = [...new Set(allMovies.flatMap(m => m.genre))];
      setAllGenres(genres);
    });

    const url = statusParam ? `${API_URL}/movies?status=${statusParam}` : `${API_URL}/movies`;
    axios.get(url).then(res => {
      setMovies(res.data);
    });
  }, [statusParam]);

  const handleGenreChange = (genre) => {
    setSelectedGenres(prev =>
      prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre]
    );
  };

  const filteredMovies = movies.filter(movie => {
    const matchSearch = movie.title.toLowerCase().startsWith(searchQuery.trim().toLowerCase());
    const matchGenre = selectedGenres.length === 0 || movie.genre.some(g => selectedGenres.includes(g));
    return matchSearch && matchGenre;
  });

  return (
    <Container className="mt-4">

      <Row className="mb-4 justify-content-end">
        <Col md={8}>
          <Form.Control
            type="text"
            placeholder="Search by title (starts with) ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </Col>
      </Row>

      <Row>
        <Col md={3}>
          <h3>Genres</h3>
          <Form>
            {allGenres.map(genre => (
              <Form.Check
                key={genre}
                type="checkbox"
                label={genre}
                checked={selectedGenres.includes(genre)}
                onChange={() => handleGenreChange(genre)}
                className="mb-2 ps-5"
              />
            ))}
          </Form>
        </Col>

        <Col md={9}>
          <Row>
            {filteredMovies.map(movie => (
              <Col md={4} className="mb-4" key={movie.id}>
                <Card className="h-100"> 
                  
                  <Card.Img 
                    variant="top" 
                    src="/movie_thumbnail.png" 
                    alt={movie.title} 
                    style={{ height: '300px', objectFit: 'cover' }} 
                  />
                  
                  <Card.Body className="d-flex flex-column">
                    <Card.Title>{movie.title}</Card.Title>
                    <Card.Text className="mb-1 text-muted" style={{ fontSize: '14px' }}>
                      Genre: {movie.genre.join('; ')}
                    </Card.Text>
                    
                    <div className="mt-auto pt-3">
                      <Button
                        variant="primary"
                        className="w-100"
                        onClick={() => navigate(`/tickets/create?movie_id=${movie.id}`)}
                      >
                        Create Ticket
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Col>
      </Row>
    </Container>
  );
}