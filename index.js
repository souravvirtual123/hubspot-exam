require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'pug');

const HUBSPOT_BASE_URL = 'https://api.hubapi.com';
const headers = {
  Authorization: `Bearer ${process.env.PRIVATE_APP_ACCESS_TOKEN}`,
  'Content-Type': 'application/json'
};

/**
 * GET Homepage "/"
 * Displays all custom object records
 */
app.get('/', async (req, res) => {
  try {
    const response = await axios.get(
      `${HUBSPOT_BASE_URL}/crm/v3/objects/${process.env.CUSTOM_OBJECT_TYPE_ID}`,
      {
        headers,
        params: {
          properties: ['name', 'species', 'water_schedule']
        }
      }
    );

    res.render('homepage', {
      title: 'Custom Object Table | Integrating With HubSpot I Practicum',
      records: response.data.results
    });
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.send('Error retrieving records');
  }
});

/**
 * GET "/update-cobj"
 * Renders form
 */
app.get('/update-cobj', (req, res) => {
  res.render('updates', {
    title: 'Update Custom Object Form | Integrating With HubSpot I Practicum'
  });
});

/**
 * POST "/update-cobj"
 * Creates a new CRM record
 */
app.post('/update-cobj', async (req, res) => {
  const { name, species, water_schedule } = req.body;

  try {
    await axios.post(
      `${HUBSPOT_BASE_URL}/crm/v3/objects/${process.env.CUSTOM_OBJECT_TYPE_ID}`,
      {
        properties: {
          name,
          species,
          water_schedule
        }
      },
      { headers }
    );

    res.redirect('/');
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.send('Error creating record');
  }
});

app.listen(process.env.PORT, () =>
  console.log(`Server running on http://localhost:${process.env.PORT}`)
);
