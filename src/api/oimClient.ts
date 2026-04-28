import axios from 'axios';

// Replace BASE_URL with your OIM Application Server REST endpoint
const BASE_URL = 'https://your-oim-server/AppServer';

// Replace with your actual Bearer token from the OIM test environment
const API_KEY = 'YOUR_API_KEY_HERE';

const oimClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    Authorization: `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
  },
});

export default oimClient;
