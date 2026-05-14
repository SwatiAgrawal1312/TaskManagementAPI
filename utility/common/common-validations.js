// Utility function to generate a random 6-digit alphanumeric string (UUID-like)
const generateUUID = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
        const randomIndex = Math.floor(Math.random() * chars.length);
        result += chars[randomIndex];
    }
    return result;
};

// Helper function to ensure the value is a valid number
const isValidNumber = (value) => {
    return !isNaN(value) && value !== null && value !== undefined;
}

const formatAddress = (address) => {
    return [
        address.flatno,
        address.societyname,
        address.landmark,
        address.city,
        address.district,
        address.state,
        address.country
    ].filter(Boolean).join(', ');
}

module.exports = {
    generateUUID,
    isValidNumber,
    formatAddress
}