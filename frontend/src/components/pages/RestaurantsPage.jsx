import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { restaurantService } from '../../api/restaurantService';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import StarRating from '../ui/StarRating';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import Pagination from '../ui/Pagination';
import EmptyState from '../ui/EmptyState';
import styles from '../../styles/Restaurants.module.css';

const CUISINES = ['All', 'Indian', 'Italian', 'Chinese', 'Mexican', 'Japanese', 'American'];

const RestaurantsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  
  const page = parseInt(searchParams.get('page')) || 1;
  const search = searchParams.get('search') || '';
  const cuisine = searchParams.get('cuisine') || 'All';
  const limit = 12;

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
    fetchRestaurants();
  }, [page, search, cuisine]);

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const skip = (page - 1) * limit;
      const params = { skip, limit };
      if (search) params.search = search;
      if (cuisine && cuisine !== 'All') params.cuisine = cuisine;
      
      const res = await restaurantService.getAll(params);
      setRestaurants(res.data);
      setTotal(res.data.length === limit ? page + 1 : page); 
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams(prev => {
      if (searchInput) prev.set('search', searchInput);
      else prev.delete('search');
      prev.set('page', 1);
      return prev;
    });
  };

  const handleCuisine = (c) => {
    setSearchParams(prev => {
      if (c !== 'All') prev.set('cuisine', c);
      else prev.delete('cuisine');
      prev.set('page', 1);
      return prev;
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>All Restaurants</h1>
        <form className={styles.searchBar} onSubmit={handleSearch}>
          <Input 
            placeholder="Search..." 
            value={searchInput} 
            onChange={e => setSearchInput(e.target.value)} 
          />
          <Button type="submit">Search</Button>
        </form>
      </div>
      
      <div className={styles.cuisineStrip}>
        {CUISINES.map(c => (
          <div 
            key={c} 
            className={`${styles.cuisineCard} ${cuisine === c ? styles.cuisineCardActive : ''}`}
            onClick={() => handleCuisine(c)}
          >
            {c}
          </div>
        ))}
      </div>

      {loading ? (
        <div className={styles.loader}><Spinner size="lg" /></div>
      ) : restaurants.length === 0 ? (
        <EmptyState message="No restaurants found" subMessage="Try adjusting your filters" />
      ) : (
        <>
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
          <Pagination 
            current={page} 
            total={total} 
            onPageChange={(p) => setSearchParams(prev => { prev.set('page', p); return prev; })} 
          />
        </>
      )}
    </div>
  );
};

export default RestaurantsPage;
