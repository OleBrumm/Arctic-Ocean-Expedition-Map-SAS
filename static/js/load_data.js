const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync'); // Synchronous CSV parsing

// Function to insert a location into the database
async function insertLocation(db, vessel, start_date, station_counter, lat, lon) {
    return new Promise((resolve, reject) => {
        db.run(
            `
        INSERT INTO all_stations (vessel, start_date, station_nr, lat, lon)
        VALUES (?, ?, ?, ?, ?)
    `,
            [vessel, start_date, station_counter, lat, lon],
            function (err) {
                if (err) {
                    console.error('Error inserting data:', err.message);
                    reject(err);
                } else {
                    resolve();
                }
            }
        );
    });
}

// Function to load all stations
async function loadAllStations(db, relPath) {
    const dirPath = path.join(relPath, 'cruise_stations');
    let files;
    try {
        files = await fs.promises.readdir(dirPath);
    } catch (err) {
        console.error('Error reading directory:', err);
        return;
    }

    for (const file of files) {
        if (!file.endsWith('.csv')) continue;

        const filePath = path.join(dirPath, file);
        const filenameWithoutExt = file.slice(0, -4); // Remove '.csv'
        const filenamesplit = filenameWithoutExt.split('_');
        const vessel = filenamesplit[0];
        const start_date = filenamesplit[1];

        // Read the file content
        let fileContent;
        try {
            fileContent = await fs.promises.readFile(filePath, 'utf8');
        } catch (err) {
            console.error('Error reading file:', filePath, err);
            continue;
        }

        const lines = fileContent.split('\n');
        // Remove the first line (header)
        lines.shift();

        const csvContent = lines.join('\n');

        // Parse the CSV content synchronously
        let rows;
        try {
            rows = parse(csvContent, { delimiter: ',', relax_quotes: true });
        } catch (err) {
            console.error('Error parsing CSV file:', filePath, err.message);
            continue;
        }

        let station_counter = 1;
        for (const row of rows) {
            if (row.length < 2) continue; // Skip if row doesn't have enough data
            const lat = parseFloat(row[0]);
            const lon = parseFloat(row[1]);
            if (isNaN(lat) || isNaN(lon)) continue; // Skip invalid data
            try {
                await insertLocation(db, vessel, start_date, station_counter, lat, lon);
                station_counter += 1;
            } catch (err) {
                console.error('Error inserting location:', err.message);
            }
        }
    }
}

// Function to export data to JSON
async function exportDataToJson(db, outputPath) {
    return new Promise((resolve, reject) => {
        db.all(
            'SELECT * FROM all_stations ORDER BY vessel, start_date, station_nr',
            [],
            (err, rows) => {
                if (err) {
                    reject(err);
                    return;
                }

                // Organize data by expedition
                const expeditions = {};

                rows.forEach((row) => {
                    const expeditionKey = `${row.vessel}_${row.start_date}`;
                    if (!expeditions[expeditionKey]) {
                        expeditions[expeditionKey] = {
                            vessel: row.vessel,
                            start_date: row.start_date,
                            stations: [],
                        };
                    }
                    expeditions[expeditionKey].stations.push({
                        station_nr: row.station_nr,
                        lat: row.lat,
                        lon: row.lon,
                    });
                });

                // Write to JSON file
                fs.writeFile(outputPath, JSON.stringify(expeditions, null, 2), (err) => {
                    if (err) {
                        reject(err);
                        return;
                    }
                    console.log(`Data exported to ${outputPath}`);
                    resolve();
                });
            }
        );
    });
}

// Create the database connection
const db = new sqlite3.Database(':memory:');

// Function to create tables
function createTables(db) {
    db.run(`
    CREATE TABLE all_stations (
        vessel TEXT,
        start_date DATE,
        station_nr INT(10),
        lat DECIMAL(2,13),
        lon DECIMAL(3,13),
        PRIMARY KEY(vessel,start_date,station_nr)
    );
    `);
    db.run(`
    CREATE TABLE contact_persons (
        contact_name TEXT PRIMARY KEY,
        contact_email TEXT,
        contact_affiliation TEXT,
        contact_country TEXT
    );
    `);
    db.run(`
    CREATE TABLE cruises (
        vessel TEXT,
        start_date DATE,
        end_date DATE,
        PRIMARY KEY(vessel,start_date) 
    );
    `);
    db.run(`
    CREATE TABLE cruise_contacts (
        vessel TEXT,
        start_date DATE,
        contact_name TEXT        
    );
    `);
    db.run(`
    CREATE TABLE vessels (
        vessel_id TEXT PRIMARY KEY,
        vessel_name TEXT,
        IMO_number INT(8)
    );
    `);
}

// Main function
async function main() {
    createTables(db);
    await loadAllStations(db, path.join(__dirname, '../data/csv_files'));

    // Export data to JSON
    const outputPath = path.join(__dirname, '../data/expeditions.json');
    try {
        await exportDataToJson(db, outputPath);
    } catch (err) {
        console.error('Error exporting data:', err.message);
    }
}

// Run the main function
main().catch((err) => console.error('Error in main function:', err.message));
