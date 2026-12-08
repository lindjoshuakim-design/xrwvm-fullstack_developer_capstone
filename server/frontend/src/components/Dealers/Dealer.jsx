import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import './Dealers.css';

const Dealers = () => {
  const [dealersList, setDealersList] = useState([]);
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState('All');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(false);

  // Login form states
  const [inputUser, setInputUser] = useState('');
  const [inputPassword, setInputPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Check session storage on mount
  useEffect(() => {
    const savedUser = sessionStorage.getItem('username');
    if (savedUser) {
      setIsLoggedIn(true);
      setUserName(savedUser);
    }
  }, []);

  // Fetch dealerships (all or by selected state)
  const getDealers = useCallback(async (state = 'All') => {
    setLoading(true);
    const url =
      state === 'All'
        ? '/djangoapp/get_dealers'
        : `/djangoapp/get_dealers/${encodeURIComponent(state)}`;

    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const retobj = await res.json();

      if (retobj.status === 200 && Array.isArray(retobj.dealers)) {
        setDealersList(retobj.dealers);

        if (state === 'All') {
          const uniqueStates = Array.from(
            new Set(retobj.dealers.map((dealer) => dealer.state).filter(Boolean))
          ).sort();
          setStates(uniqueStates);
        }
      } else {
        setDealersList([]);
      }
    } catch (err) {
      console.error('Error fetching dealers:', err);
      setDealersList([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getDealers(selectedState);
  }, [selectedState, getDealers]);

  // Handle Login submission
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/djangoapp/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName: inputUser, password: inputPassword }),
      });
      const data = await res.json();
      if (data.status === 'Authenticated') {
        sessionStorage.setItem('username', data.userName);
        setIsLoggedIn(true);
        setUserName(data.userName);
        setInputUser('');
        setInputPassword('');
      } else {
        setLoginError(data.error || 'Invalid credentials');
      }
    } catch (err) {
      setLoginError('Login request failed');
    }
  };

  // Handle Logout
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
      {/* Top Header, Navigation Links & Login Bar */}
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
          <h2 style={{ margin: 0 }}>Dealerships</h2>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link to="/">Home</Link>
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
            <form
              onSubmit={handleLogin}
              style={{ display: 'flex', gap: '10px', alignItems: 'center' }}
            >
              <input
                type="text"
                placeholder="Username"
                value={inputUser}
                onChange={(e) => setInputUser(e.target.value)}
                required
                style={{ padding: '6px' }}
              />
              <input
                type="password"
                placeholder="Password"
                value={inputPassword}
                onChange={(e) => setInputPassword(e.target.value)}
                required
                style={{ padding: '6px' }}
              />
              <button type="submit" style={{ padding: '6px 12px', cursor: 'pointer' }}>
                Login
              </button>
              {loginError && (
                <span style={{ color: 'red', fontSize: '14px' }}>{loginError}</span>
              )}
            </form>
          )}
        </div>
      </nav>

      {/* State Filter Controls */}
      <div style={{ marginBottom: '20px' }}>
        <label htmlFor="state-select" style={{ fontWeight: 'bold', marginRight: '10px' }}>
          Filter by State:
        </label>
        <select
          id="state-select"
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
          style={{ padding: '6px 12px', fontSize: '14px' }}
        >
          <option value="All">All States</option>
          {states.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Dealership Table */}
      <table
        border="1"
        cellPadding="10"
        cellSpacing="0"
        style={{ width: '100%', borderCollapse: 'collapse' }}
      >
        <thead>
          <tr style={{ backgroundColor: '#e9ecef', textAlign: 'left' }}>
            <th>ID</th>
            <th>Dealer Name</th>
            <th>City</th>
            <th>Address</th>
            <th>Zip</th>
            <th>State</th>
            {isLoggedIn && <th>Review Action</th>}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={isLoggedIn ? 7 : 6} style={{ textAlign: 'center' }}>
                Loading dealers...
              </td>
            </tr>
          ) : dealersList.length > 0 ? (
            dealersList.map((dealer) => (
              <tr key={dealer.id}>
                <td>{dealer.id}</td>
                <td>
                  <Link
                    to={`/postreview/${dealer.id}`}
                    style={{ textDecoration: 'none', color: '#0056b3' }}
                  >
                    {dealer.full_name || dealer.name}
                  </Link>
                </td>
                <td>{dealer.city}</td>
                <td>{dealer.address}</td>
                <td>{dealer.zip}</td>
                <td>{dealer.state}</td>
                {isLoggedIn && (
                  <td>
                    <Link
                      to={`/postreview/${dealer.id}`}
                      style={{
                        padding: '4px 8px',
                        backgroundColor: '#28a745',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '4px',
                        fontSize: '13px',
                      }}
                    >
                      Post Review
                    </Link>
                  </td>
                )}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={isLoggedIn ? 7 : 6} style={{ textAlign: 'center' }}>
                No dealers found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Dealers;
  </div>
)
}

export default Dealer
