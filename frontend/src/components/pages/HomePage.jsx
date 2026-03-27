import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { restaurantService } from '../../api/restaurantService';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Card from '../ui/Card';
import StarRating from '../ui/StarRating';
import Badge from '../ui/Badge';
import Spinner from '../ui/Spinner';
import styles from '../../styles/HomePage.module.css';

const CUISINES = ['Indian', 'Italian', 'Chinese', 'Mexican', 'Japanese', 'American'];

const HomePage = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    restaurantService.getAll({ limit: 6 })
      .then(res => setRestaurants(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/restaurants?search=${encodeURIComponent(search)}`);
  };

  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className="animate-fade-in-up">Crave It. Order It. Love It.</h1>
          <p className="animate-fade-in-up" style={{animationDelay: '0.1s'}}>
            The fastest food delivery in town.
          </p>
          <form className={`${styles.searchForm} animate-fade-in-up`} style={{animationDelay: '0.2s'}} onSubmit={handleSearch}>
            <Input 
              placeholder="Search restaurants or cuisines..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <Button type="submit" size="lg">Explore</Button>
          </form>
        </div>
      </section>

      <section className={styles.section}>
        <h2>Popular Cuisines</h2>
        <div className={styles.cuisineStrip}>
          {CUISINES.map(c => (
            <div key={c} className={styles.cuisineCard} onClick={() => navigate(`/restaurants?cuisine=${c}`)}>
              {c}
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2>Featured Restaurants</h2>
        {loading ? (
          <div className={styles.loader}><Spinner /></div>
        ) : (
          <div className={styles.grid}>
            {restaurants.map(r => (
              <Card key={r.id} hoverable className={styles.restCard} onClick={() => navigate(`/restaurants/${r.id}`)}>
                <div className={styles.imgWrapper}>
                  {r.image_url ? <img src={r.image_url} alt={r.name} /> : <div className={styles.placeholderImg} />}
                  <Badge variant="primary" className={styles.cuisineBadge}>{r.cuisine_type}</Badge>
                </div>
                <div className={styles.restInfo}>
                  <h3>{r.name}</h3>
                  <p className={styles.location}>📍 {r.location || 'Unknown'}</p>
                  <div className={styles.rating}>
                    <StarRating rating={r.rating} readOnly />
                    <span>({r.review_count})</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
