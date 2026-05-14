module.exports = {
    insert: (payload, table) => {
        const keys = [];
        const values = [];
        const placeholders = [];
        let placeholderIndex = 1;

        Object.keys(payload).forEach(key => {
            keys.push(key);
            values.push(payload[key]);
            placeholders.push(`$${placeholderIndex}`);
            placeholderIndex++;
        });

        const query = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING id`;

        return {
            query: query,
            values: values
        };
    },
    // bulkInsert: (dataArray, tableName) => {
    //     const keys = Object.keys(dataArray[0]);
    //     const columns = keys.join(", ");
    //     const valuesPlaceholders = dataArray
    //         .map((_, idx) => `(${keys.map((_, colIdx) => `$${idx * keys.length + colIdx + 1}`).join(", ")})`)
    //         .join(", ");
    //     const values = dataArray.flatMap(Object.values);
    
    //     return {
    //         query: `INSERT INTO ${tableName} (${columns}) VALUES ${valuesPlaceholders}`,
    //         values,
    //     };
    // },

    bulkInsert: (dataArray, tableName) => {
        const keys = Object.keys(dataArray[0]); // Assumes all objects have same keys
        const columns = keys.join(", ");
    
        const valuesPlaceholders = dataArray
            .map((_, rowIndex) => {
                const rowPlaceholders = keys
                    .map((_, colIndex) => `$${rowIndex * keys.length + colIndex + 1}`);
                return `(${rowPlaceholders.join(", ")})`;
            })
            .join(", ");
    
        const values = dataArray.flatMap(row => keys.map(key => row[key]));
    
        return {
            query: `INSERT INTO ${tableName} (${columns}) VALUES ${valuesPlaceholders} RETURNING id`,
            values,
        };
    },
    
    update: (payload, table, whereClause) => {
        const keys = [];
        const whereKeys = [];
        const values = [];
        let query = `UPDATE ${table} SET `;
        let placeholderIndex = 1;

        Object.keys(payload).forEach(key => {
            keys.push(`${key} = $${placeholderIndex}`);
            values.push(payload[key]);
            placeholderIndex++;
        });

        Object.keys(whereClause).forEach(key => {
            whereKeys.push(`${key} = $${placeholderIndex}`);
            values.push(whereClause[key]);
            placeholderIndex++;
        });

        query += keys.join(', ') + ' WHERE ' + whereKeys.join(' AND ');

        return {
            query: query,
            values: values
        };
    },
    delete: (table, whereClause) => {
        const keys = [];
        const values = [];
        let placeholderIndex = 1;

        Object.keys(whereClause).forEach(key => {
            keys.push(`${key} = $${placeholderIndex}`);
            values.push(whereClause[key]);
            placeholderIndex++;
        });

        const query = `DELETE FROM ${table} WHERE ` + keys.join(' AND ');

        return {
            query: query,
            values: values
        };
    },
    select: (table, columns, whereClause) => {
        const keys = [];
        const values = [];
        let placeholderIndex = 1;

        Object.keys(whereClause).forEach(key => {
            keys.push(`${key} = $${placeholderIndex}`);
            values.push(whereClause[key]);
            placeholderIndex++;
        });

        const query = `SELECT ${columns.join(', ')} FROM ${table} WHERE ` + keys.join(' AND ');

        return {
            query: query,
            values: values
        };
    }
}
