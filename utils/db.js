const License = require('../models/License');

const db = {
    /**
     * Finds a license by key.
     * @param {string} key - The license key to search for.
     */
    findLicense: async (key) => {
        try {
            return await License.findOne({ key: key.toUpperCase() });
        } catch (error) {
            console.error('Error finding license:', error);
            return null;
        }
    },

    /**
     * Updates an existing license.
     * @param {string} key - The license key to update.
     * @param {object} updates - The data to update.
     */
    updateLicense: async (key, updates) => {
        try {
            await License.findOneAndUpdate({ key: key.toUpperCase() }, updates);
            return true;
        } catch (error) {
            console.error('Error updating license:', error);
            return false;
        }
    },

    /**
     * Adds a new license key to the database.
     * @param {string} key - The new license key.
     */
    addLicense: async (key) => {
        try {
            const existing = await License.findOne({ key: key.toUpperCase() });
            if (existing) return false;

            const newLicense = new License({
                key: key.toUpperCase(),
                status: 'new',
                hwid: "null"
            });
            await newLicense.save();
            return true;
        } catch (error) {
            console.error('Error adding license:', error);
            return false;
        }
    },

    /**
     * Returns all licenses.
     */
    readLicenses: async () => {
        try {
            return await License.find({});
        } catch (error) {
            console.error('Error reading licenses:', error);
            throw error; // Throw so server.js handles it as a 500 error
        }
    }
};

module.exports = db;
