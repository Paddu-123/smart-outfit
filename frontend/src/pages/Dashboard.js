import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Dashboard = ({ user, setUser }) => {
  const [weather, setWeather] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState('Delhi');
  const navigate = useNavigate();

  const getWeatherIcon = (condition) => {
    const icons = {
      'Clear': '☀️',
      'Clouds': '☁️',
      'Rain': '🌧️',
      'Drizzle': '🌦️',
      'Thunderstorm': '⛈️',
      'Snow': '❄️',
      'Mist': '🌫️',
      'Haze': '🌫️',
      'Fog': '🌫️'
    };
    return icons[condition] || '🌤️';
  };

  const fetchWeatherAndOutfits = async () => {
    setLoading(true);
    try {
      const weatherRes = await axios.get(`http://localhost:5000/api/weather/${city}`);
      setWeather(weatherRes.data);

      const recRes = await axios.post('http://localhost:5000/api/weather/recommend', {
        temp: weatherRes.data.temp,
        condition: weatherRes.data.condition
      });
      setRecommendation(recRes.data);

      const outfitsRes = await axios.get(
        `http://localhost:5000/api/wardrobe/weather/${recRes.data.weatherTag}`,
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setOutfits(outfitsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherAndOutfits();
  }, [city]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const getBackgroundGradient = () => {
    if (!weather) return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    
    const temp = weather.temp;
    const condition = weather.condition;

    if (condition === 'Rain' || condition === 'Drizzle' || condition === 'Thunderstorm') {
      return 'linear-gradient(135deg, #4a5568 0%, #2d3748 100%)';
    } else if (temp < 15) {
      return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    } else if (temp > 28) {
      return 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
    } else {
      return 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: getBackgroundGradient(),
      transition: 'background 0.5s ease'
    }}>
      {/* Navigation */}
      <nav style={{
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        padding: '20px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)'
      }}>
        <h1 style={{ color: 'white', fontSize: '24px', fontWeight: '800' }}>
          👗 OutfitWeather
        </h1>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Dashboard
          </button>
          <button
            onClick={() => navigate('/wardrobe')}
            style={{
              background: 'transparent',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Wardrobe
          </button>
          <span style={{ color: 'white', fontWeight: '500' }}>Hi, {user.name}</span>
          <button
            onClick={handleLogout}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{ padding: '40px', maxWidth: '1400px', margin: '0 auto' }}>
        {/* City Input */}
        <div style={{ marginBottom: '30px', textAlign: 'center' }}>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city name"
            style={{
              padding: '14px 24px',
              borderRadius: '12px',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              background: 'rgba(255, 255, 255, 0.9)',
              fontSize: '16px',
              width: '300px',
              outline: 'none'
            }}
          />
          <button
            onClick={fetchWeatherAndOutfits}
            style={{
              marginLeft: '12px',
              padding: '14px 32px',
              background: 'white',
              color: '#667eea',
              border: 'none',
              borderRadius: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Get Weather
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', color: 'white', fontSize: '20px', marginTop: '60px' }}>
            Loading...
          </div>
        ) : (
          <>
            {/* Weather Card */}
            {weather && (
              <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                borderRadius: '24px',
                padding: '40px',
                marginBottom: '30px',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '80px', marginBottom: '20px' }}>
                    {getWeatherIcon(weather.condition)}
                  </div>
                  <h2 style={{ fontSize: '36px', fontWeight: '800', color: '#1a202c', marginBottom: '8px' }}>
                    {Math.round(weather.temp)}°C
                  </h2>
                  <p style={{ fontSize: '20px', color: '#718096', marginBottom: '4px' }}>
                    {weather.condition}
                  </p>
                  <p style={{ fontSize: '24px', fontWeight: '600', color: '#4a5568' }}>
                    {weather.city}
                  </p>
                </div>
                
                {recommendation && (
                  <div style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    padding: '24px',
                    borderRadius: '16px',
                    marginTop: '30px',
                    textAlign: 'center'
                  }}>
                    <p style={{ fontSize: '18px', fontWeight: '600' }}>
                      {recommendation.recommendation}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Recommended Outfits */}
            <div>
              <h3 style={{ color: 'white', fontSize: '28px', fontWeight: '800', marginBottom: '24px' }}>
                Recommended Outfits
              </h3>
              
              {outfits.length === 0 ? (
                <div style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '16px',
                  padding: '40px',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: '18px', color: '#718096', marginBottom: '16px' }}>
                    No outfits found for this weather.
                  </p>
                  <button
                    onClick={() => navigate('/wardrobe')}
                    style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      padding: '14px 28px',
                      borderRadius: '12px',
                      fontSize: '16px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    Add Outfits to Wardrobe
                  </button>
                </div>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '24px'
                }}>
                  {outfits.map((outfit) => (
                    <div
                      key={outfit._id}
                      style={{
                        background: 'rgba(255, 255, 255, 0.95)',
                        borderRadius: '16px',
                        overflow: 'hidden',
                        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
                        transition: 'transform 0.3s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-8px)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                      <div style={{
                        height: '200px',
                        background: outfit.color || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden'
                      }}>
                        {outfit.imageUrl ? (
                          <img
                            src={`http://localhost:5000${outfit.imageUrl}`}
                            alt={outfit.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <span style={{ fontSize: '60px' }}>👔</span>
                        )}
                      </div>
                      <div style={{ padding: '20px' }}>
                        <h4 style={{ fontSize: '18px', fontWeight: '700', color: '#1a202c', marginBottom: '8px' }}>
                          {outfit.name}
                        </h4>
                        <p style={{ color: '#718096', fontSize: '14px', marginBottom: '4px' }}>
                          Type: {outfit.type}
                        </p>
                        <div style={{
                          display: 'inline-block',
                          background: '#edf2f7',
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '600',
                          color: '#4a5568',
                          marginTop: '8px'
                        }}>
                          {outfit.weatherTag}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;