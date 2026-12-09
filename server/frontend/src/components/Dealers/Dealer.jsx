import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import './Dealers.css';
import '../assets/style.css';

const Dealer = () => {
  const { id } = useParams();
  const [dealer, setDealer] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [unreviewed, setUnreviewed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  const isLoggedIn = Boolean(sessionStorage.getItem('username'));

  const loadDealerData = useCallback(async () => {
    setLoading(true);
    setStatusMessage('');

    try {
      const [dealerRes, reviewsRes] = await Promise.all([
        fetch(`/djangoapp/dealer/${id}`),
        fetch(`/djangoapp/reviews/dealer/${id}`),
      ]);

      const dealerData = await dealerRes.json();
      const dealerObj = Array.isArray(dealerData.dealer)
        ? dealerData.dealer[0]
        : dealerData.dealer || dealerData;

      if (dealerObj && (dealerObj.full_name || dealerObj.id)) {
        setDealer(dealerObj);
      } else {
        setDealer(null);
        setStatusMessage(`Dealer response: ${JSON.stringify(dealerData)}`);
      }

      const reviewsData = await reviewsRes.json();
      const reviewList = Array.isArray(reviewsData.reviews)
        ? reviewsData.reviews
        : Array.isArray(reviewsData)
        ? reviewsData
        : [];

      setReviews(reviewList);
      setUnreviewed(reviewList.length === 0);
    } catch (error) {
      console.error('Failed to fetch dealer or reviews:', error);
      setStatusMessage(`Error loading data: ${error.message}`);
      setUnreviewed(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDealerData();
  }, [loadDealerData]);

  return (
    <div style={{ margin: '20px' }}>
      {loading ? (
        <p>Loading dealer details and reviews...</p>
      ) : (
        <>
          <div style={{ marginBottom: '20px' }}>
            <h1>
              {dealer?.full_name || `Dealer #${id}`}
              {isLoggedIn && (
                <Link
                  to={`/postreview/${id}`}
                  style={{ marginLeft: '16px', fontSize: '16px' }}
                >
                  Post Review
                </Link>
              )}
            </h1>
            {dealer && (
              <p>
                {dealer.city || ''}, {dealer.address || ''}, Zip - {dealer.zip || ''}, {dealer.state || ''}
              </p>
            )}
          </div>

          {statusMessage && (
            <pre style={{ background: '#f4f4f4', padding: '10px' }}>
              {statusMessage}
            </pre>
          )}

          <div className="reviews_panel">
            {unreviewed ? (
              <div>No reviews yet!</div>
            ) : (
              reviews.map((review, idx) => (
                <div className="review_panel" key={review.id ?? idx}>
                  <div className="review">{review.review}</div>
                  <div className="reviewer">
                    {review.name} {review.car_make} {review.car_model} {review.car_year}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Dealer;
