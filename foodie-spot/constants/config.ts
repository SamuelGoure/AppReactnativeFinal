import Constants from 'expo-constants';

const ENV = {
    development: {
        // API_URL: 'http://localhost:4000/',
        // API_URL: 'http://10.188.55.169:4000/',
        // API_URL: 'https://wet-things-judge.loca.lt/',
        API_URL: 'https://rpm-european-could-alien.trycloudflare.com/',
    },
    staging: {
        API_URL: 'https://staging-api.foodie-spot.com/api',
    },
    production: {
        API_URL: 'https://api.foodie-spot.com/api',
    },
};

const getEnvVars = () => {
    const releaseChannel = Constants.expoConfig?.extra?.releaseChannel || 'development';
    if (releaseChannel === 'production') {
        return ENV.production;
    } else if (releaseChannel === 'staging') {
        return ENV.staging;
    } else {
        return ENV.development; 
    }
};

export default getEnvVars();

