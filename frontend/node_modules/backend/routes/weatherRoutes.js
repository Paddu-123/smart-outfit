const express = require('express');
const router = express.Router();
const axios = require('axios');

// Get weather by city
router.get('/:city', async (req, res) => {
  try {
    const { city } = req.params;
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.WEATHER_API_KEY}&units=metric`
    );

    const weatherData = {
      temp: response.data.main.temp,
      condition: response.data.weather[0].main,
      description: response.data.weather[0].description,
      humidity: response.data.main.humidity,
      city: response.data.name,
      icon: response.data.weather[0].icon
    };

    res.json(weatherData);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching weather data' });
  }
});

// Get recommendation based on weather
router.post('/recommend', async (req, res) => {
  try {
    const { temp, condition } = req.body;
    
    let weatherTag = 'all-season';
    let recommendation = '';

    // Determine weather tag based on condition and temperature
    if (condition === 'Rain' || condition === 'Drizzle' || condition === 'Thunderstorm') {
      weatherTag = 'rainy';
      recommendation = 'It\'s rainy! Wear waterproof clothing and bring an umbrella.';
    } else if (temp < 15) {
      weatherTag = 'cold';
      recommendation = 'It\'s cold outside! Layer up with warm jackets and boots.';
    } else if (temp > 28) {
      weatherTag = 'hot';
      recommendation = 'It\'s hot! Wear light, breathable clothing and stay hydrated.';
    } else {
      // For conditions like Haze, Clear, Clouds, Mist, Smoke, etc.
      weatherTag = 'all-season';
      recommendation = 'Perfect weather for your everyday outfits!';
    }

    res.json({ weatherTag, recommendation });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;