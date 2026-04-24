const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

const callMLService = async (endpoint, data) => {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}${endpoint}`, data, {
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': process.env.ML_SERVICE_KEY || 'dev_key',
      },
      timeout: 30000,
    });
    return response.data;
  } catch (error) {
    console.error(`ML Service Error: ${error.message}`);
    throw new Error(`ML Service Error: ${error.message}`);
  }
};

module.exports = {
  callMLService,
};
