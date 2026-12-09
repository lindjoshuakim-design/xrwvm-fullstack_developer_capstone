import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import './Dealers.css';

const Dealer = () => {
  const { id } = useParams();
  const [dealer, setDealer] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [unreviewed, setUnreviewed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const savedUser = sessionStorage.getItem('username');
    if (savedUser) {
      setIsLoggedIn(true);
      setUserName(savedUser);
    }
  }, []);

  const fetchDealerAndReviews = useCallback(async () => {
    setLoading(true);
    try {
      const [dealerRes, reviewsRes] = await Promise.all([
        fetch(`/djangoapp/dealer/${id}`),
        fetch(`/djangoapp/reviews/dealer/${id}`),
      ]);

      const dealerData = await dealerRes.json();
      if (dealerData.status === 200) {
        const dealerObj = Array.isArray(dealerData.dealer)
          ? dealerData.dealer[0]
          : dealerData.dealer;
        setDealer(dealerObj || null);
      }

      const reviewsData = await reviewsRes.json();
      if (reviewsData.status === 200 && Array.isArray(reviewsData.reviews)) {
        if (reviewsData.reviews.length > 0) {
          setReviews(reviewsData.reviews);
          setUnreviewed(false);
        } else {
          setReviews([]);
          setUnreviewed(true);
        }
      } else {
        setReviews([]);
        setUnreviewed(true);
      }
    } catch (err) {
      console.error('Error fetching dealer details or reviews:', err);
      setUnreviewed(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDealerAndReviews();
  }, [fetchDealerAndReviews]);

  const handleLogout = async () => {
    try {
      await fetch('/djangoapp/logout/');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      sessionStorage.removeItem('username');
      setIsLoggedIn(false);
      setUserName('');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      {/* Top Navigation Bar */}
      <nav
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '20px',
          flexWrap: 'wrap',
          padding: '12px 20px',
          backgroundColor: '#f8f9fa',
          borderBottom: '1px solid #dee2e6',
          marginBottom: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <h2 style={{ margin: 0 }}>Dealership Details</h2>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link to="/">Home</Link>
            <Link to="/dealers">Dealers</Link>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact Us</Link>
          </div>
        </div>

        <div>
          {isLoggedIn ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span>
                Welcome, <strong>{userName}</strong>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                style={{ padding: '6px 12px', cursor: 'pointer' }}
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </div>
      </nav>

      {/* Dealer Header & Post Review Button */}
      {loading ? (
        <p>Loading dealer details...</p>
      ) : dealer ? (
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0 }}>{dealer.full_name}</h1>
            {isLoggedIn && (
              <Link
                to={`/postreview/${id}`}
                style={{
                  padding: '8px 14px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '4px',
                  fontSize: '14px',
                }}
              >
                Post a Review
              </Link>
            )}
          </div>
          <p style={{ color: '#555', marginTop: '6px' }}>
            {dealer.city}, {dealer.address}, Zip - {dealer.zip}, {dealer.state}
          </p>
        </div>
      ) : (
        <p>Dealer not found.</p>
      )}

      {/* Reviews Section */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
        {loading ? null : unreviewed ? (
          <div>No reviews yet!</div>
        ) : (
          reviews.map((review, index) => (
            <div
              key={review.id || index}
              style={{
                border: '1px solid #dee2e6',
                borderRadius: '6px',
                padding: '16px',
                width: '300px',
                backgroundColor: '#ffffff',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              }}
            >
              <div style={{ fontWeight: 'bold', marginBottom: '8px', color: '#0056b3' }}>
                {review.sentiment ? `Sentiment: ${review.sentiment}` : 'Customer Review'}
              </div>
              <p style={{ margin: '0 0 12px 0' }}>{review.review}</p>
              <div style={{ fontSize: '13px', color: '#666' }}>
                <strong>{review.name}</strong> — {review.car_make} {review.car_model} ({review.car_year})
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dealer;
